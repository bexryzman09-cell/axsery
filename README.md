# AXSERY — интернет-магазин одежды

## Запуск (2 терминала)
1. `npm install` → `npm run dev` — сайт на http://localhost:5173
2. `cd server` → скопируй `.env.example` в `.env` → `npm install` → `npm run dev` — API на http://localhost:5000

Фото положи в `public/` (one.jpg … nine.jpg, Six.jpg, five-dark.jpg, five-ligth.jpg, tine-dark.jpg, tine-light.jpg).

## Аккаунты по умолчанию
- Админ: `admin` / `admin123`
- Операторы поддержки: `support1`, `support2`, `support3` / `support123`
(меняются в server/.env до первого запуска; роли можно выдавать в Админка → Пользователи)

## Почта (коды подтверждения и сброса пароля)
Пока SMTP не настроен, код печатается в консоли сервера и показывается на сайте.
Gmail: включи двухфакторную защиту → «Пароли приложений» → вставь в SMTP_USER / SMTP_PASS.

## Вход через Google
console.cloud.google.com → APIs & Services → Credentials → OAuth Client ID (Web application),
Authorized JavaScript origins: http://localhost:5173 и твой домен → ID в GOOGLE_CLIENT_ID.

## Telegram операторам
Бот у @BotFather → TG_BOT_TOKEN, chat id операторов → SUPPORT1_TG…SUPPORT3_TG.

## Деплой
Данные хранятся в `server/data.json`, поэтому нужен хостинг с диском: Render / Railway / VPS (Vercel не подойдёт).
Команда: `npm install && npm start` — собирает фронт и отдаёт его из Express на одном домене.

## Вход через Mail.ru
https://o2.mail.ru/app/ → «Создать приложение», Redirect URI: `http://localhost:5173/api/auth/oauth/mailru/callback` (на хостинге — свой домен).
ID и секрет → MAILRU_CLIENT_ID / MAILRU_CLIENT_SECRET в server/.env.

## Цвета товаров
Положи второе фото рядом с первым (например `one.jpg` + `one-light.jpg`) — цвет появится сам.
Нет файла — цвет не показывается. Товары и цвета можно менять в Админка → Товары.

## Где менять
- **Цены** (в сумах): Админка → Товары → ✏ → «Цена, сум». Начальные цены — `src/db/products.js` (поле price), но после первого запуска они хранятся в server/data.json.
- **Ссылки Telegram и Instagram**: Админка → Настройки.
- **Выкладка на Vercel**: см. DEPLOY.md
