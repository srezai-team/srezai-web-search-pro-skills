# srezai skills 0.17.0

`browser_task` научился скачивать файлы.

## Что нового

- **Скачивание в `browser_task`.** Обычный клик по ссылке сохраняет файл;
  действие `download` ждёт загрузку. Файл приходит в `downloads[]` (имя, MIME,
  размер, sha256, исходный URL, base64), ошибки — в `download_errors[]`.
- **Лимиты.** До 3 файлов, 5 МБ каждый, 8 МБ всего. Файл отдаётся только при
  `success`: иначе его можно было бы получить бесплатно.
- **Правда.** Для download-задачи сам файл является доказательством: `quote`
  необязательна, но `answer` с именем файла нужен.
- **MCP.** Файлы идут отдельными `resource`-блоками, чтобы base64 не раздувал
  контекст модели; REST отдаёт их в `downloads[].content_base64`.

## Проверка

`node scripts/generate.mjs --check`, `bash scripts/selftest.sh`.

Установка:

```bash
npx skills add srezai-team/srezai-web-search-pro-skills
```

Полная документация: `llms.txt`, `docs/tools.md`,
`skills/srezai-read/references/browser_task.md`.

# srezai skills 0.16.0

Браузерная задача догнала сервер 0.4.0: планировщик, формы и передача человеку.

## Что нового

- **`browser_task`**: до 16 шагов, вкладки, iframe, списки и кнопка «назад»;
  после трёх действий без изменений страницы — `failed/no_progress`.
- **Формы.** Поиск и фильтры отправляются сами. Заявка, регистрация или
  сообщение — только с `allowSubmit=true`, иначе сервис заполняет поля и
  возвращает `handoff` с причиной, полями и инструкцией. Вход, капча и оплата
  не выполняются.
- **Человеку.** `handoff` при логине, капче, антиботе и подтверждении формы;
  `includeScreenshot` добавляет PNG финальной страницы.
- **Правда.** `success` по-прежнему только с дословной цитатой и подтверждёнными
  числами или расчётом; `blocked` и `failed` не тарифицируются.

## Проверка

`node scripts/generate.mjs --check`, `bash scripts/selftest.sh`.

Установка:

```bash
npx skills add srezai-team/srezai-web-search-pro-skills
```

Полная документация: `llms.txt`, `docs/tools.md`, `skills/srezai-read/references/browser_task.md`.
