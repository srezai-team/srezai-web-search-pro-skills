# Инструменты srezai — справочник

> Сгенерировано из `src/tools.json` (версия 0.15.0, 2026-12-31). Руками не править:
> правка источника + `node scripts/generate.mjs`.

MCP: `https://srezai.ru/api/mcp` · REST: `https://srezai.ru` · доки: https://srezai.ru/docs/mcp

| Инструмент | Зачем | Цена | Объём | Когда НЕ он |
|---|---|---|---|---|
| `web_search` | Ссылки, факты, сниппеты | 1 кредит за вызов | ≤30 результатов | нужен полный текст известной страницы — это read_url |
| `image_search` | Картинки и прямые ссылки на файлы | 1 кредит за вызов | 1–48 картинок | нужен текст страницы — это read_url |
| `read_url` | Текст известной страницы | 1 кредит за вызов | 200–50 000 символов за окно | адрес ещё неизвестен — сначала web_search |
| `read_urls` | Текст нескольких известных страниц сразу | 1 кредит за каждую ссылку | 1–10 ссылок | нужны отдельные поля, а не текст — это extract; страница одна — read_url |
| `extract` | 2–5 конкретных значений со страницы по JSON-схеме | 2 кредита за ссылку | 1–10 ссылок | заранее неизвестно, что искать — read_url дешевле вдвое |
| `fetch_page` | Увидеть вёрстку, типографику, сломанную страницу (скриншот) | 3 кредита; 1, если браузер не отрендерил страницу | 200–50 000 символов текста | нужен только текст — fetch_page избыточен |
| `map` | Карта сайта: разделы, адреса, объём, документы | 1 кредит за каждые 10 адресов, минимум 1 | 1–200 адресов | нужен текст страниц — это crawl; одна страница — read_url |
| `crawl` | Обойти раздел сайта и прочитать его страницы | карта + 1 кредит за каждую прочитанную страницу | 1–20 страниц | нужен только список адресов — map дешевле |
| `verify_claim` | Проверить одно утверждение с дословными цитатами | 8 кредитов за вызов | 2–5 источников | нужен обзор темы — это deep_research; нужен текст страницы — read_url |
| `answer_search` | Готовый связный ответ по нескольким источникам | 3 (fast) / 5 (balanced) / 10 (deep) кредитов | 2 (fast) – 10 (deep) страниц | нужен список ссылок — web_search в 20 раз дешевле; нужен один факт — тоже мимо |
| `deep_research` | Многошаговое исследование темы с готовым ответом и источниками | 20 кредитов + 3 за каждую 1000 output-токенов | обычно 3–10 минут, до 42 | нужен один факт или список ссылок — это web_search |
| `video_srt` | Текст ролика с 11 площадок: субтитры, конспект, цитата | 15 кредитов за каждый успешно отданный ролик | ≤5 роликов за вызов, окно по from/to, таймкоды, до 200 тыс. символов на ролик — длинный ролик приходит целиком | нужен факт из ролика — verify_claim; нужен текст статьи — read_url; площадка не из списка, ролик без субтитров, приватный или прямой эфир — не читается; это не скачивание видео и не распознавание речи по звуку |
| `get_usage` | Баланс, остаток квоты, расход и прайс | бесплатно, квоту не расходует | — | не нужен перед каждым вызовом |
| `browser_task` | Браузерный агент: шаги по задаче на сайте | 20 кредитов за успешную задачу; blocked/failed — бесплатно | до 8 шагов, один URL | нужен просто текст — read_url (1 кредит) в 20 раз дешевле; 2–5 полей — extract; скриншот — fetch_page; вход и капча не поддерживаются |

## Каналы вызова

Один инструмент — три входа: MCP (инструмент по имени), CLI `srezai …` (есть
shell), REST (только HTTP + Bearer). Навыки пакета работают через любой канал:
в `SKILL.md` порядок MCP → CLI → REST, полная таблица — в
`references/how-to-call.md` каждого скилла.

| CLI | MCP | REST |
|---|---|---|
| `srezai search` | `web_search` | `POST /api/v1/search` |
| `srezai media` | `image_search` | `POST /api/v1/media` |
| `srezai read` | `read_url` | `POST /api/v1/read` |
| `srezai read` | `read_urls` | `POST /api/v1/read` |
| `srezai extract` | `extract` | `POST /api/v1/extract` |
| `srezai fetch` | `fetch_page` | `POST /api/v1/fetch` |
| `srezai map` | `map` | `POST /api/v1/map` |
| `srezai crawl` | `crawl` | `POST /api/v1/crawl` |
| `srezai verify` | `verify_claim` | `POST /api/v1/verify` |
| `srezai answer` | `answer_search` | `POST /api/v1/answer` |
| `srezai deep` | `deep_research` | `POST /api/v1/deep` |
| `srezai transcript` | `video_srt` | `POST /api/v1/transcript` |
| `srezai whoami` | `get_usage` | `GET /api/v1/whoami` |
| `—` | `browser_task` | `POST /api/v1/browser-task` |

## Параметры

- **`web_search`** — query (операторы: site:, -site:, filetype (pdf|docx|xlsx|csv|pptx|txt|rtf|epub|odt|ods|odp), intitle:, inurl:, "фраза", OR), num, depth (flash|auto), language (auto|ru|en), country (auto|ru|by|kz|us|gb|de), includeDomains/excludeDomains (≤10), timeRange, publishedAfter/publishedBefore, excerpts, chunksPerSource, category
- **`image_search`** — query, num, timeRange, safe
- **`read_url`** — url, maxChars, offset, engine (auto|fast|dynamic|stealth), fresh
- **`read_urls`** — urls, maxChars (общий для всех), engine, fresh
- **`extract`** — url|urls, schema, instruction, engine
- **`fetch_page`** — url, maxChars
- **`map`** — url, limit, search, selectPaths, excludePaths, types (pdf|docx|xlsx|csv|pptx|txt|rtf|epub|odt|ods|odp|zip), includeSubdomains, intent
- **`crawl`** — url, limit, search (по тексту), selectPaths (по адресу), excludePaths, intent
- **`verify_claim`** — claim, query, language, timeRange, maxSources
- **`answer_search`** — query, depth (fast|balanced|deep), language
- **`deep_research`** — query, ticket (дозабор готового ответа — бесплатно)
- **`video_srt`** — videos (≤5), languages, timestamps, from, to, maxChars
- **`get_usage`** — verbose
- **`browser_task`** — url, task, maxSteps (1–8), maxChars (500–12 000)
