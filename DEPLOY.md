# Как выложить AXSERY на Vercel

Сайт состоит из двух частей: **фронт** (Vercel) и **сервер** (Render / Railway). Vercel не умеет хранить data.json,
поэтому сервер с вашей базой живёт отдельно, а Vercel просто пересылает ему запросы /api.

## 1. GitHub
Создай репозиторий и загрузи туда всю папку проекта (папки node_modules, server/.env и server/data.json уже в .gitignore).

## 2. Сервер на Render (render.com)
1. New → Web Service → выбери репозиторий.
2. Root Directory: `server`; Build: `npm install`; Start: `npm start`.
3. Disks → Add Disk (Mount path `/data`) — без диска заказы и пользователи сотрутся при перезапуске.
4. Environment: добавь всё из server/.env (SMTP_*, GOOGLE_CLIENT_ID, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD...),
   плюс `DATA_DIR=/data` и `APP_URL=https://ВАШ-САЙТ.vercel.app`.
5. Скопируй адрес сервера, например `https://axsery-api.onrender.com`.

## 3. Фронт на Vercel (vercel.com)
1. Откройте файл `vercel.json` и замените `https://ВАШ-СЕРВЕР.onrender.com` на адрес сервера из шага 2. Закоммить.
2. Add New → Project → выбери репозиторий. Framework: Vite (определится сам). Build: `npm run build`, Output: `dist`.
3. Deploy. Сайт откроется на `https://ваш-проект.vercel.app`.

## 4. После деплоя
- Google: в Google Cloud → Credentials → Authorized JavaScript origins добавь адрес Vercel.
- Mail.ru: Redirect URI = `https://ВАШ-САЙТ.vercel.app/api/auth/oauth/mailru/callback`.
- Админка → Настройки: впиши ссылки на Telegram-канал и Instagram.
