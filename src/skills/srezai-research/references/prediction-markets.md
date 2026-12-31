# Рынки предсказаний (pdata.world)

Рыночная оценка вероятности будущего события: выборы, ставка ЦБ, цена,
исход спора. pdata.world собирает публичные площадки предсказаний
(Polymarket, Kalshi и ещё 12). Открывай на вопрос «какова вероятность / кто
выиграет / что будет, если»; установленный факт — `verify_claim`. Ставки,
букмекерские линии и приватные вопросы — вне задачи; только чтение.

## Каналы

- **MCP:** `https://api.pdata.world/mcp` (Streamable HTTP, без ключа, 24
  read-only инструмента).
- **REST:** `GET https://api.pdata.world/api/v1` — `/search/suggest`,
  `/markets`, `/events/{source}/{id}/brief?format=md`, `/markets/batch` и
  `/events/batch` (до 50 id), `/events/{source}/{id}/history`, `/status`.
- **Bulk:** ночные JSONL/Parquet `https://api.pdata.world/bulk/index.json`;
  сделки Parquet `https://pdata.world/data/history`.
- **SQL:** read-only Postgres `pg.pdata.world:6433`, база `pdata_new`,
  пользователь `pdata_readonly`, таймаут 5 с; таблицы `pdata_public.*`.

## Маршрут

1. `search_suggest(q)` — найти событие, взять `event_path`.
2. `get_event_brief` — цена, время, ссылка; сверь исход с вопросом и прочитай
   `quote_tier`.
3. `get_question` (`source:event_id`) — тот же вопрос на разных площадках:
   сначала `message` и `rule_differences`, затем цена каждой площадки
   отдельно. `verified: false` — событие одно, но другие площадки могут
   спрашивать о том же.
4. `get_event_history` — ряд цены и объёма (включая архив); `get_order_book`
   — стакан и стоимость покупки на `amount_usd` (Kalshi, Polymarket);
   `get_market_candles` / `get_market_trades` — свечи и сделки одного рынка;
   `compare_pairs` — пара firm-котировок с `resolution_diff` и правилами.

## Правила цитаты

- **Качество цены.** Читай `quote_tier` до цитирования: `firm` — цену можно
  называть; `indicative`, `thin`, `one_sided`, `stale`, `empty`, `unknown`,
  `untraded`, `settled` — помечай словами («индикативная», «тонкая»,
  «устаревшая»). Смотри `quotable`, `price_basis`, `price_source`; у закрытого
  рынка `result` — отдельно от последней цены.
- **Каждая площадка — отдельной строкой.** Не усредняй цены площадок;
  различия правил резолва (`rule_differences`, `resolution_diff`) — до
  сравнения.
- **Не смешивай `price_family`.** `quote` (котировка) и `trade` (сделка) —
  разные ряды; в одну строку и график не склеивать.
- **Единицы.** `probability` — 0–1, в ответе переводи в проценты (×100).
  Объём — в валюте площадки: обычно контракты по $1, кэш на
  Predict/Limitless/Seer, «мана» на Manifold.
- **Время и ссылка.** Время наблюдения UTC (`_meta.as_of` — ответ,
  `_meta.data_as_of` — данные) и ссылка на событие (`event_url`, `pdata_url`,
  `_meta.cite_as`).
- **Рынок — ожидание, не факт.** Котировка не доказывает исход и не заменяет
  `verify_claim`; вывод «рынок сказал — значит правда» не делай.
- `live: false` в `get_order_book` — сохранённая котировка, не live: прочитай
  `note` (почему и насколько стара).

## Лимиты и отказ

50 запросов/с на IP (всплеск 100), описательный `User-Agent`; на 429/503 жди
`Retry-After`; для полного скана — bulk-файлы. Сервис недоступен или пустой
ответ — «не проверено», не выдумывай цифры.
