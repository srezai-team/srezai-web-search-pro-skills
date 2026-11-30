---
name: srezai-research
description: {{DESCRIPTION}}
license: Apache-2.0
---

# srezai-research — проверка, готовый ответ, глубокое исследование

Ступени: `search` → `answer` → `verify` → `deep`; начинай с дешёвой, что
закрывает задачу.

{{HOW_TO_CALL}}

## Быстрый старт

```bash
{{CLI_EXAMPLE}}
```

## Инструменты

{{TOOLS_SUMMARY}}

{{TOOL_DETAILS}}

## Процедуры

### Проверка утверждения (verify-first)
1. Утверждение — одной фразой.
2. `srezai verify "…" --language ru --max-sources 3` — **до** текста.
3. `supported` — ссылайся; `refuted` — неверно; `mixed`/`unverified` — не
   считать проверенным, сказать человеку.
4. Цитаты дословные, уже сверены — используй их.

### Готовый ответ
`answer --depth fast|balanced|deep` — **черновик**: сверяй ссылки.

### Исследование (талон)
`srezai deep "тема" --async` → талон; `status <ticket>` — опрос с паузами,
дозабор бесплатный; синхронный `deep` рвётся ~на 150-й секунде.
Пока висит талон — делай другие треки.

### Широкая тема
3–5 непересекающихся треков из `search`/`read`, ≤20 кредитов —
[оркестратор](references/orchestrator.md).

## Когда остановиться

- Стоп, когда два независимых источника согласны; расхождения назови.
- `answer`/`deep` — не источник: сверяй со страницами.
- Цифры, даты, релизы, решения органа — только официальный домен.
- Каждый тезис — с inline-ссылкой; в конце — секция «Источники».
- Пять шагов и цитаты — [references/research-workflow.md](references/research-workflow.md).

## Правила

- `deep` и `verify` — последняя ступень; перед ними — бесплатный `get_usage`.
- `unverified`/`mixed` — не факт. Ошибки и безопасность —
  [errors.md](../srezai-web/references/errors.md), [security.md](../srezai-web/references/security.md).

## Версия

Скиллы {{VERSION}}.
