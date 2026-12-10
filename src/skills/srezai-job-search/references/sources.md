# Источники вакансий: что читается, а что нет

Проверено 2026-12-10 из периметра srezai. «Читается» = `read_url` отдаёт
содержимое страницы или фида; «API» = структурированный ответ.

## Основные

| Источник | Что даёт | Как звать | Примечание |
|---|---|---|---|
| **hh.ru** | крупнейшая база RU | `https://hh.ru/search/vacancy?text=<q>&area=1` | выдача и карточка `/vacancy/<id>` читаются полностью |
| **hh.ru RSS** | свежие вакансии без JS | `https://hh.ru/search/vacancy/rss?text=<q>&area=1` | недокументирован; 200 с сервера; фильтры `text`, `area`, `professional_role`, `order_by` |
| **hh.kz** | Казахстан | `https://hh.kz/search/vacancy?text=<q>` | тот же движок, регион KZ |
| **Habr Career** | IT/продукт/дизайн, лучше сигнал | `https://career.habr.com/vacancies?q=<q>&type=all` | есть JSON: `https://career.habr.com/api/frontend/vacancies?q=<q>&page=1` → `id`, `href`, `title`, `remoteWork`, `salary` |
| **Telegram** | свежаки из каналов | `https://t.me/s/<channel>` | поиск по каналу: `?q=<q>`; полный текст поста, много шума и дублей |
| **LinkedIn** | KZ, удалёнка, международные | `https://www.linkedin.com/jobs/search?keywords=<q>&location=<loc>` | guest-поиск без логина; карточки читаются частично |

## Удалёнка и международные

| Источник | Формат | Как звать |
|---|---|---|
| weworkremotely | RSS | `https://weworkremotely.com/categories/remote-programming-jobs.rss` |
| RemoteOK | JSON | `https://remoteok.com/api` |
| Wellfound | HTML | `https://wellfound.com/role/r/<role>` |
| trudvsem (RU, гос) | JSON API | `https://opendata.trudvsem.ru/api/v1/vacancies?text=<q>&limit=20` |

## Дополнительно по РФ

zarplata.ru (`/vacancy?text=`), superjob.ru (`/vacancy/search/?keywords=`),
getmatch.ru (`/vacancies?sp=`) — читаются; у superjob есть API по ключу, у
getmatch API требует логин.

## Не читается — не тратить кредиты

avito.ru — антибот 403→429; enbek.kz — JS-стена; olx.kz — CloudFront 403;
rabotanur.kz и market.kz — сеть/TLS; rabota.ru — отдаёт только адреса;
Indeed, Glassdoor, Upwork — гео-блок «does not provide services in your region».

## Параметры hh в URL

`text` (поиск), `area` (1 — Москва, 2 — СПб, 40 — Казахстан, 113 — Россия),
`professional_role` (id роли), `salary` + `currency` + `only_with_salary=true`,
`experience` (`noExperience`, `between1And3`, `between3And6`, `moreThan6`),
`schedule=remote`, `employment`, `order_by=publication_time`,
`items_on_page=20..100`, `page=0..19`. Справочник ролей — `api.hh.ru/professional_roles`
(из периметра может быть 403 — тогда брать роли из выдачи).

## Экономика

Страница выдачи — 1 кредит; `read_urls` — пачкой до 10 (5 на free-тарифе);
`extract` — 2 кредита за ссылку. Порядок: выдача → отсев по заголовку → `extract`
только по шортлисту. `get_usage` бесплатен.
