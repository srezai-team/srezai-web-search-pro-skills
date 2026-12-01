#!/usr/bin/env node
// Замер стоимости канала: контекст, скорость, успешность, кредиты.
//
// Что делает: читает у сервера то, что он отдаёт клиенту (instructions, схемы
// инструментов, каталог навыков), затем прогоняет одинаковые задачи через REST,
// CLI (если srezai установлен) и MCP — и печатает markdown-таблицы.
//
// Ничего не меняет. Тратит кредиты только на задачи: 2 по умолчанию, 12 с --full.
//
//   export SREZAI_API_KEY=srz_live_…
//   node scripts/bench-channels.mjs            # контекст + search + read
//   node scripts/bench-channels.mjs --full     # + extract + verify
//   node scripts/bench-channels.mjs --json     # только JSON
//
// Токены — оценка chars / 3.5: токенизатора модели в скрипте нет. Для сравнения
// каналов между собой этого достаточно; абсолют — приближение.
//
// Ограничение, о котором нужно помнить: tool search и загрузка навыков живут на
// стороне клиента. Скрипт меряет то, что отдаёт СЕРВЕР, а не то, сколько тратит
// конкретный хост.

import { execFileSync } from "node:child_process";

const SITE = process.env.SREZAI_SITE || "https://srezai.ru";
const KEY = process.env.SREZAI_API_KEY || "";
const MODERN = "2026-07-28";
const CAPS = "io.modelcontextprotocol/clientCapabilities";
const VER = "io.modelcontextprotocol/protocolVersion";
const CHARS_PER_TOKEN = 3.5;
const FULL = process.argv.includes("--full");
const JSON_ONLY = process.argv.includes("--json");

if (!KEY) {
  console.error("нужен SREZAI_API_KEY (srz_live_…)");
  process.exit(2);
}

const tok = (chars) => Math.round(chars / CHARS_PER_TOKEN);
const now = () => Number(process.hrtime.bigint() / 1000000n);

async function mcp(method, params = {}, name = null, key = true) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": MODERN,
    "Mcp-Method": method,
  };
  if (name) headers["Mcp-Name"] = name;
  if (key) headers.Authorization = `Bearer ${KEY}`;
  const body = { jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: { [VER]: MODERN, [CAPS]: {} } } };
  const t0 = now();
  const res = await fetch(`${SITE}/api/mcp`, { method: "POST", headers, body: JSON.stringify(body) });
  const text = await res.text();
  let msg = null;
  for (const line of text.split("\n")) {
    if (line.startsWith("data:")) {
      try {
        msg = JSON.parse(line.slice(5).trim());
      } catch {
        /* пропускаем неполный кадр */
      }
    }
  }
  if (!msg) {
    try {
      msg = JSON.parse(text);
    } catch {
      msg = { _raw: text.slice(0, 200) };
    }
  }
  return { status: res.status, ms: now() - t0, msg, chars: text.length };
}

async function rest(path, body) {
  const t0 = now();
  const res = await fetch(`${SITE}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, ms: now() - t0, text };
}

function cli(...args) {
  const t0 = now();
  try {
    const out = execFileSync("srezai", args, {
      encoding: "utf8",
      timeout: 240000,
      env: { ...process.env, SREZAI_API_KEY: KEY, NO_COLOR: "1" },
    });
    return { status: 0, ms: now() - t0, text: out };
  } catch (error) {
    return { status: error.status ?? -1, ms: now() - t0, text: String(error.stdout || error.message || "") };
  }
}

function hasCli() {
  try {
    execFileSync("srezai", ["--version"], { stdio: "ignore", timeout: 10000 });
    return true;
  } catch {
    return false;
  }
}

async function usage() {
  const r = await mcp("tools/call", { name: "get_usage", arguments: {} }, "get_usage");
  const text = r.msg?.result?.content?.[0]?.text || "{}";
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

const TASKS = [
  {
    id: "search",
    rest: ["/api/v1/search", { query: "курс биткоина к рублю сегодня", num: 3 }],
    cli: ["search", "курс биткоина к рублю сегодня", "--num", "3"],
    tool: ["web_search", { query: "курс биткоина к рублю сегодня", num: 3 }],
    ok: (s, text) => s >= 200 && s < 300 && (text.includes('"results"') || text.includes("Результаты")),
  },
  {
    id: "read",
    rest: ["/api/v1/read", { url: "https://example.com", maxChars: 1500 }],
    cli: ["read", "https://example.com", "--max-chars", "1500"],
    tool: ["read_url", { url: "https://example.com", maxChars: 1500 }],
    ok: (s, text) => s >= 200 && s < 300 && (text.includes("markdown") || text.includes("documentation examples")),
  },
  ...(FULL
    ? [
        {
          id: "extract",
          rest: ["/api/v1/extract", { url: "https://example.com", schema: { title: "string" } }],
          cli: ["extract", "https://example.com", "--schema", '{"title":"string"}'],
          tool: ["extract", { url: "https://example.com", schema: { title: "string" } }],
          ok: (s, text) => s >= 200 && s < 300 && (text.includes('"data"') || text.includes("documentation examples")),
        },
        {
          id: "verify",
          rest: ["/api/v1/verify", { claim: "Вода кипит при 100 градусах Цельсия на уровне моря" }],
          cli: ["verify", "Вода кипит при 100 градусах Цельсия на уровне моря"],
          tool: ["verify_claim", { claim: "Вода кипит при 100 градусах Цельсия на уровне моря" }],
          ok: (s, text) => s >= 200 && s < 300 && text.length > 400,
        },
      ]
    : []),
];

async function context() {
  // instructions отдаёт только legacy-handshake: в modern-era initialize нет.
  const legacyBody = {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "bench", version: "1" } },
  };
  const legacyRes = await fetch(`${SITE}/api/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", Authorization: `Bearer ${KEY}` },
    body: JSON.stringify(legacyBody),
  });
  const legacyText = await legacyRes.text();
  let legacy = null;
  for (const line of legacyText.split("\n")) {
    if (line.startsWith("data:")) {
      try {
        legacy = JSON.parse(line.slice(5).trim());
      } catch {
        /* ignore */
      }
    }
  }
  const instructions = (legacy?.result?.instructions || "").length;
  const tools = await mcp("tools/list", {});
  const toolList = tools.msg?.result?.tools || [];
  const toolsChars = JSON.stringify(toolList).length;
  const skills = await mcp("skills/list", {});
  const skillList = skills.msg?.result?.skills || [];
  const catalogChars = JSON.stringify(skillList).length;
  const one = await mcp("resources/read", { uri: "skill://srezai-search/SKILL.md" }, "skill://srezai-search/SKILL.md");
  const skillChars = (one.msg?.result?.contents?.[0]?.text || "").length;
  let helpChars = 0;
  if (hasCli()) {
    try {
      helpChars = execFileSync("srezai", ["--help"], { encoding: "utf8", timeout: 20000 }).length;
    } catch {
      helpChars = 0;
    }
  }
  const restCheat = "POST /api/v1/search {query,num?} · /api/v1/read {url} · /api/v1/extract {url,schema} · /api/v1/verify {claim} · Authorization: Bearer srz_live_…";
  return {
    tools: toolList.length,
    instructionsChars: instructions,
    toolsChars,
    mcpTotalChars: instructions + toolsChars,
    skills: skillList.length,
    catalogChars,
    skillChars,
    cliHelpChars: helpChars,
    restCheatChars: restCheat.length,
  };
}

async function runChannel(channel) {
  const before = (await usage()).balance_credits;
  const rows = [];
  for (const task of TASKS) {
    let res;
    if (channel === "rest") {
      const [path, body] = task.rest;
      const r = await rest(path, body);
      res = { status: r.status, ms: r.ms, text: r.text };
    } else if (channel === "cli") {
      const r = cli(...task.cli);
      res = { status: r.status, ms: r.ms, text: r.text };
    } else {
      const [tool, args] = task.tool;
      const r = await mcp("tools/call", { name: tool, arguments: args }, tool);
      res = { status: r.status, ms: r.ms, text: JSON.stringify(r.msg) };
    }
    const okStatus = channel === "cli" ? res.status === 0 : res.status >= 200 && res.status < 300;
    rows.push({ task: task.id, ok: okStatus && task.ok(res.status, res.text), status: res.status, ms: res.ms, chars: res.text.length });
  }
  const after = (await usage()).balance_credits;
  return { channel, rows, credits: before != null && after != null ? before - after : null };
}

function table(headers, rows) {
  const out = [`| ${headers.join(" | ")} |`, `|${headers.map(() => "---").join("|")}|`];
  for (const row of rows) out.push(`| ${row.join(" | ")} |`);
  return out.join("\n");
}

async function main() {
  const ctx = await context();
  const channels = ["rest", "mcp"];
  const cliAvailable = hasCli();
  if (cliAvailable) channels.splice(1, 0, "cli");
  const runs = [];
  for (const channel of channels) runs.push(await runChannel(channel));

  if (JSON_ONLY) {
    console.log(JSON.stringify({ context: ctx, runs }, null, 2));
    return;
  }

  console.log("\n## Контекст\n");
  console.log(
    table(
      ["Канал", "Что грузится", "Символы", "≈токены"],
      [
        ["MCP как есть", `${ctx.tools} схем + instructions`, String(ctx.mcpTotalChars), `**≈${tok(ctx.mcpTotalChars)}**`],
        ["MCP + каталог навыков", "то же + каталог", String(ctx.mcpTotalChars + ctx.catalogChars), `≈${tok(ctx.mcpTotalChars + ctx.catalogChars)}`],
        ["MCP + один навык", "каталог + SKILL.md", String(ctx.catalogChars + ctx.skillChars), `≈${tok(ctx.catalogChars + ctx.skillChars)}`],
        ["CLI --help", "справка", String(ctx.cliHelpChars || "—"), ctx.cliHelpChars ? `≈${tok(ctx.cliHelpChars)}` : "—"],
        ["REST", "cheat-sheet", String(ctx.restCheatChars), `**≈${tok(ctx.restCheatChars)}**`],
      ],
    ),
  );

  console.log("\n## Задачи\n");
  console.log(table(["Задача", ...runs.map((r) => r.channel.toUpperCase())], TASKS.map((task) => [
    task.id,
    ...runs.map((r) => {
      const row = r.rows.find((x) => x.task === task.id);
      return `${row.ok ? "ok" : "FAIL"} · ${row.ms} мс · ${row.chars} симв.`;
    }),
  ])));

  console.log("\n## Кредиты\n");
  console.log(table(["Канал", "Кредитов"], runs.map((r) => [r.channel.toUpperCase(), String(r.credits ?? "—")])));
  if (!cliAvailable) console.log("\nCLI пропущен: бинарника `srezai` нет в PATH (npm i -g srezai-cli).");
}

main().catch((error) => {
  console.error("ошибка замера:", error?.message || error);
  process.exit(1);
});
