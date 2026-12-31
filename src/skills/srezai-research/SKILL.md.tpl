---
name: srezai-research
description: {{DESCRIPTION}}
license: Apache-2.0
---

# srezai-research — проверка, готовый ответ, глубокое исследование

Ступени `search` → `answer` → `verify` → `deep`.

{{HOW_TO_CALL}}

{{TOPICS}}

## Быстрый старт

```bash
{{CLI_EXAMPLE}}
```

## Инструменты

{{TOOLS_SUMMARY}}

{{TOOL_DETAILS}}

## Процедуры

- **Проверка (verify-first).** Утверждение — одной фразой; `srezai verify "…"
  --language ru --max-sources 3` — **до** текста. `supported` — ссылайся; `refuted` —
  неверно; `mixed`/`unverified` — не факт.
- **Готовый ответ.** `answer --depth …` — **черновик**: сверяй ссылки.
- **Исследование (талон).** `deep "тема" --async` → талон; `status <ticket>` — опрос
  с паузами (дозабор бесплатный); синхронный рвётся ~на 150-й с; пока висит — другие
  треки.
- **Широкая тема.** 3–5 непересекающихся треков `search`/`read`, ≤20 кредитов —
  [оркестратор](references/orchestrator.md).
- **Прогноз.** Вопрос о вероятности или исходе будущего события — открой
  [рынки предсказаний](references/prediction-markets.md); рынок — ожидание, не
  факт; установленный факт — `verify`.

## Пределы данных

- **Сниппет ≠ источник:** факт — после `read`.
- **Нет в выдаче ≠ нет в мире:** «не нашлось» — про запрос.
- **`publishedDate` может не быть:** дата неизвестна, а не «свежо».
- **`unverified`/`mixed` — честный результат, не сбой:** противоречия показывай, не
  сглаживай.
- Шкала — [verification.md](../srezai-web/references/verification.md).

## Правила

- `deep`/`verify` — последняя ступень; перед ними — `get_usage`.
- Стоп: два независимых источника согласны; расхождения названы.
- `answer`/`deep` — не источник (сверяй со страницами); цифры, даты, релизы —
  официальный домен.
- Каждый тезис — inline-ссылка; пять шагов —
  [research-workflow.md](references/research-workflow.md); ошибки —
  [errors.md](../srezai-web/references/errors.md),
  [security.md](../srezai-web/references/security.md).

{{HANDOFF}}

## Версия

Скиллы {{VERSION}}.
