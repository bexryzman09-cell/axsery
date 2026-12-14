import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import svgCaptcha from 'svg-captcha'
import { OAuth2Client } from 'google-auth-library'
import { initialProducts } from './seed.js'

const dir = path.dirname(fileURLToPath(import.meta.url))
const FILE = path.join(process.env.DATA_DIR || dir, 'data.json')
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'
const E = process.env
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

// ---------- база в data.json ----------
let db = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}
db = {
  products: initialProducts, users: [], orders: [], reviews: {}, tickets: [], notifications: [],
  coupons: [{ code: 'AXSERY15', pct: 15, limit: 0, uses: 0, expires: '', active: true }],
  settings: {},
  ...db,
}
const SEED = 4
if (db.seedVersion !== SEED) { db.products = initialProducts; db.settings = { firstOrderPct: 10, deliveryDays: '8–13', tgChannel: 'https://t.me/', instagram: 'https://instagram.com/', tgContact: 'https://t.me/safge1xz4' }; db.seedVersion = SEED } // ссылки лучше менять в Админка → Настройки
// миграция: раньше цены были в долларах -> переводим в сумы один раз (курс 12 700, округление до 10 000)
if (db.currency !== 'uzs') {
  const conv = (v) => (v && v < 100000 ? Math.round((v * 12700) / 10000) * 10000 : v)
  db.products.forEach((p) => { p.price = conv(p.price); if (p.old) p.old = conv(p.old) })
  db.orders.forEach((o) => { o.total = conv(o.total); o.subtotal = conv(o.subtotal); o.discount = conv(o.discount); o.ship = 0; o.items.forEach((i) => (i.price = conv(i.price))) })
  db.currency = 'uzs'
}
const save = () => { try { fs.writeFileSync(FILE, JSON.stringify(db, null, 2)) } catch (e) { console.error('Не удалось сохранить data.json (диск только для чтения?):', e.message) } }
const staff = [[E.ADMIN_EMAIL || 'admin@axsery.uz', E.ADMIN_PASSWORD || 'admin123', 'admin', 'Admin', ''],
...[1, 2, 3].map((i) => [`support${i}@axsery.uz`, E.SUPPORT_PASSWORD || 'support123', 'support', `Оператор ${i}`, E[`SUPPORT${i}_TG`] || ''])]
const adm = db.users.find((u) => u.login === 'admin' && u.role === 'admin')
if (adm && E.ADMIN_EMAIL) adm.email = E.ADMIN_EMAIL.toLowerCase()
for (const [email, pass, role, name, tg] of staff)
  if (!db.users.some((u) => u.email === email))
    db.users.push({ id: uid(), login: email.split('@')[0], name, email, phone: '', pass: bcrypt.hashSync(pass, 10), role, tg, verified: true, date: new Date().toISOString(), club: false, discount: 0, blocked: false })
save()

// ---------- помощники ----------
const pub = ({ pass, ...u }) => u
const token = (u) => jwt.sign({ id: u.id }, SECRET, { expiresIn: '30d' })
const mailer = E.SMTP_HOST && E.SMTP_USER ? nodemailer.createTransport({ host: E.SMTP_HOST, port: +E.SMTP_PORT || 465, secure: (+E.SMTP_PORT || 465) === 465, auth: { user: E.SMTP_USER, pass: E.SMTP_PASS } }) : null
const codes = {}, captchas = {}
async function sendCode(email, purpose) {
  const code = String(Math.floor(100000 + Math.random() * 900000))
  codes[email] = { code, purpose, exp: Date.now() + 10 * 60e3 }
  const title = purpose === 'reset' ? 'Восстановление пароля' : 'Подтверждение почты'
  if (!mailer) { console.log(`[DEV] ${title} ${email}: ${code}`); return code }
  await mailer.sendMail({
    from: E.SMTP_FROM || E.SMTP_USER, to: email, subject: `AXSERY — ${title}`,
    html: `<div style="font-family:Arial;padding:24px;background:#000;color:#fff"><h1 style="font-family:Georgia">AXSERY</h1><p>${title}. Ваш код:</p><p style="font-size:32px;letter-spacing:8px"><b>${code}</b></p><p style="color:#888">Код действует 10 минут.</p></div>`
  })
  return null
}
const checkCode = (email, code, purpose) => { const c = codes[email]; const ok = c && c.purpose === purpose && c.code === String(code).trim() && c.exp > Date.now(); if (ok) delete codes[email]; return ok }
const tg = (chat, text) => E.TG_BOT_TOKEN && chat && fetch(`https://api.telegram.org/bot${E.TG_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text }) }).catch(() => { })
// ---------- Telegram: заказ в бота (товары с фото, цены, промокод, ник, телефон) ----------
const tgApi = (method, body) => fetch(`https://api.telegram.org/bot${E.TG_BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
const tgForm = (method, form) => fetch(`https://api.telegram.org/bot${E.TG_BOT_TOKEN}/${method}`, { method: 'POST', body: form }).then((r) => r.json())
const orderChats = () => (E.TG_ORDER_CHAT ? E.TG_ORDER_CHAT.split(',').map((x) => x.trim()).filter(Boolean) : [...new Set(db.users.filter((u) => u.role !== 'user' && u.tg).map((u) => u.tg))])
const absUrl = (p) => (/^https?:/.test(p) ? p : `${(E.APP_URL || 'http://localhost:5173').replace(/\/$/, '')}${p}`)
const sum = (n) => `${Number(n).toLocaleString('ru-RU')} сум`
const TG_RE = /^[a-z0-9_]{5,32}$/i
const cleanTg = (v) => String(v || '').trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '').replace(/\/$/, '')
// телефон Узбекистана: только +998 и 9 цифр (всего 12 цифр)
const normPhone = (v) => { const d = String(v || '').replace(/\D/g, ''); return /^998\d{9}$/.test(d) ? '+' + d : null }

// проверка ника через Telegram: публичная страница t.me/<ник> с именем есть только у существующих аккаунтов
async function tgLookup(name) {
  try {
    const r = await fetch(`https://t.me/${name}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(7000) })
    if (!r.ok) return { error: true }
    const html = await r.text()
    if (!/tgme_page_title/.test(html)) return { found: false }
    const m = html.match(/class="tgme_page_title"[^>]*>\s*<span[^>]*>([\s\S]*?)<\/span>/)
    const nm = (m?.[1] || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").trim()
    return { found: true, name: nm || '@' + name }
  } catch (e) { console.log('t.me check:', e.message); return { error: true } }
}
// проверка ПЕРЕД отправкой: аккаунт на сайте есть, ник существует в Telegram -> разрешаем
async function checkAccount(u, tgName) {
  const fresh = u && db.users.find((x) => x.id === u.id)
  if (!fresh) return 'Аккаунт не найден — войдите заново'
  if (fresh.blocked) return 'Аккаунт заблокирован'
  if (!fresh.verified) return 'Подтвердите почту, чтобы оформить заказ'
  if (!TG_RE.test(tgName)) return 'Неверный Telegram-ник (5–32 символа: латиница, цифры, _)'
  if ((await tgLookup(tgName)).found === false) return `Telegram @${tgName} не найден — проверьте ник`
  return null
}
// фото: берём файл с диска (public / dist) и загружаем в Telegram — на localhost он по ссылке не зайдёт
const photoFile = (img) => {
  for (const base of ['public', 'dist']) {
    const root = path.join(dir, '..', base), p = path.join(root, String(img || '').replace(/^[/\\]+/, ''))
    if (p.startsWith(root) && fs.existsSync(p) && fs.statSync(p).isFile()) return p
  }
  return null
}
async function sendOrderToTg(o) {
  if (!E.TG_BOT_TOKEN) return false
  const itemLine = (i) => `${i.name}${i.color ? `, ${i.color}` : ''}${i.size && i.size !== 'ONE SIZE' ? `, ${i.size}` : ''} × ${i.qty} — ${sum(i.price * i.qty)}`
  const text = [`🛍 Новый заказ #${o.id}`, '', ...o.items.map((i) => `• ${itemLine(i)}`), '',
  `🎟 Промокод: ${o.coupon || 'не использован'}`,
  o.discount ? `💸 Скидка по промокоду: −${sum(o.discount)}` : null,
  `💰 Итого: ${sum(o.total)} (без карго)`, '',
  `👤 ${o.customer.name}`, `📞 ${o.customer.phone}`, `✈️ Telegram: @${o.customer.tg}`, `📧 ${o.email}`].filter((x) => x !== null).join('\n')
  const list = o.items.slice(0, 10).map((i) => ({ file: photoFile(i.img), url: absUrl(i.img), cap: itemLine(i).slice(0, 1000) }))
    .filter((p) => p.file || !/localhost|127\.0\.0\.1/.test(p.url))
  let sent = false
  for (const chat of orderChats()) {
    if (list.length) try {
      const f = new FormData(); f.append('chat_id', String(chat))
      const put = (key, p) => { if (p.file) { f.append(key, new Blob([fs.readFileSync(p.file)]), path.basename(p.file)); return `attach://${key}` } return p.url }
      let r
      if (list.length === 1) { const p = list[0]; if (p.file) f.append('photo', new Blob([fs.readFileSync(p.file)]), path.basename(p.file)); else f.append('photo', p.url); f.append('caption', p.cap); r = await tgForm('sendPhoto', f) }
      else { f.append('media', JSON.stringify(list.map((p, n) => ({ type: 'photo', media: put(`f${n}`, p), caption: p.cap })))); r = await tgForm('sendMediaGroup', f) }
      if (!r.ok) console.log('tg фото:', r.description)
    } catch (e) { console.log('tg фото:', e.message) }
    try { const r = await tgApi('sendMessage', { chat_id: chat, text }); if (r.ok) sent = true; else console.log('tg:', r.description) } catch (e) { console.log('tg:', e.message) }
  }
  return sent
}
const notify = (userId, text, link = '/account') => db.notifications.unshift({ id: uid(), userId, text, link, read: false, date: new Date().toISOString() })
const strongPass = (p) => typeof p === 'string' && p.length >= 6 && /\d/.test(p) && /[a-zа-я]/i.test(p)

const app = express()
app.use(cors())
app.use(express.json({ limit: '15mb' }))
const bad = (res, error, s = 400) => res.status(s).json({ error })
const auth = (opt = false) => (req, res, next) => {
  try { const { id } = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET); req.user = db.users.find((u) => u.id === id) } catch { }
  if (req.user?.blocked) return bad(res, 'Аккаунт заблокирован', 403)
  if (!req.user && !opt) return bad(res, 'Войдите в аккаунт', 401)
  next()
}
const role = (...r) => [auth(), (req, res, next) => (r.includes(req.user.role) ? next() : bad(res, 'Нет доступа', 403))]

// ---------- публичное ----------
app.get('/api/bootstrap', (req, res) => res.json({ products: db.products, settings: db.settings, reviews: db.reviews, googleClientId: E.GOOGLE_CLIENT_ID || '', providers: { mailru: !!E.MAILRU_CLIENT_ID } }))
app.get('/api/captcha', (req, res) => { const c = svgCaptcha.create({ size: 5, noise: 3, ignoreChars: '0oO1lI', color: true }); const id = uid(); captchas[id] = c.text.toLowerCase(); res.json({ id, svg: c.data }) })

// ---------- авторизация ----------
app.post('/api/auth/register', async (req, res) => {
  const { login = '', email = '', phone = '', password, password2, captchaId, captcha = '' } = req.body
  const ok = captchas[captchaId] && captchas[captchaId] === captcha.trim().toLowerCase(); delete captchas[captchaId]
  if (!ok) return bad(res, 'Неверная капча')
  if (!/^[a-z0-9_.]{3,20}$/i.test(login)) return bad(res, 'Логин: 3–20 символов, латиница, цифры, _ или .')
  if (!/^\S+@\S+\.\S+$/.test(email)) return bad(res, 'Неверный формат почты')
  if (!/^\+?\d[\d\s-]{8,15}$/.test(phone)) return bad(res, 'Неверный номер телефона')
  if (!strongPass(password)) return bad(res, 'Пароль: минимум 6 символов, буквы и цифры')
  if (password !== password2) return bad(res, 'Пароли не совпадают')
  const ex = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() || u.login.toLowerCase() === login.toLowerCase())
  if (ex?.verified) return bad(res, ex.login.toLowerCase() === login.toLowerCase() ? 'Этот логин занят' : 'Эта почта уже зарегистрирована')
  if (ex) db.users = db.users.filter((u) => u !== ex)
  db.users.push({ id: uid(), login, name: login, email: email.toLowerCase(), phone, pass: bcrypt.hashSync(password, 10), role: 'user', verified: false, date: new Date().toISOString(), club: false, discount: 0, blocked: false })
  save()
  try { const devCode = await sendCode(email.toLowerCase(), 'verify'); res.json({ ok: true, email: email.toLowerCase(), devCode }) } catch (e) { bad(res, 'Не удалось отправить письмо: ' + e.message, 500) }
})
app.post('/api/auth/verify', (req, res) => {
  const u = db.users.find((x) => x.email === req.body.email)
  if (!u || !checkCode(u.email, req.body.code, 'verify')) return bad(res, 'Неверный или просроченный код')
  u.verified = true; notify(u.id, 'Добро пожаловать в AXSERY! ', '/shop'); save()
  res.json({ token: token(u), user: pub(u) })
})
app.post('/api/auth/resend', async (req, res) => {
  const u = db.users.find((x) => x.email === req.body.email)
  if (!u) return bad(res, 'Пользователь не найден')
  res.json({ ok: true, devCode: await sendCode(u.email, req.body.purpose === 'reset' ? 'reset' : 'verify') })
})
app.post('/api/auth/login', async (req, res) => {
  const l = String(req.body.login || '').toLowerCase().trim()
  const u = db.users.find((x) => x.email === l || x.login.toLowerCase() === l)
  if (!u || !bcrypt.compareSync(req.body.password || '', u.pass)) return bad(res, 'Неверный логин или пароль', 401)
  if (u.blocked) return bad(res, 'Аккаунт заблокирован. Напишите в поддержку.', 403)
  if (!u.verified) return res.status(403).json({ error: 'Подтвердите почту — мы отправили новый код', needVerify: true, email: u.email, devCode: await sendCode(u.email, 'verify') })
  res.json({ token: token(u), user: pub(u) })
})
app.post('/api/auth/google', async (req, res) => {
  if (!E.GOOGLE_CLIENT_ID) return bad(res, 'Вход через Google не настроен')
  try {
    const t = await new OAuth2Client(E.GOOGLE_CLIENT_ID).verifyIdToken({ idToken: req.body.credential, audience: E.GOOGLE_CLIENT_ID })
    const p = t.getPayload(); const email = p.email.toLowerCase()
    let u = db.users.find((x) => x.email === email)
    if (!u) { u = { id: uid(), login: email.split('@')[0].replace(/[^a-z0-9_.]/gi, '') + Math.floor(Math.random() * 99), name: p.name || email, email, phone: '', pass: bcrypt.hashSync(uid(), 10), role: 'user', verified: true, google: true, avatar: p.picture, date: new Date().toISOString(), club: false, discount: 0, blocked: false }; db.users.push(u); notify(u.id, 'Добро пожаловать в AXSERY!', '/shop'); save() }
    if (u.blocked) return bad(res, 'Аккаунт заблокирован', 403)
    res.json({ token: token(u), user: pub(u) })
  } catch { bad(res, 'Не удалось войти через Google', 401) }
})
// ---------- OAuth: Mail.ru (редирект-схема) ----------
const APP = (E.APP_URL || 'http://localhost:5173').replace(/\/$/, '')
const states = {}
const social = (email, name, avatar, extra = {}) => {
  email = email.toLowerCase()
  let u = db.users.find((x) => x.email === email)
  if (!u) { u = { id: uid(), login: email.split('@')[0].replace(/[^a-z0-9_.]/gi, '') + Math.floor(Math.random() * 99), name: name || email.split('@')[0], email, phone: '', pass: bcrypt.hashSync(uid(), 10), role: 'user', verified: true, avatar, ...extra, date: new Date().toISOString(), club: false, discount: 0, blocked: false }; db.users.push(u); notify(u.id, 'Добро пожаловать в AXSERY!', '/shop'); save() }
  return u
}
const done = (res, u) => res.redirect(u.blocked ? `${APP}/login?error=blocked` : `${APP}/login?token=${token(u)}`)
const redirectUri = (p) => `${APP}/api/auth/oauth/${p}/callback`
app.get('/api/auth/oauth/:p', (req, res) => {
  const p = req.params.p, s = uid(); states[s] = Date.now()
  if (p === 'mailru' && E.MAILRU_CLIENT_ID) return res.redirect(`https://oauth.mail.ru/login?client_id=${E.MAILRU_CLIENT_ID}&response_type=code&scope=userinfo&redirect_uri=${encodeURIComponent(redirectUri(p))}&state=${s}`)
  res.redirect(`${APP}/login?error=provider`)
})
app.get('/api/auth/oauth/mailru/callback', async (req, res) => {
  try {
    if (!states[req.query.state]) throw new Error('state'); delete states[req.query.state]
    const tr = await fetch('https://oauth.mail.ru/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + Buffer.from(`${E.MAILRU_CLIENT_ID}:${E.MAILRU_CLIENT_SECRET}`).toString('base64') }, body: new URLSearchParams({ grant_type: 'authorization_code', code: req.query.code, redirect_uri: redirectUri('mailru') }) }).then((r) => r.json())
    const info = await fetch(`https://oauth.mail.ru/userinfo?access_token=${tr.access_token}`).then((r) => r.json())
    if (!info.email) throw new Error('no email')
    done(res, social(info.email, info.name, info.image, { mailru: true }))
  } catch (e) { console.log('mail.ru oauth:', e.message); res.redirect(`${APP}/login?error=provider`) }
})
app.post('/api/auth/forgot', async (req, res) => {
  const u = db.users.find((x) => x.email === String(req.body.email || '').toLowerCase().trim())
  if (!u) return bad(res, 'Аккаунт с такой почтой не найден')
  res.json({ ok: true, email: u.email, devCode: await sendCode(u.email, 'reset') })
})
app.post('/api/auth/reset', (req, res) => {
  const { email, code, password, password2 } = req.body
  const u = db.users.find((x) => x.email === email)
  if (!strongPass(password)) return bad(res, 'Пароль: минимум 6 символов, буквы и цифры')
  if (password !== password2) return bad(res, 'Пароли не совпадают')
  if (!u || !checkCode(email, code, 'reset')) return bad(res, 'Неверный или просроченный код')
  u.pass = bcrypt.hashSync(password, 10); u.verified = true; save()
  res.json({ token: token(u), user: pub(u) })
})

// ---------- профиль ----------
app.get('/api/me', auth(), (req, res) => res.json(pub(req.user)))
app.patch('/api/me', auth(), (req, res) => {
  const u = req.user, { name, phone, club, avatar, oldPassword, newPassword } = req.body
  if (newPassword) {
    if (!bcrypt.compareSync(oldPassword || '', u.pass)) return bad(res, 'Текущий пароль неверный')
    if (!strongPass(newPassword)) return bad(res, 'Пароль: минимум 6 символов, буквы и цифры')
    u.pass = bcrypt.hashSync(newPassword, 10)
  }
  if (name) u.name = String(name).slice(0, 40)
  if (phone !== undefined) u.phone = phone
  if (avatar !== undefined) u.avatar = avatar
  if (club === true && !u.club) { u.club = true; notify(u.id, 'Вы вступили в AXSERY Club — скидка 10% на все заказы') }
  save(); res.json(pub(u))
})
app.get('/api/me/orders', auth(), (req, res) => res.json(db.orders.filter((o) => o.userId === req.user.id)))
app.get('/api/me/notifications', auth(), (req, res) => res.json(db.notifications.filter((n) => n.userId === req.user.id).slice(0, 50)))
app.post('/api/me/notifications/read', auth(), (req, res) => { db.notifications.forEach((n) => n.userId === req.user.id && (n.read = true)); save(); res.json({ ok: true }) })

// ---------- заказы и скидки ----------
function discounts(u, code) {
  const parts = []
  const c = code && db.coupons.find((x) => x.code.toUpperCase() === String(code).trim().toUpperCase())
  let error = null
  if (code && (!c || !c.active)) error = 'Такого промокода нет или он отключён'
  else if (c?.expires && new Date(c.expires) < new Date()) error = 'Срок действия промокода истёк'
  else if (c?.limit && c.uses >= c.limit) error = 'Лимит использований промокода исчерпан'
  else if (c) parts.push(['Промокод ' + c.code, c.pct])
  return { parts, pct: Math.min(70, parts.reduce((s, p) => s + p[1], 0)), error, coupon: !error && c ? c.code : null }
}
app.post('/api/discounts', auth(true), (req, res) => res.json(discounts(req.user, req.body.code)))
app.post('/api/tg/check', auth(), async (req, res) => {
  const tg = cleanTg(req.body.tg)
  if (!TG_RE.test(tg)) return bad(res, 'Неверный Telegram-ник (5–32 символа: латиница, цифры, _)')
  const L = await tgLookup(tg)
  if (L.error) return bad(res, 'Не удалось проверить, попробуйте ещё раз', 502)
  if (!L.found) return bad(res, `Telegram @${tg} не найден`, 404)
  res.json({ ok: true, tg, name: L.name })
})
app.post('/api/orders', auth(), async (req, res) => {
  const { items = [], coupon } = req.body
  const phone = normPhone(req.body.customer?.phone)
  const customer = { name: req.body.customer?.name || req.user.name, phone, tg: cleanTg(req.body.customer?.tg) }
  if (!items.length) return bad(res, 'Корзина пуста')
  if (!phone) return bad(res, 'Телефон: +998 и 9 цифр, например +998 90 123 45 67')
  const accErr = await checkAccount(req.user, customer.tg)
  if (accErr) return bad(res, accErr, 403)
  req.user.tgUser = customer.tg
  const lines = []
  for (const i of items) {
    const p = db.products.find((x) => x.id === i.id)
    if (!p) return bad(res, 'Товар больше не продаётся')
    if (p.stock < i.qty) return bad(res, `${p.name}: осталось только ${p.stock} шт.`)
    const col = p.colors?.find((c) => c.name === i.color)
    lines.push({ id: p.id, name: p.name, img: col?.img || p.img, color: col?.name, price: p.price, size: i.size, qty: i.qty })
  }
  const d = discounts(req.user, coupon)
  const sub = lines.reduce((s, l) => s + l.price * l.qty, 0), disc = Math.round(sub * d.pct / 100)
  const ship = 0 // карго оплачивается отдельно
  lines.forEach((l) => { db.products.find((p) => p.id === l.id).stock -= l.qty })
  if (d.coupon) db.coupons.find((c) => c.code === d.coupon).uses++
  const order = { id: 10473 + db.orders.length, userId: req.user.id, email: req.user.email, date: new Date().toISOString(), customer, items: lines, subtotal: sub, discount: disc, discounts: d.parts, coupon: d.coupon, ship, total: sub - disc + ship, status: 'Pending', history: [{ status: 'Pending', date: new Date().toISOString() }] }
  db.orders.unshift(order)
  notify(req.user.id, `Заказ #${order.id} принят. Мы скоро свяжемся с вами.`)
  save()
  order.tgSent = await sendOrderToTg(order).catch(() => false)
  save(); res.json(order)
})
app.post('/api/reviews/:id', auth(), (req, res) => {
  const { rating = 5, text = '' } = req.body
  if (!text.trim()) return bad(res, 'Напишите текст отзыва')
    ; (db.reviews[req.params.id] ||= []).unshift({ name: req.user.name, userId: req.user.id, rating: Math.min(5, Math.max(1, +rating)), text: text.slice(0, 1000), date: new Date().toISOString() })
  save(); res.json(db.reviews)
})

// ---------- поддержка: кто первый ответил — тот ведёт чат ----------
const canSee = (u, t) => u.role !== 'user' || t.userId === u.id
app.get('/api/tickets', auth(), (req, res) => res.json(db.tickets.filter((t) => canSee(req.user, t)).map(({ messages, ...t }) => ({ ...t, last: messages.at(-1), unread: messages.filter((m) => !m.readBy?.includes(req.user.id)).length }))))
app.post('/api/tickets', auth(), (req, res) => {
  const { subject, text, orderId } = req.body
  if (!text?.trim()) return bad(res, 'Напишите сообщение')
  const t = {
    id: uid(), userId: req.user.id, userName: req.user.name, subject: subject || (orderId ? `Заказ #${orderId}` : 'Вопрос'), orderId: orderId || null, status: 'new', agentId: null, agentName: null, date: new Date().toISOString(),
    messages: [{ from: 'user', name: req.user.name, text: text.slice(0, 2000), date: new Date().toISOString(), readBy: [req.user.id] }]
  }
  db.tickets.unshift(t)
  db.users.filter((u) => u.role === 'support' || u.role === 'admin').forEach((u) => { notify(u.id, `Новое обращение: ${t.subject} — ${req.user.name}`, '/admin/support'); tg(u.tg, `💬 Новое обращение от ${req.user.name}: ${text.slice(0, 200)}\nОтветьте первым на сайте: /admin/support`) })
  save(); res.json(t)
})
app.get('/api/tickets/:id', auth(), (req, res) => {
  const t = db.tickets.find((x) => x.id === req.params.id)
  if (!t || !canSee(req.user, t)) return bad(res, 'Чат не найден', 404)
  t.messages.forEach((m) => (m.readBy ||= []).includes(req.user.id) || m.readBy.push(req.user.id)); save()
  res.json(t)
})
app.post('/api/tickets/:id/messages', auth(), (req, res) => {
  const t = db.tickets.find((x) => x.id === req.params.id), u = req.user, text = String(req.body.text || '').trim()
  if (!t || !canSee(u, t)) return bad(res, 'Чат не найден', 404)
  if (!text) return bad(res, 'Пустое сообщение')
  if (t.status === 'closed') return bad(res, 'Чат закрыт. Создайте новое обращение.')
  const isOwner = t.userId === u.id
  if (!isOwner) {
    if (t.agentId && t.agentId !== u.id && u.role !== 'admin') return bad(res, `Этот чат уже ведёт ${t.agentName}`, 409)
    if (!t.agentId) { t.agentId = u.id; t.agentName = u.name; t.status = 'taken'; t.messages.push({ from: 'system', text: `${u.name} подключился к чату`, date: new Date().toISOString(), readBy: [] }) }
    notify(t.userId, `Поддержка ответила: ${text.slice(0, 80)}`, `/support?chat=${t.id}`)
  } else if (t.agentId) notify(t.agentId, `Новое сообщение от ${u.name}`, '/admin/support')
  t.messages.push({ from: isOwner ? 'user' : 'agent', name: u.name, text: text.slice(0, 2000), date: new Date().toISOString(), readBy: [u.id] })
  save(); res.json(t)
})
app.post('/api/tickets/:id/close', auth(), (req, res) => {
  const t = db.tickets.find((x) => x.id === req.params.id)
  if (!t || !canSee(req.user, t)) return bad(res, 'Чат не найден', 404)
  t.status = 'closed'; t.messages.push({ from: 'system', text: 'Чат закрыт', date: new Date().toISOString(), readBy: [] }); save(); res.json(t)
})

// ---------- админка ----------
app.put('/api/admin/products', ...role('admin'), (req, res) => { db.products = req.body; save(); res.json(db.products) })
app.get('/api/admin/coupons', ...role('admin'), (req, res) => res.json(db.coupons))
app.put('/api/admin/coupons', ...role('admin'), (req, res) => { db.coupons = req.body; save(); res.json(db.coupons) })
app.put('/api/admin/settings', ...role('admin'), (req, res) => { db.settings = { ...db.settings, ...req.body }; save(); res.json(db.settings) })
app.get('/api/admin/users', ...role('admin'), (req, res) => res.json(db.users.map(pub)))
app.patch('/api/admin/users/:id', ...role('admin'), (req, res) => {
  const u = db.users.find((x) => x.id === req.params.id); if (!u) return bad(res, 'Не найден', 404)
  for (const k of ['club', 'discount', 'blocked', 'role', 'tg']) if (k in req.body) u[k] = req.body[k]
  if ('discount' in req.body && req.body.discount > 0) notify(u.id, `Вам начислена личная скидка ${req.body.discount}%`, '/shop')
  save(); res.json(pub(u))
})
app.delete('/api/admin/users/:id', ...role('admin'), (req, res) => { db.users = db.users.filter((u) => u.id !== req.params.id || u.id === req.user.id); save(); res.json({ ok: true }) })
app.get('/api/admin/orders', ...role('admin', 'support'), (req, res) => res.json(db.orders))
const ST = { Pending: 'принят', Processing: 'собирается', Shipped: 'передан курьеру', Delivered: 'доставлен', Cancelled: 'отменён' }
app.patch('/api/admin/orders/:id', ...role('admin', 'support'), (req, res) => {
  const o = db.orders.find((x) => x.id === +req.params.id); if (!o || !ST[req.body.status]) return bad(res, 'Не найдено', 404)
  if (req.body.status === 'Cancelled' && o.status !== 'Cancelled') o.items.forEach((l) => { const p = db.products.find((x) => x.id === l.id); if (p) p.stock += l.qty })
  o.status = req.body.status; o.history.push({ status: o.status, date: new Date().toISOString() })
  notify(o.userId, `Заказ #${o.id} ${ST[o.status]}`); save(); res.json(o)
})
app.delete('/api/admin/reviews/:pid/:i', ...role('admin', 'support'), (req, res) => { db.reviews[req.params.pid]?.splice(+req.params.i, 1); save(); res.json(db.reviews) })

// ---------- продакшн: отдаём собранный фронт ----------
const dist = path.join(dir, '..', 'dist')
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html'))) }

app.listen(E.PORT || 5000, () => console.log(`AXSERY API: http://localhost:${E.PORT || 5000}${mailer ? '' : '  (почта не настроена — коды в консоли)'}`))