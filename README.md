# TicketLab — Лаборатория билетов

Прототип сервиса подарочных билетов: получение оригинальной афиши по ссылке Яндекс Афиши.

[Рабочий прототип Sites](https://ticket-lab-afisha.slopedgazelle4.chatgpt.site) (ранее доступен владельцу через ChatGPT).

## Разработка
- [Правила работы с репозиторием](AGENTS.md)
- [Архитектура и карта файлов](docs/architecture.md)
- [Требования](docs/requirements.md)
- [Текущее состояние](docs/status.md)

Node.js 22, без внешних npm-зависимостей.
```bash
npm test
```
Сборка сохраняет формат Sites: dist/server/index.js и dist/.openai/hosting.json. GitHub Pages не выполняет серверный Worker.
