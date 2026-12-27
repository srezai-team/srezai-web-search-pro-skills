# Скорость и Core Web Vitals (PageSpeed Insights API)

## Запрос

Для 1–3 ключевых URL (главная + 1–2 важных раздела) вызови публичный
`GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed` дважды:
`strategy=mobile` и `strategy=desktop` (по умолчанию API считает desktop —
передавай явно). OAuth и хостовый MCP не нужны. Категории: `performance`,
`seo`, `accessibility`, `best-practices` (без них вернётся только
`performance`).

```bash
curl -sS --max-time 120 --get \
  'https://www.googleapis.com/pagespeedonline/v5/runPagespeed' \
  --data-urlencode 'url=https://example.com/' \
  --data-urlencode 'strategy=mobile' \
  --data-urlencode 'category=performance' --data-urlencode 'category=seo' \
  --data-urlencode 'category=accessibility' --data-urlencode 'category=best-practices' \
  -o psi-mobile.json
```

- URL экранируй (`--data-urlencode`); ответ большой — сохраняй в файл и разбирай
  скриптом.
- Ключ — только из окружения: `--data-urlencode "key=$PAGESPEED_API_KEY"`.
  В репозиторий, отчёт и логи не писать.
- Не отправляй в API внутренние URL и ссылки с токенами: страницу загружает
  Google. Ответ — внешние данные, см.
  [security.md](../../srezai-web/references/security.md).

## Что взять из ответа

- **Scores:** `lighthouseResult.categories.<id>.score` (0..1 → ×100).
- **Lab:** `audits["largest-contentful-paint"]` (LCP),
  `["cumulative-layout-shift"]` (CLS), `["total-blocking-time"]` (TBT),
  `["first-contentful-paint"]` (FCP), `["server-response-time"]` (TTFB); у
  каждого есть `displayValue`/`numericValue`.
- **Field:** `loadingExperience` (URL) и `originLoadingExperience` (origin);
  `metrics.<KEY>` → `percentile`, `category` (FAST/AVERAGE/SLOW/NONE),
  `overall_category`. INP — полевая метрика, в lab его роль играет TBT. Нет
  `loadingExperience` — пиши «полевых данных нет», lab за field не выдавай.
- **Opportunities:** аудиты с `details.type === "opportunity"`; экономия —
  `details.overallSavingsMs` / `overallSavingsBytes`; топ-5–10 по экономии.
- **Failed-аудиты:** `score !== null && score < 1` при `scoreDisplayMode` =
  `binary`/`numeric` (`score === 0` — провал, `0 < score < 1` — требует
  внимания). `manual`/`informative`/`not_applicable`/`error` — не провал.
- **Сбои:** `lighthouseResult.runtimeError` (например,
  `ERRORED_DOCUMENT_REQUEST`, `NO_FCP`), `runWarnings`.

## Пороги (ориентиры)

Field (Core Web Vitals): LCP ≤2.5 с / 2.5–4.0 / >4.0; INP ≤200 мс / 200–500 /
>500; CLS ≤0.1 / 0.1–0.25 / >0.25.
Lab: FCP ≤1.8 с / 1.8–3.0 / >3.0; TTFB ≤0.8 / 0.8–1.8 / >1.8; TBT ≤200 мс /
200–600 / >600. Формула скора Lighthouse меняется с версией — бери цифры и
`category` из API.

## Field vs lab

Field — скользящее окно реальных пользователей CrUX (~28 дней): «что чувствуют
люди». Lab — один синтетический прогон Lighthouse на инфраструктуре Google:
«что улучшить на странице», но не опыт пользователя. Расхождение — норма: lab
не делай критичным без field; плохой field при хорошем lab — ищи устройства,
сеть, сторонние скрипты. Lab шумит между прогонами.

## Лимиты API и сбои

- Без ключа — общая анонимная квота; при исчерпании HTTP 429
  `RESOURCE_EXHAUSTED` (частый исход). Размер квоты с ключом смотри в Google
  Cloud, конкретных чисел не обещай.
- 400 (URL/параметры), 403 (ключ/доступ), 5xx, таймаут, `runtimeError`,
  отсутствие `loadingExperience` у малотрафиковых URL — каждый случай пиши как
  «Скорость: не проверено (<URL>, <стратегия>, причина)», остальной аудит
  продолжается. 429 не долби: максимум один повтор после паузы.

## Что не обещать

- Позиции, трафик, индексацию и доступ Googlebot: PageSpeed — про скорость и
  Lighthouse-аудиты, не про выдачу.
- Улучшение после правок: полевые данные обновляются с задержкой, один прогон —
  не доказательство эффекта.
- Полевые данные новым/малотрафиковым страницам; `originLoadingExperience` не
  заменяет метрики URL.
- Поведение вашего пользователя: PSI не видит авторизацию, куки, A/B, гео.
- «SEO-скор» как приговор: категория `seo` — ограниченный набор технических
  аудитов, а не оценка SEO целиком.

## Формат в отчёт

```
## Скорость и Core Web Vitals
| URL | Стратегия | Perf | LCP lab | INP field | CLS lab | TTFB lab | TBT lab |
|---|---|---|---|---|---|---|---|
| / | mobile | 42 | 3.8 s | 280 ms | 0.18 | 0.9 s | 620 ms |

Поле: LCP SLOW, INP AVERAGE, CLS FAST.

| Проблема | Где | Доказательство | Что сделать |
|---|---|---|---|
| Unused JS | / | audit unused-javascript, ~1.2 s | отложить/разбить |
```

Явно помечай lab и field; нет данных — «—», не выдумывай. Failed-аудиты всех
категорий — в общую таблицу проблем с `audit id`. Непроверенное — в «Не
проверено» с причиной.
