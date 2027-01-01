# Changelog

## [0.17.0] — 2027-01-01

### Added

- `browser_task`: скачивание файлов по клику или действием `download`;
  `downloads[]` с именем, MIME, размером, sha256, URL и base64; ошибки в
  `download_errors[]`; до 3 файлов, 5 МБ каждый, 8 МБ всего.
- Для download-задачи `quote` необязательна: результат подтверждает сам файл;
  `answer` с именем файла обязателен. Файл отдаётся только при `success`.
- MCP отдаёт файлы `resource`-блоками; REST — в `downloads[].content_base64`.

### Changed

- Версия пакета 0.16.0 → 0.17.0.

## [0.16.0] — 2027-01-01

### Changed

- `browser_task` в `src/tools.json`: до 16 шагов (по умолчанию 8), вкладки,
  iframe, `select` и `back`; остановка `failed/no_progress` после трёх шагов
  без изменений страницы.
- Формы: поиск и фильтры отправляются сами; заявка, регистрация или сообщение —
  только с `allowSubmit=true`, иначе возвращается `handoff` с полями и
  инструкцией. Логин, капча и антибот дают `blocked` с `handoff`; оплата не
  выполняется.
- `includeScreenshot` возвращает PNG финальной страницы; `success` по-прежнему
  требует проверенной цитаты и подтверждённых чисел или расчёта.
- Версия пакета 0.15.0 → 0.16.0.

## [0.15.0] — 2026-12-31

### Added

- `srezai-research`: справочник `references/prediction-markets.md` — рынки
  предсказаний pdata.world (14 площадок, MCP/REST/bulk/read-only SQL без
  ключа): маршрут `search_suggest` → `get_event_brief` → `get_question` /
  `get_event_history` / `get_order_book`, лимит 50 запросов/с и правила
  цитирования. В «Процедуры» `SKILL.md` добавлено правило для прогнозных
  вопросов, в `src/skills.json` — topic «рынки предсказаний».
- Правила цитаты: читать `quote_tier` до цитирования и помечать non-firm,
  каждую площадку отдельно, `rule_differences` до сравнения, не смешивать
  `price_family` quote/trade, вероятность 0–1 переводить в %, время
  наблюдения UTC и ссылка на событие, рынок — ожидание, не факт.

### Changed

- Версия пакета 0.14.2 → 0.15.0.

## [0.14.2] — 2026-12-31

### Added

- `srezai-search`: сценарий «люди и компании» — справочник
  `references/people-companies.md` с таблицей «что ищем → запрос
  `web_search` → что проверить»: компании по отрасли/городу
  (`site:crunchbase.com/organization`, `site:hh.ru/employer`, `intitle:`),
  люди по должности (`site:linkedin.com/in`, `site:hh.ru/resume`), фильтры
  `includeDomains`/`publishedAfter` и подтверждение профиля через
  `read_url`/`extract`. В теле навыка — короткое правило и карта справок
  (`topics` с ключевыми словами «люди», «компании», «сотрудники»,
  «должность», «ЛПР»). Границы: только публичные деловые сведения, сниппет
  не равен профилю, антибот — отступ, а не обход.

### Changed

- Версия пакета 0.14.1 → 0.14.2.

## [0.14.1] — 2026-12-31

### Fixed

- Дрейф `src/tools.json` с живым MCP-сервером: добавлены `video_srt`
  (переименован из `yt_srt`; 11 площадок, 15 кредитов за успешно отданный
  ролик, без `speakers` — сервер его больше не принимает) и `browser_task`
  (браузерный агент, 20 кредитов за успешную задачу, до 8 шагов).
- `yt_srt` остался на сервере только как устаревшее имя-заглушка; в
  `src/tools.json` он вынесен в `deprecated_aliases`, а `check-drift` больше
  не считает его дрейфом и печатает число рабочих инструментов (14).
- `srezai-transcript` переведён на `video_srt`: площадки, цена и пределы
  совпадают с сервером; упоминания `speakers` убраны.
- `srezai-read` получил `browser_task`; в `srezai-build`, `srezai-migrate`,
  `srezai-web` и `srezai-workflow` обновлены ссылки на `video_srt` и лимиты.
- `check-drift` больше не падает из-за устаревшего алиаса и учитывает его при
  сверке.

### Changed

- Версия пакета 0.14.0 → 0.14.1; бюджет описаний 4582 из 4600 символов.

## [0.14.0] — 2026-12-26

### Added

- `srezai-workflow-seo-audit`: шаг «Скорость» — для 1–3 ключевых URL
  вызывается публичный PageSpeed Insights API v5 (`strategy=mobile` и
  `strategy=desktop`) через доступный HTTP-канал; хостовый MCP и OAuth не
  нужны. В отчёт добавлена секция «Скорость и Core Web Vitals»: scores,
  lab-метрики LCP/CLS/TBT/FCP/TTFB, полевые данные CrUX (включая INP),
  opportunities и failed-аудиты. При 429/403/таймауте — «не проверено» с
  причиной, остальной аудит продолжается.
- Справочник `references/performance.md` и topic в `src/skills.json`:
  пороги, field vs lab, лимиты API и что не обещать.

### Changed

- Описание `srezai-workflow-seo-audit` дополнено скоростью и Core Web Vitals;
  сумма описаний 4594 из 4600 символов (бюджет не менялся).
- Версия пакета 0.13.2 → 0.14.0.

# Changelog

## [0.13.2] — 2026-12-26

### Added

- `srezai-read`: preflight-проверка магазина через BotFleaMarket. Один
  read-only `GET https://botfleamarket.com/check/<domain>` без ключа
  отвечает, пускает ли магазин агента (`open`/`blocked`/`unreachable`),
  есть ли JSON-LD/товарный фид, и даёт score 0–100 с тиром и ссылкой на
  scorecard. В `SKILL.md` добавлены короткое правило и карта справок
  (`topics`), новый справочник `references/store-readiness.md` описывает
  пять строк ответа, статусы 200/202/400/404/429, фильтры API
  (`protocol`, `access=open`, `search`), `stores.md`, remote MCP, лимиты
  60 запросов/мин и 5 проб новых доменов в час, оговорку «score — про
  доступность, не про цены/качество» и правила безопасности
  (`untrusted_content`, никаких checkout/заказов и отправки алертов).
  Описание навыка не менялось — бюджет описаний 4561/4600.

### Changed

- Версия пакета 0.13.1 → 0.13.2.

## [0.13.1] — 2026-12-20

### Security

- `srezai-ru-registries`: убрана рекомендация `curl -k`; ошибка сертификата
  теперь трактуется как сигнал о преемнике/барьере, а не как повод отключить
  проверку. В `probing.md` команда идёт без `-k`.
- В `evidence-and-status.md` добавлено предупреждение о внешнем провайдере:
  не отправлять чувствительные идентификаторы без разрешения.
## [0.13.0] — 2026-12-20

### Added

- **`srezai-ru-registries`** — руководство по российским госреестрам и
  защищённым сайтам: ГИС ЖКХ, НСПД/ПКК, kad.arbitr, ЕИС, e-disclosure, суды,
  ФССП, Росстат, ЦБ. Маршрут «дешёвое чтение → API/выгрузка → браузер с
  российского IP → официальный преемник», диагностика 401/403/429/451,
  капчи, TLS и SPA, работа с XHR/Playwright, статусы и проверка цитат.
  Справочники: `site-playbook.md`, `probing.md`, `evidence-and-status.md`.
  Навык включён в MCP-каталог (`SELECTED_GUIDES` в вендоринге).
- Бюджет описаний `descriptions_chars` 4300 → 4600: добавлено описание
  нового навыка (4561 символов суммарно). Это осознанный рост постоянного
  контекста на ~400 символов; тела навыков остаются под прежними гейтами.

### Changed

- Версия пакета 0.12.0 → 0.13.0.
## [0.12.0] — 2026-12-15

### Added

- **Карта справок и машинный индекс (`topics`)**: у навыка можно задать список
  «ключевые слова задачи → файл»; генератор рисует таблицу в SKILL.md и пишет
  `skills/<name>/index.json` (то же в JSON для скриптов и будущей маршрутизации).
  Размечено 6 навыков: china-sourcing, job-search, job-market, report, visibility,
  research. Смысл: навык может расти (10+ тем), а читается один файл по слову.
  Заполняется в `src/skills.json` → `topics` (файл, заголовок, keywords).
- Placeholder `{{TOPICS}}` в шаблонах; гейт проверяет, что файл из topics
  существует и keywords не пусты; старый `index.json` удаляется, если topics убрали.

### Changed

- `budget.skill_md_chars` 6400 → 7000: карта справок добавляет ~400 симв. в
  размеченные навыки.

## [0.11.4] — 2026-12-12

### Added

- **A/B-замер "скилл vs голый агент"** (п.2, методология gstack): 5 задач с
  preregistration планов и детерминированным судьёй (substring-rubric, не LLM).
  Результат: скилл 18/22 (82%) против plain 2/22 (9%), цена x7.2 по кредитам -
  скилл ведёт к первоисточнику и verify. Планы и rubric в
  `scripts/eval/ab-dataset.json`, артефакты в `scripts/eval/ab-runs/v1-*`,
  отчёт в `BENCHMARK.md` §8. Харднесс: 5 задач, 1 прогон, судья ловит процесс.

### Changed

- **Safe-режим усилен**: в блоке «Проверка установки» уточнено, что safe-режим
  не молчит - агент называет пользователю причину пропуска шагов навыка.

## [0.11.3] — 2026-12-12

### Added

- **Safe-режим в каждом навыке** (п.1 по gstack-методологии): блок «Проверка
  установки» в {{HOW_TO_CALL}} — один дешёвый вызов проверяет работоспособность;
  не сработал — агент переключается на `web_search` + `read_url`, пропускает шаги
  навыка и называет причину, вместо тихой поломки или долбёжки. Бюджет
  skill_md_chars 6000 → 6400 (блок ~450 симв. в каждом из 18 навыков).

## [0.11.2] — 2026-12-11

### Changed — правки по полевому прогону 0.11.1 (один агент, 4 мин 17 с)

- `sources.md`: **HTML-выдача hh.ru через `read_url` идёт текстом без ссылок** —
  для ссылок рабочий канал RSS (`~20 позиций`, `<link>`, компания, регион, вилка);
  пагинация RSS не документирована — сужать запрос. Telegram: ориентир свежести —
  дата последнего поста, а не `updatedAt` страницы.
- `scoring.md`: поле `remote_status` (confirmed / possible / not_remote /
  unconfirmed) — формат только из текста; правило дедупа «разные ID — та же
  вакансия» (компания + заголовок + вилка; зеркала городов/hh↔Habr в `also_seen`).
- `resume.md`: Partial в coverage = 0,5; `print`-вид hh может не содержать
  контакты/навыки/образование/даты — это ограничение вида, не дефект резюме;
  менеджерский трек (PM/BA) с отдельными must-have.
- `letter.md`: четвёртый каркас — Ops/ERP (1С, Битрикс24, CRM).

Полевой прогон: 148 находок → 126 уникальных → 12 в шортлисте; 4 ложных
«удалёнки» отсеяны пост-фильтром; Score A 63/100, B 82/100; ≈28 кредитов.

## [0.11.1] — 2026-12-11

### Changed

- **`srezai-job-search/references/resume.md` переписан по бенчмарку 12 скиллов
  оценки резюме.** Вместо простого чек-листа — два слоя: **Score 0–100** (оси
  45% keyword coverage / 20% title-level / 20% experience / 15% responsibilities,
  формула `0.6×coverage + 0.4×fit`) и **гейты** (ATS-parseability, truth-safety
  с 5 статусами доказанности и «потолком глагола», tailoring-честность, формат).
  Добавлены: таблица требований с дословной цитатой 5–25 слов, red flags с
  severity, строка «Editing will not fix», **индекс интервьюируемости**, диф
  per-criterion вместо только итогового score, RU/KZ-локализация (заголовок hh,
  специализации, зарплата vs p25, совмещения) и антипаттерн рынка: не «оценивать»
  цифры, а давать статус доказанности. Источники рубрики — aryzh/ats-resume-checker,
  korey2028-prog/resume-claim-guard, Paramchoudhary/ResumeSkills, ivangdavila/resume.

## [0.11.0] — 2026-12-11

### Added

- **`srezai-job-search/references/resume.md` — аудит резюме перед откликом.**
  Шкала на 12 баллов (блокеры / релевантность / доказательства / гигиена), P0:
  зарплата vs рынок, заголовок, компании и даты, пересечения периодов, формат;
  P1: «О себе», навыки отдельными тегами, достижения «действие → результат»,
  ключевые слова; чтение резюме hh через `?print=true`; отдельный раздел про
  канцелярит и «машинные следы» без гонки за детекторами.
- `letter.md`: три каркаса отклика (AI/инженерия, ИБ-мостик, PM/автоматизация) и
  follow-up через 5–7 дней.

### Changed

- `sources.md` после двух полевых прогонов: hh `schedule=remote` и Habr
  `remoteWork:true` помечены как дырявые (пост-проверка формата по тексту);
  whitelist Telegram (`llm_jobs` живой, 13 каналов 302/мертвы); LinkedIn с
  периметра недоступен; getmatch — SPA без фильтров; резюме hh через `?print=true`.
- `scoring.md`: без резюме — `unscored`; формат только из текста карточки;
  overqualified при совпадении стека → `possible`, не `skip`.
- Бюджет `skill_md_chars` 5800 → **6000**: в `srezai-job-search` добавились шаг
  аудита резюме и правило «перед откликом».

Полевой прогон 11.12.2026: 19 страниц выдачи + 17 карточек ≈ 20 кредитов,
32 вакансии, 14 в шортлисте; находки из прогона внесены в справочники.

## [0.10.0] — 2026-12-10

### Added

- **`srezai-job-search` — поиск работы по вакансиям (hh.ru, hh.kz, Habr Career,
  LinkedIn, Telegram).** Кандидатская сторона: профиль и фильтры → выдача →
  отсев до чтения → карточка вакансии (`extract`) → скоринг strong/possible/skip
  → сопроводительное → трекер `PIPELINE.md`. Без автооткликов и обхода капчи:
  отправляет человек. Справочники: `sources.md` (проверенные источники и
  параметры hh, включая RSS-фид и Habr JSON), `scoring.md` (схема карточки,
  red flags, дедуп, формат трекера), `letter.md` (структура письма под hh,
  ключевые слова, чек-лист).
- **`srezai-job-market` — срез рынка труда: спрос и зарплаты.** Выборка по
  hh.ru/Habr Career/trudvsem/LinkedIn → нормализация → p25/median/p75, доля
  вакансий без вилки, разрезы по грейдам/форматам/городам, топ работодателей.
  Отчёт по формату `srezai-report`. Справочники: `sources.md`, `method.md`
  (n ≥ 30, дедуп, gross/net, что нельзя смешивать), `report.md` (шаблон).
- `skills.sh.json`: группа **Jobs** с двумя навыками.

### Changed

- Бюджет описаний 3700 → **4300** символов: после 0.9.0 (четыре workflow-навыка) и двух новых описаний сумма достигла 4189. Плюс два сокращения в `srezai-web/SKILL.md.tpl` под `skill_md_chars`.

Проверено живыми вызовами 2026-12-10: выдача hh.ru, RSS-фид hh.ru, JSON API
Habr Career, hh.kz, `extract` по карточке hh.ru, API `opendata.trudvsem.ru`.

## [0.9.0] — 2026-12-10

Четыре навыка-сценария поверх инструментов — то, чего в каталоге не было: раньше
он отвечал «вот 12 инструментов», теперь ещё и «вот рецепт под задачу».

- `srezai-workflow` — навигатор: какой сценарий брать, типовой бюджет, общие
  правила (дешёвое первым, не выдумывать адреса, стоп-условие, ошибки 401/402/429,
  видео ≠ страница).
- `srezai-workflow-seo-audit` — технический SEO-аудит: `map` → `read_urls` →
  `extract` по схеме (title/description/H1/canonical/OG), дубли, robots.txt,
  отчёт с URL-доказательствами и разделом «не проверено».
- `srezai-workflow-competitors` — матрица конкурентов: шортлист по сниппетам,
  позиционирование и цены по схеме, проверка решающей цифры, таблица с источниками.
- `srezai-workflow-lead-gen` — B2B-лиды: компании по нише и гео, публичные деловые
  контакты, проверка живости сайта, таблица с источниками и границами (только
  опубликованное, без личных данных и обхода капч).

Технически: добавлены записи в `src/skills.json` (kind `guide`), шаблоны в
`src/skills/*/SKILL.md.tpl`, бюджет `skill_md_chars` поднят 5300 → 5800 — общая
таблица-роутер в `srezai-web` и `srezai-visibility` выросла на 4 строки.
Сумма описаний 3618 из 3700 символов.

## [0.8.2] — 2026-12-09

Описания навыков переставлены так, чтобы главный ключ стоял в первых 60 символах
(карточка каталога и сниппет): «Веб-поиск для ИИ-агентов (web search)…»,
«Проверка фактов с цитатами (fact check)…», «Чтение страниц (read page, scrape)…»
и т. д. Сумма описаний сократилась с 3600 до 2902 символов при бюджете 3700.

## [0.8.1] — 2026-12-09

Каталожные метаданные для ClawHub: навык видно в каталоге с иконкой, домашней
страницей и объявленным ключом.

### Added

- `metadata.openclaw` в каждом `SKILL.md`: `emoji` (тематическая иконка навыка),
  `homepage` (`https://srezai.ru/docs/skills`), `primaryEnv: SREZAI_API_KEY` +
  `envVars` с `required: false` (пробный режим работает без ключа).
- Источник данных — `src/skills.json`: `package {homepage, primaryEnv}` и
  `emoji` у каждого навыка; рендерит генератор, руками не пишется.

### Changed

- `budget.skill_md_chars` 4950 → **5300**: блок метаданных добавляет ~270 символов
  на навык, максимум — `srezai-web` 5205.

## [0.8.0] — 2026-12-08

Релиз волны «8 декабря»: 12-й навык, маршруты между навыками, дисциплина
доказательств и машинный конверт CLI. Включает записи 0.7.8 и 0.7.9 ниже.

### Added

- **`srezai-visibility`** — 12-й навык (guide): видимость в ответах AI (AEO/GEO).
  Три режима: `audit` — группы промптов Learning / Choosing / Doing / Branded,
  прогон через `answer_search` (fast/balanced) и `deep_research`, построчные
  наблюдения (дата · язык · канал · назван ли бренд · конкуренты · цитируемые
  источники), разрывы, классификация источников «куда попадать», 1–3 действия с
  причиной и отклонёнными; `prompts` — набор промптов под тип бизнеса;
  `fix` — готовность сайта к цитированию (`llms.txt`, `llms-full.txt`, robots для
  `OAI-SearchBot`/`Claude-SearchBot`/`PerplexityBot` против обучающих ботов,
  правдивый JSON-LD, ответ в первых 2 абзацах, работа без обязательного JS).
  Справочники: `references/prompts.md`, `references/report-template.md`.
- `srezai-web`: `srezai boot` (ключ, режим, база, потолок бюджета одним JSON) и
  машинный конверт ответа (`status`/`error_code`/`credits`/`cached`) — в SKILL.md
  и `references/errors.md`; правило «`status=empty` + `NO_MATCH` = exit 0, не
  повторять».
- `references/verification.md` — шкала силы утверждений (см. 0.7.9), теперь
  канон на пакет: на неё ссылаются report, research и transcript.

### Changed

- `budget.skill_md_chars` 4600 → **4950** и `budget.descriptions_chars` 3300 →
  **3700**: 12-й навык (+402 символа описания) и блок «Передача» (+280–330 на
  навык). Проза содержательных разделов не раздувалась: максимум 4913 при лимите
  4950; описания 3600/3700.
- CLI `srezai-cli` 0.1.2 (отдельный репозиторий): конверт
  `status`/`error_code`/`credits`/`cached` без ломающих изменений, пустой
  результат — exit 0 без ретраев, команда `srezai boot`, `docs/contract.md` из
  «черновика» в актуальный контракт; 32 теста.

## [0.7.9] — 2026-12-08

Дисциплина доказательств: навыки больше не подразумевают, что «прочитал» =
«проверил». Утверждение называется своим уровнем, а пропуск проверки — не
отрицательный результат.

### Added

- `src/skills/srezai-web/references/verification.md` — шкала силы утверждений:
  **не проверено → проверена структура → прогнано на выборке → проверено вживую**;
  что можно утверждать на каждом уровне и как это формулировать в отчёте; правило
  «пропуск проверки = unknown, а не отрицательный результат»; чек-лист перед словом
  «работает». Один канон на пакет, остальные навыки ссылаются на него.
- `srezai-report`: раздел **«Оценка посылок (до отчёта)»** — неопределённые
  термины, непроверенные посылки, разрыв «действие → вывод», достаточность данных;
  3+ непроверенных посылки — сначала план проверки, а не отчёт. Правило скрининга
  «5–10 кандидатов → 1–3 рекомендации, каждый отказ с причиной», датированные
  доказательства (рынок + дата проверки у каждого факта), ссылка на шкалу.
- `srezai-research`: раздел **«Пределы данных»** — сниппет ≠ источник, отсутствие в
  выдаче ≠ отсутствие в мире, `publishedDate` может не быть, `unverified`/`mixed` —
  честный результат, противоречия источников показываются, а не сглаживаются.
- `srezai-transcript`: раздел **«Пределы транскрипта»** — авто-субтитры путают
  термины, имена и числа, цитата = таймкод, спикер-разметка приблизительна; числа и
  имена из чужого текста не домысливаются.

### Changed

- `srezai-report`: убран рукописный абзац «Когда НЕ этот скилл»: маршруты теперь в
  data-driven блоке «Передача» (`src/skills.json`), а рукописные «Дальше/Не для» в
  шаблоне запрещены AGENTS.md (−≈300 символов).
- `srezai-transcript`: старый раздел «Утверждение из видео → таймкод → verify» влит в
  «Пределы транскрипта»; проверка факта через `verify_claim` описана там же.
- Проза `srezai-report` и `srezai-research` сокращена, чтобы уложиться в
  `budget.skill_md_chars` (4950) без поднятия лимита: 4894 и 4912 символов.

## [0.7.8] — 2026-12-08

Блок **«Передача»** в каждом `SKILL.md`: что навык берёт, что даёт, чего не даёт,
для чего не он и куда идти дальше. Маршруты живут в `src/skills.json`, а не в 11
разошедшихся копиях, и рендерятся генератором.

### Added

- `src/skills.json`: у каждого навыка `handoff {takes, gives, not, next[]}` и
  `negative[]` (2–3 строки «не для …»). `next` — только существующие навыки и не
  сам себя; генератор падает на неизвестном, повторном или собственном адресате и
  на пустом `when`.
- `scripts/generate.mjs`: плейсхолдер `{{HANDOFF}}` — разрешён и guide-навыкам,
  но ровно один раз на шаблон (дубль — ошибка генерации). Рендерится списком
  «Берёт / Даёт / Не даёт / Не для / Дальше» со ссылками `../<навык>/SKILL.md` на
  существующие файлы (проверяет selftest); блок добавляет 280–330 символов.

### Changed

- Дублирующие разделы «Не для этого» в `srezai-search` и `srezai-transcript`
  удалены: те же маршруты теперь в блоке «Передача» (−556 и −330 символов), плюс
  снята дублирующая строка правила в `srezai-search`.
- `budget.skill_md_chars`: **4600 → 4950**. Причина: четыре навыка уже стояли на
  4570–4590 при лимите 4600, а блок «Передача» добавляет 280–330 символов в
  каждый `SKILL.md`; 4950 — согласованный потолок и запас на 12-й навык
  (`srezai-visibility`, отдельная задача) и будущие правки. Итоговый максимум —
  `srezai-research` 4893. Проза не резалась: сокращать содержательные разделы
  ради трёхсот символов маршрутизации — хуже, чем поднять лимит явно.
- `AGENTS.md`: `handoff`/`negative` в описании `src/skills.json`, `{{HANDOFF}}` в
  списке разрешённых плейсхолдеров guide-навыков, правило «маршруты не пиши
  руками».

## [0.7.7] — 2026-12-01

Новый навык **`srezai-report`** — прикладные отчёты «под задачу», а не про
инструмент: конкурентная матрица, карточка компании, обзор рынка, сравнение
поставщиков (Китай, Турция, ЕС — не только Китай).

### Added

- **`srezai-report`** (guide, без своих инструментов): когда брать и когда НЕ
  брать, роутер по четырём рецептам, обязательный формат отчёта (итог 2–3
  предложения, таблица, «Не проверено», «Источники» с inline-ссылками), правило
  «два независимых источника или `verify_claim`», бюджет ≤20 кредитов.
- Справки: `competitive-matrix.md`, `company-research.md`, `market-scan.md`,
  `suppliers-and-sourcing.md` — полные рецепты с шаблонами таблиц, ловушками и
  примерами (включая landed cost и Incoterms для поставщиков).

### Changed

- Порядок навыков: `srezai-report` — 5, `srezai-transcript` и далее сдвинуты на
  один (manifest и роутер идут по `order`).

## [0.7.6] — 2026-12-01

### Added

- **`web_search` — параметр `country` (auto, ru, by, kz, us, gb, de).** Задаёт
  язык по умолчанию (если `language` не выбран явно) и поднимает в начале выдачи
  домены страны; состав результатов не меняется. REST и MCP — одинаково.
  Ограничение: набор движков задан в SearXNG, поэтому стран без движков (CN)
  в профиле нет.

## [0.7.5] — 2026-12-01

### Changed

- Объединены два параллельных релиза 0.7.4: уточнённые цифры замера (схемы 22 474 симв.,
  каталог 7 503) и новая справка `srezai-read/references/context-pack.md`.

## [0.7.4] — 2026-12-01

### Changed

- BENCHMARK.md и README (RU/EN): цифры уточнены по замеру **на проде** после выкатки:
  схемы `tools/list` 54 167 → **22 474** симв. (−59%), каталог навыков 12 049 → **7 503** симв.
  (6 toolset-навыков), «MCP как есть» ≈8 300 токенов.

## [0.7.4] — 2026-12-01

### Added

- **`srezai-read/references/context-pack.md` — пакет контекста по бюджету токенов.**
  Формула «N ссылок × бюджет → `maxChars ≈ токены×4/N` (600–4000)», один батч
  `read_urls`, разбор `partial`/`hasMore`, экономика и ограничения. В `srezai-read` —
  короткий раздел со ссылкой на справку.

## [0.7.3] — 2026-12-01

### Changed

- **Сжатие описаний**: `tools/list` 54 167 → 21 601 символа (−60%). Убраны английские дубли
  в описаниях инструментов (осталась одна EN-строка-триггер), повторение параметров, длинные
  примеры; «Когда не» сохранены. Структура `inputSchema` (properties/required/enums) не изменилась —
  проверено программным сравнением.
- **По MCP теперь отдаются только 6 toolset-навыков** (12 049 → 7 252 симв. каталога):
  guide-навыки (интеграция, миграция, оценка, закупки) остаются в пакете, но не в каталоге
  сервера — каждая запись каталога стоит токенов. `vendor-skills.mjs` фильтрует по `kind`,
  переопределяется `VENDOR_KINDS`.
- BENCHMARK.md и README (RU/EN): новые цифры, «до/после».

## [0.7.2] — 2026-12-01

### Added

- **`BENCHMARK.md`** — замер стоимости канала (REST / CLI / MCP / навыки): сколько контекста
  агент держит постоянно, скорость, успешность, кредиты, «до/после». Вывод: MCP с 13
  инструментами стоит ≈17,3k токенов в каждом запросе, «CLI + один навык» — ≈1,3k, REST — ≈41.
- **`scripts/bench-channels.mjs`** — воспроизводимый замер без зависимостей: печатает те же
  таблицы и JSON, тратит 2 кредита (12 с `--full`).

### Changed

- README (RU/EN): раздел «Сколько контекста стоит канал» со ссылкой на замер.

## [0.7.1] — 2026-11-30

Оркестратор широких тем: для обзорного вопроса `deep` больше не единственный
путь — скилл объясняет, как собрать отчёт из 3–5 треков дешёвых вызовов.

### Added

- **`srezai-research/references/orchestrator.md`** — разбиение темы на 3–5
  непересекающихся треков, бюджет ≤20 кредитов, работа без субагентов,
  гейт верификации для цифр, формат отчёта с разделом «Не проверено»,
  поведение пока висит талон `deep`.
- В `srezai-research` — маршрут «широкая тема → оркестратор» в процедуре
  исследования; в заметках `deep_research` — «пока висит талон, делай другие
  треки, не опрашивай в цикле».

### Changed

- Версия 0.7.1; артефакты пересобраны генератором.

## [0.7.0] — 2026-11-30

Поисковые операторы в `web_search` и карта документов в `map`: правило проверяет
сервис, поэтому выдача либо соответствует оператору, либо сказано, что не
применилось.

### Added

- **`web_search` — операторы в запросе.** `site:`, `-site:`, `filetype:` (pdf,
  docx, xlsx, csv, pptx, txt, rtf, epub, odt, ods, odp), `intitle:`, `inurl:`,
  `"точная фраза"`, `OR`. Разбор и постфильтр на стороне сервиса: результат, не
  подходящий под правило, выбрасывается, даже если движок оператор
  проигнорировал. В ответе — `operators` (`applied`, `problems[]`) в REST и
  строка «Операторы поиска» в MCP; что не применилось, сказано явно. Лимиты:
  ≤8 операторов и ≤300 символов; цена прежняя — 1 кредит за вызов.
- **`map` — параметр `types`.** Массив расширений (pdf, docx, xlsx, csv, pptx,
  txt, rtf, epub, odt, ods, odp, zip) включает режим документов: `pages[]` —
  адреса файлов, `documents` — сводка `total`, `byExt`, `kinds` (в MCP — строка
  «Документы / Documents»). Сами файлы читаются через `read_url` (PDF, Word,
  Excel, сканы); `crawl` по документам не работает. Задача — прайсы, каталоги,
  гос-PDF на сайте. В `srezai-cli` 0.1.1 флага `--types` нет: параметр
  передаётся через MCP или REST.
- **`srezai-search`** — раздел «Операторы» с примерами, правилами и разбором
  `problems`; **`srezai-site`** — раздел «Документы на сайте». Описания обоих
  скиллов дополнены поиском документов (PDF), чтобы находились по таким запросам.

### Changed

- `src/tools.json`: `types` и `documents` у `map`, операторы в `query` и
  `operators` в выводе `web_search`; CLI-пример `search` показывает операторы.
- `docs/tools.md`, `llms.txt`, `README.md`, `manifest.json` и `SHA256SUMS.txt`
  пересобраны генератором.
- Версия 0.7.0.

## [0.6.4] — 2026-11-26

Универсальный вход: навыки больше не предполагают CLI. Любой агент — MCP-хост,
консоль или чистый HTTP — получает один порядок вызова и таблицу соответствия.

### Added

- **Блок «Как позвать: MCP → CLI → REST»** в каждом из 10 `SKILL.md`. Порядок:
  сначала инструменты srezai, если хост их дал (так работает Claude Code/VS Code
  после подключения `https://srezai.ru/api/mcp`, Skills over MCP); затем CLI
  `srezai …`, если есть shell и `srezai-cli`; затем REST
  `POST https://srezai.ru/api/v1/…` с `Authorization: Bearer srz_live_…`. Блок
  генерируется из `src/tools.json` через `{{HOW_TO_CALL}}`, а не копипастится в
  десять шаблонов.
- **`references/how-to-call.md`** в каждом скилле: тот же порядок каналов, установка
  CLI, контракт REST и таблица «CLI → MCP → REST». У инструментальных навыков —
  только свои инструменты, у `srezai-web` и руководств — все 13.
- `src/tools.json`: поле `rest` (метод + путь) у каждого инструмента и
  `call_examples`; таблица каналов в `docs/tools.md`; `served_over_mcp` в
  `manifest.json`; в `llms.txt` — что навыки отдаёт и сам MCP-сервер.
- README (RU/EN): три канала в порядке приоритета и Skills over MCP как способ
  поставки без установки.

### Changed

- **`allowed-tools` убран из frontmatter всех 10 шаблонов.** По спецификации Agent
  Skills поле необязательное и экспериментальное: это список инструментов,
  которые хост заранее одобряет, с host-specific синтаксисом (`Bash(srezai *)` —
  Claude Code). Навык, который может исполняться через MCP, CLI или REST, не может
  перечислить эти инструменты переносимо, поэтому разрешения остаются у хоста, а
  скилл описывает канал и не просит доступов. Решение и причина зафиксированы в
  `docs/writing-skills.md`.
- README больше не утверждает, что скиллы «зовут CLI и откатываются на MCP»:
  фолбэка нет, порядок MCP → CLI → REST описан явно в каждом навыке.
- Версия 0.6.4.

## [0.6.3] — 2026-11-23

### Changed

- Репозиторий переименован: `srezai-web-search-pro-skill` → **`srezai-web-search-pro-skills`**
  (набор растёт, множественное число честнее). GitHub редиректит старый путь, но все
  команды установки и манифесты обновлены на новое имя.
- Скилл `srezai-sourcing` переименован в **`srezai-china-sourcing`**: в листинге
  реестра видно домен, а не абстрактный «sourcing».
- Версия 0.6.3.

## [0.6.2] — 2026-11-23

### Added

- **`srezai-sourcing`** (guide) — закупки и поставщики в Китае: два прохода EN/ZH,
  `site:`-фильтры по 1688/zhihu/gov.cn, карточка поставщика по JSON-схеме (город,
  адрес, контакт, MOQ, цена, сертификаты), матрица доказательств и пометки
  достоверности, стоп-правила и формат отчёта. References: `channels.md`,
  `query-patterns.md`, `supplier-card.md`, `checklist.md`.
- Группа `Verticals` в `skills.sh.json`.

### Changed

- Бюджет описаний 3000 → 3300 символов (2631 занято) — десятый скилл.
- Версия 0.6.2.

## [0.6.1] — 2026-11-23

Внешняя находимость: SEO/GEO-слова в описаниях, русский блок для LLM, метаданные
реестров. Код и процедуры скиллов не менялись.

### Changed

- Описания девяти скиллов переписаны под поисковые и агентные интенты: добавлены
  `scrape page`/`scrape section`/`scrape SERP`, `news search`, `crawl website`,
  `sitemap`, `fact check`, `SDK`, `switch provider`, `bake-off`, русские триггеры
  «поищи в интернете», «новости за неделю», «обойди сайт», «почему 401»,
  «сколько потрачу», «бенчмарк», «переезд с Tavily». Бюджет описаний 2600 → 3000
  символов (2373 занято).
- `llms.txt`: добавлен русский раздел «For Russian-speaking readers (RU)» —
  возможности, покрытие рунета и что уходит в телеметрию (имя клиента и скилла,
  без текста запросов).
- Версия 0.6.1.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions are semantic.

## [0.6.0] — 2026-11-20

Операционные правила, три скилла-руководства, мультихарнесс-поставка и
воспроизводимый harness оценки. Разбор конкурентов, из которого это выросло:
`research/competitor-skills-analysis-2026-11-20.md`.

### Added

- **`srezai-build`** (guide) — встроить srezai в код: выбор канала, ключ, ошибки по
  `code`, идемпотентность, лимиты, примеры Node/Python/curl/MCP, чек-лист перед
  релизом. References: `integration.md`, `examples.md`, `checklist.md`.
- **`srezai-migrate`** (guide) — переезд с Tavily / Firecrawl / Exa / SerpAPI: таблица
  соответствия инструментов, потерянные функции, grep остатков, проверка после
  переезда. References: `mapping.md`, `checklist.md`.
- **`srezai-eval`** (guide, **user-invocable**) — методика воспроизводимой оценки:
  датасет, манифест, ≥3 прогона, судья, p50/p95, учёт фейлов и цена.
  References: `dataset-and-manifest.md`, `metrics-and-report.md`.
- **`scripts/eval/`** — запускаемый harness: `positions.json` (25 позиций, en/ru/zh),
  `run.mjs` (dry-run по умолчанию, `--live`, `--repeats`, `--max-credits`,
  артефакты прогона, p50/p95, стоимость), `grade.mjs` (лист судьи CSV → `grades.json`,
  пересборка отчёта), `test-dry-run.sh`, README с разделом «Ограничения метода».
- **Операционные разделы в существующих скиллах**:
  - `srezai-research`: verify-first (проверка **до** текста), «Когда остановиться»,
    контракт цитат, новый `references/research-workflow.md` — пять шагов, Failure
    Recovery по кодам, шаблон вывода.
  - `srezai-web`: «Бюджет до вызова, а не после» (`get_usage`, потолок на задачу),
    «Ошибки: деградировать, а не падать», `references/security.md` — канонический
    файл про untrusted-контент, на который ссылаются все скиллы.
  - `srezai-read`: дисциплина больших результатов — окна по `offset`, проверка
    `truncated`/`skipped[]` перед выводом о полноте.
  - `srezai-site`: критерий «Done when» и «обход не гарантирован».
  - `srezai-search`, `srezai-transcript`: «Когда остановиться» / «Не для этого» и
    связка «утверждение из видео → таймкод → verify».
- **Мультихарнесс-поставка** (генерируется): `.codex-plugin/plugin.json`,
  `.cursor-plugin/plugin.json`, `gemini-extension.json`. Плюс `manifest.json` с
  SHA-256 каждого скилла и `AGENTS.md` / `CLAUDE.md` — инструкции для агентов,
  работающих с этим репозиторием.
- `rules/srezai-awareness.mdc` — always-on правило для Cursor: напоминает агенту
  про srezai, даже если задачу не назвали (как `tavily-awareness.mdc` у Tavily).
- `.mcp.json` — hosted MCP-сервер `https://srezai.ru/api/mcp` для плагинов и
  хостов, которые читают этот файл.
- `skills.sh.json` — группы Core / Tasks / Guides для каталога skills.sh.

### Changed

- Генератор поддерживает `kind: "guide"`: скилл без собственных инструментов
  (шаблон не может использовать `TOOLS_SUMMARY`/`TOOL_DETAILS`/`CLI_EXAMPLE`).
- `user_invocable: true` в `src/skills.json` добавляет в frontmatter
  `disable-model-invocation: true` — такой скилл вызывает человек, а не модель
  (использовано для `srezai-eval`, чтобы методика не грузилась в контекст каждый ход).
- Бюджеты: `skill_md_chars` 3830 → 4600 (нужны операционные разделы),
  `descriptions_chars` 1860 → 2600 (три новых скилла), новый гейт
  `extra_reference_chars` 8200 — ручные справочники тоже ограничены.
- `skills.sh.json` и описания: добавлены триггеры «сколько потрачу кредитов»,
  «проверь до текста», «страница не влезла», «цитата из видео».
- CI: проверка группировки `skills.sh.json`, JSON всех манифестов и соответствия
  `manifest.json` файлам `skills/`, прогон `scripts/eval/test-dry-run.sh`.
  `selftest.sh` теперь проверяет все относительные ссылки (включая кросс-скилловые)
  и сами манифесты.

## [0.5.0] — 2026-10-24

### Breaking

- Один скилл `srezai-web` заменён **шестью узкими скиллами** в `skills/`:
  `srezai-web` (вход: каналы, ключ, оплата, экономика, ошибки), `srezai-search`,
  `srezai-read`, `srezai-site`, `srezai-research`, `srezai-transcript`.
  Корневого `SKILL.md` больше нет — поставь набор заново:
  `npx skills add srezai-team/srezai-web-search-pro-skill`.
- Дефолтный путь — **CLI `srezai`** (пакет `srezai-cli`, ноль зависимостей);
  MCP и REST остаются как fallback для хостов без консоли. Это уменьшает
  контекст: описания набора ≈440 токенов (o200k), типовая задача — один скилл
  плюс один справочник.

### Added

- `src/skills.json` — описания, привязка инструментов и бюджеты токенов.
- `scripts/generate.mjs` собирает `skills/*/SKILL.md`, `references/*.md`,
  `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `docs/tools.md`,
  `llms.txt`, `VERSION`, `SHA256SUMS.txt` из `src/tools.json` + `src/skills.json`.
- Поля `cli`, `output`, `notes`, `skill` в `src/tools.json` — единый источник для
  справки CLI, скиллов и справочников.
- Проверка бюджетов в генераторе: описания ≤1 860 символов суммарно,
  SKILL.md ≤3 830 символов, справочник ≤4 800 символов.
- `scripts/selftest.sh` проверяет frontmatter всех скиллов, битые ссылки и плейсхолдеры.
- `scripts/install.sh` ставит весь набор в `$DSH_HOME/skills` и убирает старый
  одиночный `srezai-web.md`.

### Changed

- README (en/ru) переписан под набор скиллов и CLI, с числами по контексту.
- `check-drift.mjs` без изменений: сверяет каталог с живым MCP-сервером.

## [0.4.2] — 2026-10-23

### Changed

- `yt_srt` отдаёт длинные ролики целиком: `maxChars` поднят до 200 000 символов,
  а окна сервиса склеиваются внутри одного вызова (раньше клиент получал первые
  50 000 и должен был сам догадываться о продолжении). Если текста больше,
  в ответе есть сводка «Не влезло в лимит» и `from` по каждому ролику.
- MCP-сервер понимает настройки соединения заголовками `X-Srezai-*`
  (`X-Srezai-Max-Chars`, `X-Srezai-Timestamps`, `X-Srezai-Speakers`,
  `X-Srezai-Credits: off`, `X-Srezai-Format: json`, `X-Srezai-Options` одним
  JSON), чтобы не повторять параметры в каждом вызове; аргумент вызова их
  перекрывает.

## [0.4.1] — 2026-10-23

### Added

- `yt_srt` умеет разметку по говорящим (`speakers: true`): реплики «Спикер 1/2»
  с таймкодами вместо сплошного текста — для интервью, подкастов и круглых
  столов. Это разметка по смыслу реплик, а не диаризация по голосу: имена не
  определяются, на перебиваниях возможны ошибки. Цена — 15 кредитов за ролик
  вместо одного, нужен API-ключ.

## [0.4.0] — 2026-10-22

### Added

- **Step 0.5 — the path from trial to payment** in `SKILL.md`: no key → 25-call trial →
  `[trial_limit_reached]` → key from the chat (`quick-register`) → 20 starter credits →
  `loginUrl` for a top-up page that needs no login or password (24 hours) → 100 ₽
  welcome bonus after Telegram confirmation.
- Honest limits in the same section: `deep_research` is disabled in the trial and on
  starter credits (`[requires_key]`), and existing emails never get a chat key
  (`[account_exists]`, account-takeover protection). New rows for both codes in the
  error table and two new anti-patterns ("registration is broken", retrying research).
- README: skills CLI install (`npx skills add …`) as the first, simplest install path.

### Changed

- Registration flow on the server: a key is issued only to a **new** account; starter
  credits are 20 (2 ₽), one per account.

## [0.3.0] — 2026-10-20

### Added

- `yt_srt` в `src/tools.json`: текст ролика YouTube (ручные или авто-субтитры) прямо
  в контекст агента — 1 кредит за ролик, до 5 роликов за вызов, окно по `from`/`to`,
  таймкоды, продолжение без повторной оплаты. Видео и звук не скачиваются.
- Сценарий «найти ролик через `web_search` (`includeDomains: youtube.com`), затем
  забрать текст через `yt_srt`» — в карту задач.
- Артефакты перегенерированы из источника: `SKILL.md`, `docs/tools.md`, `llms.txt`,
  `VERSION`, `SHA256SUMS.txt`.

## [0.2.0] — 2026-10-07

First public release. The skill is usable by any agent that supports a skills directory
or an MCP server.

### Added

- `SKILL.md` — the procedure: channel detection (MCP → REST/stdio bridge → stop), a
  task-to-tool map, the cost ladder, recovery after errors, mandatory procedures
  (`deep_research` ticket polling, site walks, verification) and a list of anti-patterns.
- Russian-web section: `includeDomains` instead of the unsupported `site:`/`OR`, PDF
  handlers without a `.pdf` extension, slow government sites, freshness windows.
- `src/tools.json` — single source of truth for the 12 tools, their limits and prices.
- `scripts/generate.mjs` — generates the tool block in `SKILL.md`, `docs/tools.md`,
  `llms.txt`, `VERSION` and `SHA256SUMS.txt`; `--check` mode for CI.
- `scripts/check-drift.mjs` — compares the published tool list with the live MCP server
  (`tools/list`) and fails on any difference. Nightly in CI.
- `scripts/selftest.sh` — secrets, line endings, strict-YAML frontmatter, checksums and
  broken relative links.
- `scripts/install.sh` — runs the checks and installs the skill into `$DSH_HOME/skills`.
- `README.md` / `README.ru.md` — landing pages for the repository: a generated tool table,
  install paths (HTTP MCP, stdio bridge, skill file), cost model, FAQ and an honest section on
  when a different tool is the better choice.
- English purposes and prices in the source of truth, so the landing page and `llms.txt` are
  fully English while `SKILL.md` keeps its Russian tool table.
- `assets/social-preview.png` — repository social card, regenerated by `scripts/social-preview.py`
  (the script verifies its own layout geometry, since the card cannot be reviewed by eye in CI).
- CI for GitHub Actions and GitVerse Actions.

### Notes

- The public skill does **not** register accounts on a user's behalf: the agent asks the
  human for a key or for the console link.
- `SKILL.md` states explicitly that a human's instruction outranks the skill, and that a
  failed call is reported with real quota numbers rather than silently replaced by
  another provider.

## [0.1.0] — 2026-10-07

- Internal draft: procedure file for one agent installation. Superseded by 0.2.0.
