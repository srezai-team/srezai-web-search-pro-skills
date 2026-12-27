---
name: srezai-workflow-seo-audit
description: {{DESCRIPTION}}
license: Apache-2.0
---

# srezai-workflow-seo-audit — аудит, а не чек-лист

Задача: собрать список **конкретных SEO-ошибок с адресами-доказательствами**.
Каждое утверждение опирается на прочитанный факт: заголовок страницы, ответ
robots.txt, отсутствие карты сайта.

{{HOW_TO_CALL}}

{{TOPICS}}

## Когда брать

- «Проверь, всё ли в порядке с SEO на <домен>».
- «Почему страница не индексируется / не попадает в выдачу».
- «Почему сайт медленный / проверь Core Web Vitals».
- Сравнение SEO-здоровья своего и конкурентного сайта.

## Порядок

1. **Карта.** `map(url, limit=200)`. Смотрите `source` и `total`:
   - `source: sitemap` — карта есть;
   - `source: links` — sitemap нет, только ссылки со стартовой (находка);
   - `total: 0` — JS-SPA без карты: зафиксируйте как проблему и идите по известным
     адресам, не циклитесь.
2. **robots.txt.** `read_url(<origin>/robots.txt)`: `Disallow`, `Sitemap:`.
3. **Главная и разделы.** `read_urls` пачкой (до 10): главная, 3–5 разделов,
   3–5 карточек.
4. **Поля по схеме.** На 5–10 адресах `extract`:
   `{"title":"string","description":"string","h1":"string","canonical":"string?","og_title":"string?","og_image":"string?","h1_count":"number?","word_count":"number?"}`.
   Так видны дубли и пустые мета — по факту, а не на глаз.
5. **Дубли.** Совпадения `title`/`description` у 3+ страниц — критично.
6. **Доступность.** `source_blocked` (антибот) — это блокировка бота, а не
   SEO-ошибка: отметьте отдельно и не путайте с доступом Googlebot.
7. **Скорость.** Для 1–3 ключевых URL вызовите публичный PageSpeed Insights API
   v5 (`pagespeedonline/v5/runPagespeed`, `strategy=mobile|desktop`) через
   доступный HTTP-канал (`bash`/`curl` или `srezai-read` к URL API); хостовый
   MCP и OAuth не нужны. Возьмите scores, lab (LCP/CLS/TBT/FCP/TTFB), field
   (`loadingExperience`, включая INP), opportunities и failed-аудиты.
   429/403/таймаут не валит аудит: «не проверено» + причина. Детали —
   [performance.md](references/performance.md).
8. **Отчёт.** Таблица «проблема → приоритет → доказательство (URL) → что сделать».

## Формат отчёта

```
## Итог
Сайт: example.ru · страниц в карте: 148 · проверено: 12 · кредитов: ~24

## Критично
| Проблема | Где | Доказательство |
|---|---|---|
| Нет sitemap | весь сайт | map → source: links, /sitemap.xml 404 |

## Скорость и Core Web Vitals
| URL | Стратегия | Perf | LCP lab | INP field | CLS lab | TTFB lab | TBT lab |
|---|---|---|---|---|---|---|---|
| / | mobile | 42 | 3.8 s | 280 ms | 0.18 | 0.9 s | 620 ms |

| Проблема скорости | Где | Доказательство |
|---|---|---|
| Unused JS (opportunity) | / | audit unused-javascript, ~1.2 s |

## Важно / Мелочи / Не проверено
```

## Подводные камни

- **`map` на SPA отдаёт 0.** Это отсутствие карты, а не поломка инструмента:
  переходите к `read_url` по известным адресам.
- **403/антибот ≠ SEO-проблема.** Наш бот ходит с датацентра.
- **`extract` дороже `read_url`.** Полей 10+ — дешевле прочитать и разобрать
  текстом.
- **Выборка 10–15 страниц** находит 80% системных ошибок; полный обход — согласуйте.

## Смежные скиллы

{{SKILL_ROUTER}}

{{HANDOFF}}

## Версия

Скиллы {{VERSION}}.
