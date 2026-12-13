# Архитектура

Сервис работает как серверный Worker на Sites, не как статический GitHub Pages.

| Файл | Назначение |
|---|---|
| src/frontend/index.html | Разметка; маркеры вставки CSS/JS при сборке |
| src/frontend/styles.css | Оформление и адаптивность |
| src/frontend/app.js | Форма, запрос API, вывод афиши |
| src/backend/extract.js | Чистый парсер HTML Яндекс Афиши, экспорт extract |
| src/backend/worker.js | HTTP-маршруты, валидация URL, загрузка HTML, ответы |
| scripts/build.mjs | Собирает единый ESM Worker из исходников |
| scripts/build.sh | Стабильная точка входа сборки |
| scripts/validate-artifact.mjs | Проверка формата артефакта |
| tests/worker.test.mjs | Автономные тесты парсера, API и синтаксиса клиента |
| .openai/hosting.json | Конфигурация существующего хостинга |

Поток: браузер → GET /api/event?url=... → Worker → Яндекс Афиша → extract(html) → JSON {imageUrl,title,venue,eventUrl}.
GET / отдаёт HTML. Сборка формирует dist/server/index.js и dist/.openai/hosting.json; dist не коммитится. worker.js — фрагмент, использующий page и extract, которые добавляет сборщик. Сборка без внешних npm-зависимостей: npm test.
Будущие модули templates/export создаются по мере реализации, не заранее.
