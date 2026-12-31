# browser_task — Браузерный агент: шаги по задаче на сайте

Цена: 20 кредитов за успешную задачу; blocked/failed — бесплатно · до 8 шагов, один URL. Платный.

## CLI

```bash
—
```

## Параметры

url, task, maxSteps (1–8), maxChars (500–12 000)

## Когда не он

нужен просто текст — read_url (1 кредит) в 20 раз дешевле; 2–5 полей — extract; скриншот — fetch_page; вход и капча не поддерживаются

## Заметки

- когда read_url/extract не справляются: раскрыть меню, ввести запрос в поиске
- только чтение и навигация; капча/логин → blocked, не тарифицируется
- CLI 0.1.2: команды нет — MCP browser_task или REST POST /api/v1/browser-task

## Вывод

status, answer, text, steps[], url; blocked/failed не тарифицируются

## Другие каналы

MCP: `browser_task` · REST: `POST /api/v1/browser-task` (база https://srezai.ru) с Bearer-ключом.

Скилл: [../SKILL.md](../SKILL.md) · оглавление: [../../../docs/tools.md](../../../docs/tools.md).

<!-- сгенерировано из src/tools.json v0.14.1 (2026-12-31); руками не править -->