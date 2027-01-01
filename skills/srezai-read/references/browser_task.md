# browser_task — Браузерный агент: шаги, формы, файлы и handoff

Цена: 20 кредитов за успешную задачу; blocked/failed — бесплатно · до 16 шагов, один URL; файлы до 3×5 МБ. Платный.

## CLI

```bash
—
```

## Параметры

url, task, maxSteps 1–16, maxChars, allowSubmit, includeScreenshot

## Когда не он

нужен текст — read_url; 2–5 полей — extract; скриншот — fetch_page; вход/капча/оплата — нет

## Заметки

- поиск/фильтры — авто; заявки — только allowSubmit, иначе handoff
- логин/капча/антибот → blocked с handoff; оплата — нет
- 16 шагов; iframe/вкладки/select/back; 3 без изменений → no_progress
- файл — результат: quote необязательна, только при success

## Вывод

status, answer, quote, text, steps, evidence, handoff, screenshot_base64, downloads, download_errors; blocked/failed бесплатно

## Другие каналы

MCP: `browser_task` · REST: `POST /api/v1/browser-task` (база https://srezai.ru) с Bearer-ключом.

Скилл: [../SKILL.md](../SKILL.md) · оглавление: [../../../docs/tools.md](../../../docs/tools.md).

<!-- сгенерировано из src/tools.json v0.17.0 (2027-01-01); руками не править -->