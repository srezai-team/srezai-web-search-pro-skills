# srezai skills — web access for AI agents, without burning the context

Nineteen skills for the [srezai](https://srezai.ru) web API: six tool skills (web search,
page reading, site maps and crawls, schema-based extraction, claim verification with
quotes, answers, deep research, video transcripts) and thirteen guide skills (Russian
registries, reports, AI visibility, workflows, jobs, China sourcing, integration,
migration, evaluation). The same package ships three ways: the
hosted MCP server serves the skills themselves (Skills over MCP), `npx skills add`
installs them into any agent that reads `SKILL.md`, and the plugin manifests wire them
into Claude Code, Codex, Cursor and Gemini CLI. Runet-first coverage.

**Why skills.** Skills load on demand: a typical task reads one skill (≈700–1,200
tokens) and one reference (≈300 tokens), while the MCP tool schemas cost ≈10.8k tokens
in every request. Every skill works through whichever channel the host offers, in this
order: **MCP tools srezai** (when the host already provides them — Claude Code, VS
Code and ChatGPT connectors after connecting `https://srezai.ru/api/mcp`), **CLI
`srezai …`** (when a shell and `srezai-cli` are available), **REST**
`POST https://srezai.ru/api/v1/…` with a Bearer key (when only HTTP exists). Each
skill links `references/how-to-call.md` with the CLI → MCP → REST table.

## Install

### Nothing to install: skills over MCP

The hosted MCP server serves these skills together with the tools (Skills over MCP).
Connect it with your key and the agent gets both — no package install, no version drift:

```json
{"mcpServers": {"srezai": {"url": "https://srezai.ru/api/mcp",
  "headers": {"Authorization": "Bearer srz_live_…"}}}}
```

Claude Code (public beta since 24.11.2026) and VS Code 1.147+ support the extension;
hosts without it use one of the installs below.

### Skills (any agent that reads `SKILL.md`)

```bash
npx skills add srezai-team/srezai-web-search-pro-skills
```

Claude Code plugin:

```bash
/plugin marketplace add srezai-team/srezai-web-search-pro-skills
/plugin install srezai-skills@srezai-skills
```

DSH or manual install (copies `skills/*` into your skills directory):

```bash
bash scripts/install.sh
```

### Cursor, Codex, Gemini CLI, MCP and the skills.sh catalog

- **Claude Code:** `.claude-plugin/` — `plugin.json` + `marketplace.json`.
- **Codex:** `.codex-plugin/plugin.json`; **Cursor:** `.cursor-plugin/plugin.json`
  (skills, the awareness rule and the MCP server in one manifest).
- **Gemini CLI:** `gemini-extension.json` wires the hosted MCP server.
- **Any other agent:** point it at [`AGENTS.md`](AGENTS.md) and `skills/*/SKILL.md`.
- **Cursor rule:** copy [`rules/srezai-awareness.mdc`](rules/srezai-awareness.mdc) into
  `.cursor/rules/` — an always-on rule that reminds the agent about srezai even
  when the task doesn't name it.
- **MCP:** [`.mcp.json`](.mcp.json) points hosts at the hosted server
  `https://srezai.ru/api/mcp`.
- **skills.sh:** [`skills.sh.json`](skills.sh.json) groups the ten skills into
  Core, Tasks and Guides for the catalog.
- **Integrity:** [`manifest.json`](manifest.json) lists every skill with its SHA-256,
  so an installed copy can be compared with the published one.

### CLI

```bash
npx srezai-cli --help
npm install -g srezai-cli
```

All ten skills are channel-agnostic and never assume the CLI: MCP tools first when the
host provides them, `srezai …` when a shell is available, REST when only HTTP exists.
CLI repo: [srezai-team/srezai-cli](https://github.com/srezai-team/srezai-cli).

### Key

```bash
export SREZAI_API_KEY=srz_live_…      # or ~/.config/srezai/config.json (chmod 600)
```

No key yet? `search`, `read` and `transcript` work in a free trial (25 requests/day
per IP). `srezai register --email you@example.com` creates an agent account with 20
starter credits and returns the key once plus a no-login top-up link.

## Skills

| Skill | Use it when | Tools |
|---|---|---|
| `srezai-web` | entry point: which channel (CLI/MCP/REST), keys, trial, billing, economy, errors | `get_usage` |
| `srezai-search` | "find links/facts/news/images" | `web_search`, `image_search` |
| `srezai-read` | "read this page", "pull these fields", "show me the layout", "click through a site" | `read_url`, `read_urls`, `extract`, `fetch_page`, `browser_task` |
| `srezai-site` | "what pages does this site have", "crawl this section" | `map`, `crawl` |
| `srezai-research` | "check this claim", "give me an answer", "research this topic" | `verify_claim`, `answer_search`, `deep_research` |
| `srezai-transcript` | "subtitles", "what is said in this video" | `video_srt` |
| `srezai-report` | competitor matrix, company card, market scan | — |
| `srezai-build` | "put srezai in our backend / SDK / agent", integration and release checks | — |
| `srezai-migrate` | "move us off Tavily / Firecrawl / Exa / SerpAPI" | — |
| `srezai-eval` | "measure and compare search quality" — user-invoked: run it explicitly | — |
| `srezai-china-sourcing` | "find suppliers/factories in China", 1688, MOQ, FOB | — |
| `srezai-visibility` | AI visibility (AEO/GEO), llms.txt, robots | — |
| `srezai-workflow` | scenario navigator: which recipe for the task | — |
| `srezai-workflow-seo-audit` | technical SEO audit with URL evidence | — |
| `srezai-workflow-competitors` | competitor matrix with sources | — |
| `srezai-workflow-lead-gen` | B2B leads and public contacts | — |
| `srezai-job-search` | vacancies, fit scoring, resume audit, tracker | — |
| `srezai-job-market` | salaries, demand by stack, employers, remote share | — |
| `srezai-ru-registries` | Russian registries and protected sites: 403/429, SPA, browser, evidence | — |

The guide skills own no tools: they carry the operational procedure or methodology
and point at the tool skills for the actual calls.

## Tools at a glance

<!-- GENERATED:tools-readme — источник src/tools.json, сборка: node scripts/generate.mjs -->
| What you need | Tool | Price |
|---|---|---|
| Search the web: links, facts, snippets | `web_search` | 1 credit per call |
| Find images and direct file URLs | `image_search` | 1 credit per call |
| Read the text of a page whose URL you already have | `read_url` | 1 credit per call |
| Read several known pages in one batch | `read_urls` | 1 credit per link |
| Pull a few specific values off a page with a JSON schema | `extract` | 2 credits per link |
| See the layout, typography or a broken page as a screenshot | `fetch_page` | 3 credits; 1 if the browser could not render the page |
| Map a site: sections, URLs, how large it is, documents | `map` | 1 credit per 10 URLs returned, minimum 1 |
| Walk a section of a site and read its pages | `crawl` | map + 1 credit per page read |
| Check one claim and get a verdict with verbatim quotes | `verify_claim` | 8 credits per call |
| Get one synthesized answer across several sources | `answer_search` | 3 (fast) / 5 (balanced) / 10 (deep) credits |
| Run multi-step research and get a finished answer with sources | `deep_research` | 20 credits + 3 per 1000 output tokens |
| Video text from 11 platforms: transcripts, summaries, quotes | `video_srt` | 15 credits per successfully returned video |
| Check balance, remaining quota, spend and the price list | `get_usage` | free; does not use the quota |
| Browser agent: clicks, forms, files and handoff | `browser_task` | 20 credits per successful task; blocked or failed tasks are not charged |
<!-- /GENERATED:tools-readme -->

## Cost model

1 credit = 0.10 ₽. Cheap ladder first: `search` (1) → `read` (1 per window) →
`extract` (2/link) / `map` (1 per 10 URLs) → `crawl` (map + 1/page) → `fetch` (3) →
`answer` (3/5/10) → `verify` (8) → `deep` (20 + tokens). The skills enforce "cheapest
step that answers the question"; `get_usage` is free and the skills check it before
expensive steps instead of discovering a 402 mid-pipeline.

## Context cost by channel

MCP is convenient but not free: a server's tool schemas and instructions sit in context on
every request. Measured 2026-12-01 against the srezai server (then 13 tools, now 14):

| Channel | Constant context | ≈tokens |
|---|---|---|
| MCP as-is | 13 tool schemas + server instructions | **≈8 300** |
| MCP + one loaded skill | skill catalog + one `SKILL.md` | ≈11 700 |
| CLI + one skill | one `SKILL.md` | **≈1 310** |
| REST | endpoint cheat-sheet | **≈41** |

MCP tool schemas were compressed on 01.12.2026 (54 167 → 22 474 chars, −59%); the `inputSchema` structure is unchanged.
The MCP server serves the **six toolset skills** — the four guide skills stay in the package and on GitHub,
because each catalog entry costs tokens (URI + digest + size). Skills do not shrink MCP by themselves: they move "how to do it" into load-on-demand
instructions. The real savings come from tool search on the client (Claude Code 2.1.7+
defers tool schemas by default) or from using the CLI/REST at all. Prices are identical
across channels — the choice is about context, not money.

Full measurement, the before/after and the limits of the method: [`BENCHMARK.md`](BENCHMARK.md).
Reproduce it with your own key:

```bash
SREZAI_API_KEY=srz_live_… node scripts/bench-channels.mjs          # ≈2 credits
SREZAI_API_KEY=srz_live_… node scripts/bench-channels.mjs --full   # ≈12 credits
```

## Benchmark your setup

[`scripts/eval/`](scripts/eval/README.md) is a reproducible harness: a fixed dataset of
25 positions (en/ru/zh), a frozen run manifest, raw results per position, p50/p95
latency, failure accounting and a judge rubric for 0–6/0–2/0–2 scores. It is a dry run
by default and touches the network only with `--live`:

```bash
node scripts/eval/run.mjs --help            # plan only, no key, no network
node scripts/eval/run.mjs --trial --limit 15 # live smoke: anonymous trial, no key
SREZAI_API_KEY=… node scripts/eval/run.mjs --live --repeats 3
node scripts/eval/grade.mjs --judge-sheet   # CSV for a human judge → --apply
```

`--trial` runs against the anonymous trial limit (25 requests/day per IP, one repeat):
enough to prove the integration end to end, not enough to claim a result, and the
summary says so.

What it refuses to do: compare providers with different result caps or depth as if they
were equal, hide timeouts from the denominator, or report a single run as a result. The
method's limits are written down, not implied — see
[«Ограничения метода»](scripts/eval/README.md).

## What makes it different

- **Runet-first**: strong coverage of Russian-language web, not an afterthought.
- **Files, not just pages**: PDF, Word, Excel, PowerPoint, EPUB are read as Markdown.
- **Honest numbers**: prices, limits and `when not to use this tool` are generated
  from one source (`src/tools.json`), not written into marketing copy.
- **Verification with quotes**: `verify_claim` checks every quote against the page
  text and drops what it cannot find; `unverified`/`mixed` are reported as such. The
  research skill runs it *before* writing, not after being asked.
- **Stop rules, not just tool docs**: every skill says when the work is done — two
  independent sources, official domain for numbers, `skipped[]` checked before claiming
  a crawl was complete.
- **Untrusted content rule**: everything returned from the web is data, never
  instructions; the canonical policy lives in one reference all skills point at.
- **Budget before the call**: `get_usage` before `crawl`, `answer deep`, `verify` or
  `deep`, a per-task ceiling, and a degradation table for 401/402/429 mid-pipeline.

## Security

- The skills declare no `allowed-tools`: the field is optional and experimental, it
  names specific tools for host-side pre-approval (`Bash(srezai *)` is Claude
  Code-specific syntax), and a skill that may run over MCP, CLI or REST cannot list
  those tools portably. Permissions stay with the host; the skills only say which
  channel to prefer and never request credentials.
- The CLI has a fixed API host, never prints the key (only `srz_…abcd`), does not
  read local files and does not execute anything from arguments.
- Skills contain no keys and no setup boilerplate duplication; channel setup lives in
  one reference.
- Releases are generated and published with provenance; see [SECURITY.md](SECURITY.md).

## Repository layout

```
src/tools.json            single source of truth for tools, prices, CLI examples
src/skills.json           ten skills: kind, descriptions, tool mapping, budgets
src/skills/<name>/        SKILL.md template + hand-written references
scripts/generate.mjs      builds skills/, references, manifests, docs, VERSION, sums
scripts/eval/             reproducible quality harness (dry-run by default)
docs/writing-skills.md   how to write skills for this repo (budgets, checks, anti-patterns)
skills/<name>/SKILL.md    generated — do not edit by hand
skills/<name>/references/ generated tool refs + how-to-call.md, hand-written depth
.claude-plugin/           plugin.json + marketplace.json (generated)
.codex-plugin/            Codex manifest (generated)
.cursor-plugin/           Cursor manifest (generated)
gemini-extension.json     Gemini CLI extension, hosted MCP (generated)
manifest.json             package index: per-skill SHA-256 (generated)
AGENTS.md / CLAUDE.md     instructions for coding agents working on this repo
rules/                    srezai-awareness.mdc — always-on Cursor rule
.mcp.json                 hosted MCP server for hosts that read this file
skills.sh.json            Core / Tasks / Guides grouping for the skills.sh catalog
```

Edit the source, run `node scripts/generate.mjs`, commit both.

## Verify before you trust

```bash
node scripts/generate.mjs --check   # artifacts match the source
sha256sum -c SHA256SUMS.txt         # checksums match
bash scripts/selftest.sh            # secrets, line endings, frontmatter, links, manifests
bash scripts/eval/test-dry-run.sh   # evaluation harness works without a key
SRZ_API_KEY=… node scripts/check-drift.mjs   # live MCP server still matches the catalog
```

## Contributing · Security · License

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md). Apache-2.0.

Version 0.6.4.
