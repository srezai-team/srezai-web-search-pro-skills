#!/usr/bin/env node
// Единственный источник правды: src/tools.json + src/skills.json.
// Производные артефакты: skills/<имя>/SKILL.md, skills/<имя>/references/*.md
// (включая how-to-call.md — таблица «CLI → MCP → REST»), .claude-plugin/plugin.json,
// .claude-plugin/marketplace.json, docs/tools.md, блок в README.md, llms.txt,
// manifest.json, VERSION, SHA256SUMS.txt.
//
//   node scripts/generate.mjs          — пересобрать артефакты
//   node scripts/generate.mjs --check  — ничего не писать, упасть при расхождении (для CI)

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");
const src = JSON.parse(readFileSync(join(root, "src/tools.json"), "utf8"));
const cfg = JSON.parse(readFileSync(join(root, "src/skills.json"), "utf8"));

const die = (message) => {
  console.error(message);
  process.exit(1);
};

// --- проверки источников ----------------------------------------------------
const REQUIRED_TOOL = ["name", "purpose", "purpose_en", "price", "price_en", "key_params", "when_not", "cli", "rest", "output", "skill"];
const REQUIRED_SKILL = ["name", "title", "description", "kind"];
const SKILL_KINDS = new Set(["toolset", "guide"]);
const problems = [];
const seen = new Set();
const toolByName = new Map();
for (const tool of src.tools) {
  if (seen.has(tool.name)) problems.push(`дубль инструмента: ${tool.name}`);
  seen.add(tool.name);
  toolByName.set(tool.name, tool);
  if (!/^[a-z][a-z0-9_]*$/.test(tool.name)) problems.push(`${tool.name}: имя не в snake_case`);
  for (const field of REQUIRED_TOOL) {
    if (!tool[field] || String(tool[field]).trim() === "") problems.push(`${tool.name}: пустое поле ${field}`);
  }
  if (!Array.isArray(tool.notes) || tool.notes.length === 0) problems.push(`${tool.name}: нужен непустой notes[]`);
  // REST-путь — часть контракта канала: «CLI → MCP → REST» в скиллах строится из него.
  // Допускаем и дефис в имени эндпоинта: /api/v1/browser-task (из нескольких слов).
  if (!/^(GET|POST) \/api\/v1\/[a-z]+(-[a-z]+)*$/.test(tool.rest)) {
    problems.push(`${tool.name}: rest="${tool.rest}" — ожидается "POST /api/v1/<endpoint>" или "GET /api/v1/<endpoint>"`);
  }
}
if (!/^\d+\.\d+\.\d+$/.test(src.version)) problems.push(`версия «${src.version}» не в формате semver`);
if (!Array.isArray(src.call_examples) || src.call_examples.length === 0) {
  problems.push("call_examples[] — примеры MCP-инструментов для скиллов без своих tools");
} else {
  for (const name of src.call_examples) {
    if (!toolByName.has(name)) problems.push(`call_examples: неизвестный инструмент ${name}`);
  }
}

const skillNames = new Set();
const toolSkill = new Map();
for (const skill of cfg.skills) {
  if (skillNames.has(skill.name)) problems.push(`дубль скилла: ${skill.name}`);
  skillNames.add(skill.name);
  for (const field of REQUIRED_SKILL) {
    if (!skill[field] || String(skill[field]).trim() === "") problems.push(`${skill.name}: пустое поле ${field}`);
  }
  if (!SKILL_KINDS.has(skill.kind)) {
    problems.push(`${skill.name}: kind="${skill.kind}", допустимо: ${[...SKILL_KINDS].join(", ")}`);
  }
  const tools = Array.isArray(skill.tools) ? skill.tools : [];
  if (skill.kind === "toolset" && tools.length === 0) {
    problems.push(`${skill.name}: kind="toolset" требует непустой tools[]`);
  }
  if (skill.kind === "guide" && tools.length > 0) {
    problems.push(`${skill.name}: kind="guide" не может владеть инструментами (${tools.join(", ")})`);
  }
  if (skill.user_invocable !== undefined && typeof skill.user_invocable !== "boolean") {
    problems.push(`${skill.name}: user_invocable должен быть boolean`);
  }
  // mcp_examples — какие MCP-инструменты назвать в блоке «Как позвать» в SKILL.md.
  // call_table="all" — таблица каналов в references/how-to-call.md на все инструменты
  // (для точки входа и руководств), иначе — только на свои tools навыка.
  if (skill.mcp_examples !== undefined) {
    if (skill.kind === "guide") problems.push(`${skill.name}: mcp_examples только для kind="toolset"`);
    if (!Array.isArray(skill.mcp_examples) || skill.mcp_examples.length === 0) {
      problems.push(`${skill.name}: mcp_examples должен быть непустым массивом`);
    } else {
      for (const name of skill.mcp_examples) {
        if (!toolByName.has(name)) problems.push(`${skill.name}: mcp_examples — неизвестный инструмент ${name}`);
      }
    }
  }
  if (skill.call_table !== undefined && skill.call_table !== "all") {
    problems.push(`${skill.name}: call_table="${skill.call_table}", допустимо только "all"`);
  }
  for (const toolName of tools) {
    if (!toolByName.has(toolName)) problems.push(`${skill.name}: неизвестный инструмент ${toolName}`);
    if (toolSkill.has(toolName)) problems.push(`${toolName}: уже отнесён к ${toolSkill.get(toolName)}`);
    toolSkill.set(toolName, skill.name);
  }
}
for (const tool of src.tools) {
  if (tool.skill !== toolSkill.get(tool.name)) {
    problems.push(`${tool.name}: skill="${tool.skill}", а в skills.json — "${toolSkill.get(tool.name) ?? "нет"}"`);
  }
}

// handoff — блок «Передача»: маршрут между навыками. Живёт в skills.json, а не в
// 11 шаблонах, иначе маршруты расходятся. next — только существующие навыки и не
// сам себя; negative — 2–3 коротких «не для …».
const HANDOFF_FIELDS = ["takes", "gives", "not"];
const HANDOFF_NEXT = { min: 2, max: 3 };
const HANDOFF_NEGATIVE = { min: 2, max: 3 };
for (const skill of cfg.skills) {
  const handoff = skill.handoff;
  if (!handoff || typeof handoff !== "object") {
    problems.push(`${skill.name}: нужен handoff {takes, gives, not, next[]}`);
    continue;
  }
  for (const field of HANDOFF_FIELDS) {
    if (typeof handoff[field] !== "string" || handoff[field].trim() === "") {
      problems.push(`${skill.name}: handoff.${field} — непустая строка`);
    }
  }
  const negative = skill.negative;
  if (!Array.isArray(negative) || negative.length < HANDOFF_NEGATIVE.min || negative.length > HANDOFF_NEGATIVE.max) {
    problems.push(`${skill.name}: negative[] — ${HANDOFF_NEGATIVE.min}–${HANDOFF_NEGATIVE.max} строки «не для …»`);
  } else if (negative.some((line) => typeof line !== "string" || line.trim() === "")) {
    problems.push(`${skill.name}: negative[] содержит пустую строку`);
  }
  const next = handoff.next;
  if (!Array.isArray(next) || next.length < HANDOFF_NEXT.min || next.length > HANDOFF_NEXT.max) {
    problems.push(`${skill.name}: handoff.next — ${HANDOFF_NEXT.min}–${HANDOFF_NEXT.max} перехода`);
    continue;
  }
  const targets = new Set();
  for (const step of next) {
    if (!step || typeof step !== "object") {
      problems.push(`${skill.name}: handoff.next — элемент {skill, when}`);
      continue;
    }
    if (!skillNames.has(step.skill)) {
      problems.push(`${skill.name}: handoff.next — неизвестный скилл ${step.skill}`);
    } else if (step.skill === skill.name) {
      problems.push(`${skill.name}: handoff.next не может вести на себя`);
    }
    if (typeof step.when !== "string" || step.when.trim() === "") {
      problems.push(`${skill.name}: handoff.next ${step.skill} — пустое when`);
    }
    if (targets.has(step.skill)) problems.push(`${skill.name}: handoff.next — дубль ${step.skill}`);
    targets.add(step.skill);
  }
}
if (problems.length > 0) die("источники невалидны:\n" + problems.map((p) => "  - " + p).join("\n"));

const budget = cfg.budget;
const descriptionChars = cfg.skills.reduce((sum, skill) => sum + skill.description.length, 0);
if (descriptionChars > budget.descriptions_chars) {
  die(`бюджет описаний: ${descriptionChars} символов > ${budget.descriptions_chars}`);
}

// --- общие куски разметки ---------------------------------------------------
const table = (rows) => rows.join("\n");
const refLink = (toolName) => `[references/${toolName}.md](references/${toolName}.md)`;

const toolsSummary = (skill) =>
  table([
    "| Инструмент | Зачем | Цена |",
    "|---|---|---|",
    ...skill.tools.map((name) => {
      const t = toolByName.get(name);
      return `| \`${t.name}\` | ${t.purpose} | ${t.price} |`;
    }),
  ]);

const toolDetails = (tool) =>
  table([
    `### \`${tool.name}\` — ${tool.purpose}`,
    "",
    "```bash",
    tool.cli,
    "```",
    "",
    `${tool.price}${tool.limit ? ` · ${tool.limit}` : ""}. Параметры: ${tool.key_params}.`,
    "",
    `Когда НЕ он: ${tool.when_not}.`,
    "",
    ...tool.notes.map((n) => `- ${n}`),
    "",
    `Вывод: ${tool.output}. Подробнее — ${refLink(tool.name)}.`,
  ]);

const skillRouter = () =>
  table([
    "| Скилл | Когда брать |",
    "|---|---|",
    ...cfg.skills.map((s) => `| [\`${s.name}\`](../${s.name}/SKILL.md) | ${s.title.split("— ").slice(1).join("— ") || s.description.slice(0, 80)} |`),
  ]);

// «Передача»: что навык берёт/даёт/не даёт, чего не касается и куда идти дальше.
// Один источник маршрутов на весь пакет — next и negative из src/skills.json.
// Список, а не абзац: агент сканирует блок глазами, а не читает кирпич.
const handoffBlock = (skill) =>
  table([
    "## Передача",
    "",
    `- **Берёт:** ${skill.handoff.takes}`,
    `- **Даёт:** ${skill.handoff.gives}`,
    `- **Не даёт:** ${skill.handoff.not}`,
    `- **Не для:** ${skill.negative.join("; ")}`,
    `- **Дальше:** ${skill.handoff.next.map((step) => `[${step.skill}](../${step.skill}/SKILL.md) — ${step.when}`).join("; ")}`,
  ]);

const GUIDE_FORBIDDEN = ["TOOLS_SUMMARY", "TOOL_DETAILS", "CLI_EXAMPLE"];

// --- «как позвать»: один вход, три канала -----------------------------------
// Пакет отдаётся и самим MCP-сервером (Skills over MCP), и ставится отдельно,
// поэтому в каждом навыке порядок один: MCP → CLI → REST. Блок генерируется, а не
// копипастится в 10 шаблонов; таблица соответствия — в references/how-to-call.md.
const cliBase = (tool) => tool.cli.split(/\s+/).slice(0, 2).join(" ");

const callTools = (skill) => {
  if (Array.isArray(skill.mcp_examples) && skill.mcp_examples.length > 0) return skill.mcp_examples;
  if (skill.tools.length > 0) return skill.tools;
  return src.call_examples;
};

const howToCall = (skill) =>
  table([
    "## Как позвать: MCP → CLI → REST",
    "",
    `1. **MCP** — если хост дал инструменты srezai (${callTools(skill).map((n) => `\`${n}\``).join(", ")}), зови их напрямую.`,
    "2. **CLI** — есть shell и `srezai-cli`: `srezai …`.",
    "3. **REST** — только HTTP: `POST https://srezai.ru/api/v1/…` с `Authorization: Bearer srz_live_…`.",
    "",
    "Каналы и таблица — [references/how-to-call.md](references/how-to-call.md).",
    "",
    "## Проверка установки (safe-режим)",
    "",
    `Рассчитан на пакет \`${src.version}\`. Не уверен, что установлен:`,
    "",
    "- один дешёвый вызов (1 кредит) из таблицы ниже; сработал — работай дальше;",
    "- нет — **safe-режим**: только `web_search` + `read_url`, шаги навыка пропусти,",
    "  причину скажи пользователю. Не долби сломанный вызов и не выдумывай параметры.",
  ]);

// Карта справок: какой файл открыть по какому слову задачи. Единственный источник
// правды - topics в src/skills.json; из него же собирается машинный index.json.
// Смысл: скилл может расти (10+ тем), а читается только один файл по нужному
// слову, а не весь текст целиком.
const topicsList = (skill) => (Array.isArray(skill.topics) ? skill.topics : []);

const topicsBlock = (skill) => {
  const topics = topicsList(skill);
  if (topics.length === 0) return "";
  return table([
    "## Карта справок",
    "",
    "Найди нужное слово задачи, открой один файл - остальные не читай.",
    "",
    "| Спросили про | Файл |",
    "|---|---|",
    ...topics.map((t) => `| ${t.title}: ${t.keywords.join(", ")} | [${t.file.split("/").pop()}](${t.file}) |`),
    "",
    "Машинный индекс: `index.json` (слово → файл).",
  ]);
};

const topicsIndex = (skill) => {
  const topics = topicsList(skill);
  return JSON.stringify(
    {
      skill: skill.name,
      version: src.version,
      about: "Карта справок навыка: ключевые слова задачи -> файл.",
      topics: topics.map((t) => ({ title: t.title, file: t.file, keywords: t.keywords })),
    },
    null,
    2,
  ) + "\n";
};

const channelsReference = (skill) => {
  const tools = skill.call_table === "all" || skill.tools.length === 0 ? src.tools : skill.tools.map((name) => toolByName.get(name));
  return table([
    "# Как позвать: CLI, MCP, REST",
    "",
    "Один и тот же инструмент доступен тремя каналами. Выбирай по возможностям",
    "хоста, порядок один: **MCP → CLI → REST**.",
    "",
    "1. **MCP.** Хост уже дал инструменты srezai — значит, он подключён к",
    `   \`${src.server.mcp_url}\` с ключом (Claude Code, VS Code, ChatGPT-коннектор).`,
    "   Зови инструмент по имени, ставить ничего не нужно. В этом режиме сервер",
    "   отдаёт и сами навыки (Skills over MCP), поэтому отдельная установка пакета",
    "   не обязательна.",
    "2. **CLI.** Есть shell: `npx srezai-cli --help` или `npm i -g srezai-cli`,",
    "   затем `srezai <команда>`. Контекст дешевле: схемы инструментов не грузятся.",
    "3. **REST.** Есть только HTTP: `POST https://srezai.ru/api/v1/<endpoint>` с",
    "   `Authorization: Bearer srz_live_…`, тело — JSON. Все эндпоинты — POST,",
    "   кроме `GET /api/v1/whoami`; ответы совпадают с MCP.",
    "",
    "| CLI | MCP-инструмент | REST |",
    "|---|---|---|",
    ...tools.map((t) => `| \`${cliBase(t)}\` | \`${t.name}\` | \`${t.rest}\` |`),
    "",
    "Ключ — `SREZAI_API_KEY` или `~/.config/srezai/config.json` (chmod 600);",
    "в чат, в файлы и в коммиты ключ не вставляй. Списания во всех каналах",
    "одинаковые; MCP дополнительно занимает контекст схемами инструментов.",
    "",
    `<!-- сгенерировано из src/tools.json v${src.version} (${src.updated}); руками не править -->`,
  ]);
};

// metadata.openclaw: иконка (emoji), домашняя страница и ключ. Часть каталога
// ClawHub, которая влияет на то, как навык выглядит и ищется в каталоге.
const frontmatterMeta = (skill) => {
  const pkg = cfg.package || {};
  const lines = [];
  if (skill.emoji) lines.push(`    emoji: ${JSON.stringify(skill.emoji)}`);
  if (pkg.homepage) lines.push(`    homepage: ${JSON.stringify(pkg.homepage)}`);
  if (pkg.primaryEnv) {
    lines.push(`    primaryEnv: ${pkg.primaryEnv}`);
    lines.push("    envVars:");
    lines.push(`      - name: ${pkg.primaryEnv}`);
    lines.push("        required: false");
    lines.push('        description: "Ключ srezai. Без ключа работает пробный режим: search, read, transcript — 25 запросов в сутки на IP."');
  }
  if (!lines.length) return "";
  return `metadata:\n  openclaw:\n${lines.join("\n")}\n`;
};

const applyMeta = (skillMd, skill) => {
  const match = skillMd.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) die(`${skill.name}: нет YAML-frontmatter для metadata.openclaw`);
  if (/^metadata:/m.test(match[1])) return skillMd;
  const meta = frontmatterMeta(skill);
  if (!meta) return skillMd;
  return skillMd.replace(match[0], `---\n${match[1]}\n${meta}---\n`);
};

// user-invocable: скилл без описания для модели, вызывается только человеком.
// Флаг Claude-совместимый; остальные харнессы просто игнорируют ключ.
const applyInvocation = (skillMd, skill) => {
  if (!skill.user_invocable) return skillMd;
  const match = skillMd.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) die(`${skill.name}: user_invocable требует YAML-frontmatter в шаблоне`);
  if (/^disable-model-invocation:/m.test(match[1])) return skillMd;
  return skillMd.replace(match[0], `---\n${match[1]}\ndisable-model-invocation: true\n---\n`);
};

const expand = (template, skill) => {
  // Руководству не нужны per-tool блоки: инструментов у него нет. {{HOW_TO_CALL}}
  // и {{HANDOFF}} разрешены всем — это общий вход и маршрут, а не привязка к tools.
  if (template.split("{{HANDOFF}}").length > 2) {
    die(`${skill.name}: {{HANDOFF}} встречается больше одного раза — маршрут должен быть один`);
  }
  if (skill.kind === "guide") {
    const forbidden = GUIDE_FORBIDDEN.filter((key) => template.includes(`{{${key}}}`));
    if (forbidden.length > 0) {
      die(`${skill.name}: скилл-руководство не может использовать ${forbidden.map((k) => `{{${k}}}`).join(", ")}`);
    }
  }
  const values = {
    // YAML: двоеточие внутри описания ломает plain-scalar, поэтому всегда в кавычках.
    DESCRIPTION: JSON.stringify(skill.description),
    VERSION: src.version,
    SKILL_ROUTER: skillRouter(),
    HANDOFF: handoffBlock(skill),
    HOW_TO_CALL: howToCall(skill),
    TOPICS: topicsBlock(skill),
    TOOLS_SUMMARY: skill.tools.length > 0 ? toolsSummary(skill) : "",
    TOOL_DETAILS: skill.tools.map((name) => toolDetails(toolByName.get(name))).join("\n\n"),
    CLI_EXAMPLE: skill.tools.length > 0 ? toolByName.get(skill.tools[0]).cli : "",
  };
  let out = template;
  for (const [key, value] of Object.entries(values)) {
    out = out.split(`{{${key}}}`).join(value);
  }
  const left = out.match(/\{\{[A-Z_]+\}\}/g);
  if (left) die(`${skill.name}: в шаблоне остались плейсхолдеры ${left.join(", ")}`);
  return applyInvocation(applyMeta(out, skill), skill);
};

const referenceDoc = (tool) =>
  table([
    `# ${tool.name} — ${tool.purpose}`,
    "",
    `Цена: ${tool.price}${tool.limit ? ` · ${tool.limit}` : ""}. ${tool.billable ? "Платный." : "Бесплатный."}`,
    "",
    "## CLI",
    "",
    "```bash",
    tool.cli,
    "```",
    "",
    "## Параметры",
    "",
    tool.key_params,
    "",
    "## Когда не он",
    "",
    tool.when_not,
    "",
    "## Заметки",
    "",
    ...tool.notes.map((n) => `- ${n}`),
    "",
    "## Вывод",
    "",
    tool.output,
    "",
    "## Другие каналы",
    "",
    `MCP: \`${tool.name}\` · REST: \`${tool.rest}\` (база ${src.server.rest_base}) с Bearer-ключом.`,
    "",
    `Скилл: [../SKILL.md](../SKILL.md) · оглавление: [../../../docs/tools.md](../../../docs/tools.md).`,
    "",
    `<!-- сгенерировано из src/tools.json v${src.version} (${src.updated}); руками не править -->`,
  ]);

// --- артефакты --------------------------------------------------------------
const artifacts = [];
const skillDirs = [];
const pluginSkills = [];

for (const skill of cfg.skills) {
  const templatePath = join(root, "src/skills", skill.name, "SKILL.md.tpl");
  if (!existsSync(templatePath)) die(`${skill.name}: нет шаблона ${templatePath}`);
  const skillMd = expand(readFileSync(templatePath, "utf8"), skill);
  if (skillMd.length > budget.skill_md_chars) {
    die(`${skill.name}: SKILL.md ${skillMd.length} символов > ${budget.skill_md_chars}`);
  }
  const skillDir = join(root, "skills", skill.name);
  skillDirs.push(skillDir);
  pluginSkills.push(`./skills/${skill.name}`);
  artifacts.push({ path: join(skillDir, "SKILL.md"), content: skillMd });

  // Общий вход во всех навыках: три канала и таблица «CLI → MCP → REST».
  // Для точки входа и руководств — все инструменты, для остальных — свои.
  const channels = channelsReference(skill);
  if (channels.length > budget.extra_reference_chars) {
    die(
      `${skill.name}/references/how-to-call.md: ${channels.length} символов > ` +
        `budget.extra_reference_chars (${budget.extra_reference_chars})`,
    );
  }
  artifacts.push({ path: join(skillDir, "references", "how-to-call.md"), content: channels });

  for (const toolName of skill.tools) {
    const ref = referenceDoc(toolByName.get(toolName));
    if (ref.length > budget.reference_chars) {
      die(`${skill.name}/references/${toolName}.md: ${ref.length} символов > ${budget.reference_chars}`);
    }
    artifacts.push({ path: join(skillDir, "references", `${toolName}.md`), content: ref });
  }

  const extraDir = join(root, "src/skills", skill.name, "references");
  if (existsSync(extraDir)) {
    for (const file of readdirSync(extraDir)) {
      if (!file.endsWith(".md")) die(`${skill.name}/references/${file}: справочники должны быть .md`);
      const content = readFileSync(join(extraDir, file), "utf8");
      // Ручные справочники тоже гейтятся: иначе «глубина в references» превращается
      // в свалку, которую агент читает целиком.
      if (content.length > budget.extra_reference_chars) {
        die(
          `${skill.name}/references/${file}: ${content.length} символов > ` +
            `budget.extra_reference_chars (${budget.extra_reference_chars})`,
        );
      }
      artifacts.push({ path: join(skillDir, "references", file), content });
    }
  }

  // topics: проверяем, что файлы существуют, и пишем машинный индекс рядом.
  const topics = topicsList(skill);
  if (topics.length > 0) {
    for (const t of topics) {
      if (!t || typeof t.file !== "string" || !t.file.startsWith("references/")) {
        die(`${skill.name}: topics: file должен начинаться с references/ (${t && t.file})`);
      }
      if (!Array.isArray(t.keywords) || t.keywords.length === 0) {
        die(`${skill.name}: topics ${t.file}: нужен непустой список keywords`);
      }
      const known =
        t.file === "references/how-to-call.md" ||
        skill.tools.some((n) => t.file === `references/${n}.md`) ||
        existsSync(join(root, "src/skills", skill.name, t.file));
      if (!known) die(`${skill.name}: topics ${t.file}: такого файла нет`);
    }
    artifacts.push({ path: join(skillDir, "index.json"), content: topicsIndex(skill) });
  } else if (!checkOnly && existsSync(join(skillDir, "index.json"))) {
    rmSync(join(skillDir, "index.json"));
    console.log(`- удалён устаревший index.json: ${skill.name}`);
  }
}

// --- README, docs, llms, манифесты -----------------------------------------
const taskMap = table([
  "| Что нужно | Инструмент | Цена |",
  "|---|---|---|",
  ...src.tools.map((t) => `| ${t.purpose} | \`${t.name}\`${t.limit ? ` (${t.limit})` : ""} | ${t.price} |`),
  "",
  `*Инструментов: ${src.tools.length}; 1 кредит = ${src.credit_rub} ₽.*`,
]);

const taskMapEn = table([
  "| What you need | Tool | Price |",
  "|---|---|---|",
  ...src.tools.map((t) => `| ${t.purpose_en} | \`${t.name}\` | ${t.price_en} |`),
]);

const reference = table([
  "# Инструменты srezai — справочник",
  "",
  `> Сгенерировано из \`src/tools.json\` (версия ${src.version}, ${src.updated}). Руками не править:`,
  "> правка источника + `node scripts/generate.mjs`.",
  "",
  `MCP: \`${src.server.mcp_url}\` · REST: \`${src.server.rest_base}\` · доки: ${src.server.docs}`,
  "",
  "| Инструмент | Зачем | Цена | Объём | Когда НЕ он |",
  "|---|---|---|---|---|",
  ...src.tools.map(
    (t) => `| \`${t.name}\` | ${t.purpose} | ${t.price} | ${t.limit || "—"} | ${t.when_not} |`,
  ),
  "",
  "## Каналы вызова",
  "",
  "Один инструмент — три входа: MCP (инструмент по имени), CLI `srezai …` (есть",
  "shell), REST (только HTTP + Bearer). Навыки пакета работают через любой канал:",
  "в `SKILL.md` порядок MCP → CLI → REST, полная таблица — в",
  "`references/how-to-call.md` каждого скилла.",
  "",
  "| CLI | MCP | REST |",
  "|---|---|---|",
  ...src.tools.map((t) => `| \`${cliBase(t)}\` | \`${t.name}\` | \`${t.rest}\` |`),
  "",
  "## Параметры",
  "",
  ...src.tools.map((t) => `- **\`${t.name}\`** — ${t.key_params}`),
  "",
]);

const llms = table([
  "# srezai — web access for AI agents",
  "",
  `${src.tools.length} tools over MCP at ${src.server.mcp_url}; the same tools via CLI \`srezai\``,
  "(npm package `srezai-cli`, zero dependencies) and REST base " + src.server.rest_base + ".",
  "The skills are served by the MCP server itself (Skills over MCP): connecting with a",
  "key delivers them together with the tools, so installing this package is optional.",
  "Runet-first coverage, PDF, screenshots, site crawls, schema extraction, claim",
  "verification with quotes, synthesized answers and deep research.",
  "",
  "## For Russian-speaking readers (RU)",
  "",
  "Веб-доступ для ИИ-агентов: поиск по вебу и новостям, чтение страниц и файлов",
  "(PDF, Word, Excel, PowerPoint), карта сайта и обход раздела, извлечение полей по",
  "JSON-схеме, проверка утверждений с дословными цитатами, готовые ответы, глубокое",
  "исследование и субтитры видео. Сильное покрытие рунета. Приватность: запросы",
  "идут только на srezai.ru, ключ не печатается; в телеметрию уходит лишь имя",
  "клиента и скилла (см. X-Client), без текста запросов.",
  "",
  `## Skills (${cfg.skills.length} narrow skills, Apache-2.0)`,
  "",
  "```bash",
  "npx skills add srezai-team/srezai-web-search-pro-skills",
  "```",
  "",
  ...cfg.skills.map((s) => `- ${s.name}: ${s.title.split("— ").slice(1).join("— ") || s.title}`),
  "",
  "## Tools",
  "",
  ...src.tools.map((t) => `- ${t.name}: ${t.purpose_en}. Price: ${t.price_en}.`),
  "",
  `Generated from src/tools.json v${src.version}.`,
  "",
]);

const pluginJson = JSON.stringify(
  {
    name: "srezai-skills",
    version: src.version,
    description:
      "Веб-доступ для агентов через srezai: поиск, чтение страниц, карты сайтов, извлечение по схеме, проверка фактов, готовые ответы и глубокие исследования.",
    author: { name: "srezai", url: "https://srezai.ru" },
    homepage: "https://srezai.ru/docs/skills",
    repository: "https://github.com/srezai-team/srezai-web-search-pro-skills",
    license: "Apache-2.0",
    icon: "./assets/icon.png",
    keywords: ["web-search", "ai-agents", "mcp", "cli", "runet", "fact-checking"],
    skills: pluginSkills,
  },
  null,
  2,
) + "\n";

const marketplaceJson = JSON.stringify(
  {
    name: "srezai-skills",
    description:
      "Официальные скиллы srezai: веб-поиск, чтение страниц, карты сайтов, проверка фактов, ответы и субтитры видео — через CLI srezai, MCP или REST.",
    owner: { name: "srezai", url: "https://srezai.ru" },
    plugins: [
      {
        name: "srezai-skills",
        source: "./",
        description: `${cfg.skills.length} скиллов srezai: веб-поиск, чтение страниц, карты сайтов, проверка фактов, ответы, субтитры видео, интеграция, миграция и оценка качества. Работают через CLI srezai, MCP или REST.`,
      },
    ],
  },
  null,
  2,
) + "\n";

// Один контент — несколько харнессов: каждый манифест указывает на те же skills/.
// Схемы повторяют то, что реально используют официальные паки конкурентов.
const repositoryUrl = "https://github.com/srezai-team/srezai-web-search-pro-skills";
const harnessDescription =
  "Веб-доступ для агентов через srezai: поиск, чтение страниц, карты и обход сайтов, извлечение по схеме, проверка фактов с цитатами, ответы, глубокие исследования, субтитры видео, интеграция в код, миграция и оценка качества.";

const codexPluginJson = JSON.stringify(
  {
    name: "srezai-skills",
    version: src.version,
    description: harnessDescription,
    author: { name: "srezai", url: "https://srezai.ru" },
    homepage: "https://srezai.ru/docs/skills",
    repository: repositoryUrl,
    license: "Apache-2.0",
    keywords: ["web-search", "ai-agents", "mcp", "cli", "research", "fact-checking", "crawl"],
    skills: pluginSkills,
    mcpServers: "./.mcp.json",
  },
  null,
  2,
) + "\n";

const cursorPluginJson = JSON.stringify(
  {
    name: "srezai-skills",
    displayName: "srezai",
    version: src.version,
    description: harnessDescription,
    author: { name: "srezai", url: "https://srezai.ru" },
    homepage: "https://srezai.ru/docs/skills",
    repository: repositoryUrl,
    license: "Apache-2.0",
    keywords: ["web-search", "ai-agents", "mcp", "research", "fact-checking", "crawl"],
    skills: pluginSkills,
    rules: "./rules/",
    mcpServers: {
      srezai: { url: src.server.mcp_url },
    },
  },
  null,
  2,
) + "\n";

const geminiExtensionJson = JSON.stringify(
  {
    name: "srezai-skills",
    version: src.version,
    description:
      "Web search, page reading, site maps and crawls, schema extraction, claim verification with quotes, answers, deep research and video transcripts for Gemini CLI via the srezai hosted MCP server and skills.",
    mcpServers: {
      srezai: {
        httpUrl: src.server.mcp_url,
        headers: { "X-Client-Name": "gemini cli" },
      },
    },
  },
  null,
  2,
) + "\n";

// manifest.json: машинный индекс пакета — версия, состав, хеши скиллов.
// Нужен, чтобы потребитель мог сверить установленное с опубликованным.
const skillManifest = cfg.skills
  .slice()
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  .map((skill) => {
    const artifact = artifacts.find((a) => a.path === join(root, "skills", skill.name, "SKILL.md"));
    if (!artifact) die(`${skill.name}: не найден сгенерированный SKILL.md для manifest.json`);
    return {
      name: skill.name,
      path: `./skills/${skill.name}`,
      kind: skill.kind,
      user_invocable: Boolean(skill.user_invocable),
      tools: skill.tools,
      sha256: createHash("sha256").update(artifact.content).digest("hex"),
    };
  });

const manifestJson = JSON.stringify(
  {
    name: "srezai-skills",
    version: src.version,
    repository: repositoryUrl,
    license: "Apache-2.0",
    served_over_mcp: src.server.mcp_url,
    generated_from: ["src/tools.json", "src/skills.json", "src/skills/*/SKILL.md.tpl"],
    designed_for: {
      claude_code: ".claude-plugin/plugin.json",
      codex: ".codex-plugin/plugin.json",
      cursor: ".cursor-plugin/plugin.json",
      gemini_cli: "gemini-extension.json",
      any_agent: "skills/*/SKILL.md",
    },
    counts: { skills: cfg.skills.length, tools: src.tools.length },
    skills: skillManifest,
  },
  null,
  2,
) + "\n";

artifacts.push(
  { path: join(root, "docs/tools.md"), content: reference },
  { path: join(root, "llms.txt"), content: llms },
  { path: join(root, "VERSION"), content: `${src.version}\n` },
  { path: join(root, ".claude-plugin/plugin.json"), content: pluginJson },
  { path: join(root, ".claude-plugin/marketplace.json"), content: marketplaceJson },
  { path: join(root, ".codex-plugin/plugin.json"), content: codexPluginJson },
  { path: join(root, ".cursor-plugin/plugin.json"), content: cursorPluginJson },
  { path: join(root, "gemini-extension.json"), content: geminiExtensionJson },
  { path: join(root, "manifest.json"), content: manifestJson },
);

// README: только блок инструментов (остальное правится руками).
const readmePath = join(root, "README.md");
if (existsSync(readmePath)) {
  const splice = (text, tag, body) => {
    const re = new RegExp(`(<!-- GENERATED:${tag}[^>]*-->)([\\s\\S]*?)(<!-- /GENERATED:${tag} -->)`);
    if (!re.test(text)) return null;
    return text.replace(re, (_all, open, _old, close) => `${open}\n${body}\n${close}`);
  };
  const spliced = splice(readFileSync(readmePath, "utf8"), "tools-readme", taskMapEn);
  if (spliced) artifacts.push({ path: readmePath, content: spliced });
}

// --- чистка осиротевших скиллов -------------------------------------------
const skillsRoot = join(root, "skills");
if (!checkOnly && existsSync(skillsRoot)) {
  for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(skillsRoot, entry.name);
    if (!skillDirs.includes(full)) {
      rmSync(full, { recursive: true, force: true });
      console.log(`- удалён осиротевший скилл skills/${entry.name}`);
    }
  }
}
// Корневой SKILL.md больше не существует: скиллы живут в skills/*/SKILL.md.
if (!checkOnly && existsSync(join(root, "SKILL.md"))) {
  rmSync(join(root, "SKILL.md"));
  console.log("- удалён корневой SKILL.md (переехал в skills/*/SKILL.md)");
}

// --- контрольные суммы ------------------------------------------------------
// runs/ — артефакты eval-прогонов: временные, в контрольные суммы не входят.
const SKIP_DIRS = new Set([".git", "node_modules", "runs"]);
const CHECKSUMS = "SHA256SUMS.txt";
const walk = (dir, found = []) => {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, found);
    else if (entry.isFile()) found.push(full);
  }
  return found;
};

const byPath = new Map(artifacts.map((a) => [a.path, a.content]));
const lines = [];
for (const file of walk(root)) {
  const relativePath = file.slice(root.length + 1).split("\\").join("/");
  if (relativePath === CHECKSUMS) continue;
  const content = byPath.has(file) ? byPath.get(file) : readFileSync(file);
  lines.push(`${createHash("sha256").update(content).digest("hex")}  ${relativePath}`);
}
artifacts.push({ path: join(root, CHECKSUMS), content: lines.join("\n") + "\n" });

// --- запись или проверка ----------------------------------------------------
let drifted = 0;
for (const artifact of artifacts) {
  const relativePath = artifact.path.slice(root.length + 1);
  const current = existsSync(artifact.path) ? readFileSync(artifact.path, "utf8") : null;
  if (current === artifact.content) {
    console.log(`= ${relativePath}`);
    continue;
  }
  drifted += 1;
  if (checkOnly) {
    console.error(`! ${relativePath} — расходится с src/tools.json`);
    continue;
  }
  mkdirSync(dirname(artifact.path), { recursive: true });
  writeFileSync(artifact.path, artifact.content, "utf8");
  console.log(`+ ${relativePath}`);
}

if (checkOnly && drifted > 0) {
  die(`\n${drifted} артефакт(ов) устарели: запусти node scripts/generate.mjs и закоммить.`);
}
if (!checkOnly) {
  const est = Math.ceil(descriptionChars / 3.1);
  console.log(`\nописания: ${descriptionChars} символов ≈ ${est} токенов (бюджет ${budget.descriptions_chars} символов)`);
}
console.log(checkOnly ? "\nвсе артефакты совпадают с источником" : `\nготово: версия ${src.version}, скиллов ${cfg.skills.length}, инструментов ${src.tools.length}`);
