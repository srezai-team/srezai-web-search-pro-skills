# srezai skills 0.15.0

Синхронизация с живым MCP-сервером и два новых справочника от Skill Radar.

## Исправлено

- **`src/tools.json` догнал сервер.** Добавлены `video_srt` и `browser_task`:
  теперь 14 рабочих инструментов вместо 13. `yt_srt` переименован в
  `video_srt` (11 площадок, 15 кредитов за успешно отданный ролик, без
  `prompt`/`speakers`); старое имя осталось на сервере заглушкой — в пакете
  оно вынесено в `deprecated_aliases`, и `check-drift` больше не падает.
- **`srezai-transcript`** переведён на `video_srt`; обновлены площадки, цена и
  пределы, убраны упоминания `speakers`.
- **`srezai-read`** получил `browser_task` (20 кредитов за успешную задачу, до
  8 шагов, только чтение и навигация) и справочник по нему.
- В `srezai-build`, `srezai-migrate`, `srezai-web`, `srezai-workflow` —
  ссылки на `video_srt` и актуальные лимиты.

## Новое

- **`srezai-search`**: сценарий «люди и компании» —
  `references/people-companies.md`: запросы `web_search` по компаниям и
  людям, проверка профиля через `read_url`/`extract`.
- **`srezai-research`**: `references/prediction-markets.md` — рынки
  предсказаний pdata.world (14 площадок, read-only), маршрут запросов и
  правила цитирования: рынок — ожидание, не факт.

## Проверка

`node scripts/generate.mjs --check`, `bash scripts/selftest.sh`,
`SRZ_API_KEY=… SRZ_REQUIRE_KEY=1 node scripts/check-drift.mjs` — все зелёные.
CI `validate` на main — success.

Установка:

```bash
npx skills add srezai-team/srezai-web-search-pro-skills
```

Полная документация: `llms.txt`, `docs/tools.md`, references внутри каждого
скилла.
