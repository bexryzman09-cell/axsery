import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, MessageCircle } from 'lucide-react'
import { useStore } from '../context/Store'
import { api } from '../lib/api'
import { t } from '../i18n'
import { money } from '../lib/money'

export const STATUS = ['Pending', 'Processing', 'Shipped', 'Delivered']
export const stName = (s) => t({ Pending: 'Принят', Processing: 'Собирается', Shipped: 'В пути', Delivered: 'Доставлен', Cancelled: 'Отменён' }[s])

function Profile() {
  const { user, updateMe } = useStore()
  const [f, setF] = useState({ name: user.name, phone: user.phone || '' }), [msg, setMsg] = useState('')
  const avatar = (file) => { const r = new FileReader(); r.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 160; const s = Math.min(img.width, img.height); c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160); updateMe({ avatar: c.toDataURL('image/jpeg', 0.8) }) }; img.src = r.result }; r.readAsDataURL(file) }
  return (
    <form onSubmit={async (e) => { e.preventDefault(); try { await updateMe(f); setMsg(t('Сохранено ✓')) } catch (x) { setMsg(t(x.message)) } }} className="max-w-lg space-y-4">
      <div className="flex items-center gap-4"><div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-neutral-200 font-display text-3xl dark:bg-neutral-800">{user.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : user.name[0]}</div>
        <label className="btn-ghost cursor-pointer">{t('Сменить фото')}<input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && avatar(e.target.files[0])} /></label></div>
      <label className="block text-sm">{t('Имя')}<input className="input mt-1" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="block text-sm">{t('Телефон')}<input className="input mt-1" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
      <p className="text-sm text-ash">{t('Логин')}: {user.login} · {t('Почта')}: {user.email} {user.verified && '✓'}</p>
      <button className="btn-main">{t('Сохранить изменения')}</button>{msg && <span className="ml-3 text-sm">{msg}</span>}
    </form>
  )
}
function Orders() {
  const { orders } = useStore()
  const nav = useNavigate()
  const write = async (o) => { const tk = await api('/tickets', { method: 'POST', body: { orderId: o.id, subject: `${t('Заказ')} #${o.id}`, text: t('Здравствуйте! Вопрос по заказу #{id}', { id: o.id }) } }); nav(`/support?chat=${tk.id}`) }
  if (!orders.length) return <p className="text-ash">{t('Здесь появятся ваши заказы.')} <Link to="/shop" className="underline">{t('Перейти в магазин')}</Link></p>
  return <div className="space-y-4">{orders.map((o) => { const step = STATUS.indexOf(o.status); return (
    <div key={o.id} className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-display text-2xl">#{o.id} · {money(o.total)}</p><p className="text-sm text-ash">{new Date(o.date).toLocaleString()}</p></div>
      {o.status === 'Cancelled' ? <p className="mt-3 text-red-500">{stName('Cancelled')}</p> : (
        <div className="mt-4 flex items-center">{STATUS.map((s, i) => <div key={s} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center"><motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }} className={`grid h-7 w-7 place-items-center rounded-full border-2 ${i <= step ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-neutral-300 dark:border-line'}`}>{i <= step && <Check size={14} />}</motion.span><span className="mt-1 text-[11px]">{stName(s)}</span></div>
          {i < 3 && <span className={`mx-1 h-0.5 flex-1 ${i < step ? 'bg-black dark:bg-white' : 'bg-neutral-300 dark:bg-line'}`} />}</div>)}</div>)}
      <div className="mt-4 flex flex-wrap gap-3">{o.items.map((i) => <Link to={`/product/${i.id}`} key={i.id + i.size} className="flex items-center gap-2 text-sm"><img src={i.img} alt="" className="h-14 w-11 rounded object-cover" />{i.name} · {i.size} ×{i.qty}</Link>)}</div>
      {o.discounts?.length > 0 && <p className="mt-2 text-xs text-ash">{o.discounts.map(([n, v]) => `${t(n)} −${v}%`).join(' · ')}</p>}
      <button onClick={() => write(o)} className="btn-ghost mt-4"><MessageCircle size={14} />{t('Написать продавцу')}</button>
    </div>) })}</div>
}
function Security() {
  const { updateMe, user } = useStore()
  const [f, setF] = useState({ oldPassword: '', newPassword: '', r: '' }), [msg, setMsg] = useState('')
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (f.newPassword !== f.r) return setMsg(t('Пароли не совпадают')); try { await updateMe({ oldPassword: f.oldPassword, newPassword: f.newPassword }); setMsg(t('Пароль изменён ✓')); setF({ oldPassword: '', newPassword: '', r: '' }) } catch (x) { setMsg(t(x.message)) } }} className="max-w-sm space-y-3">
      {user.google && <p className="text-sm text-ash">{t('Вы вошли через Google. Чтобы задать пароль, используйте «Забыли пароль?» на странице входа.')}</p>}
      {[['oldPassword', 'Текущий пароль'], ['newPassword', 'Новый пароль'], ['r', 'Повторите пароль']].map(([k, l]) => <input key={k} required type="password" className="input" placeholder={t(l)} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />)}
      <button className="btn-main">{t('Сменить пароль')}</button>{msg && <p className="text-sm">{msg}</p>}
    </form>
  )
}

export default function AccountPage() {
  const { user, ready, logout, orders, wish, notes, settings } = useStore()
  const [tab, setTab] = useState(0)
  if (!ready) return null
  if (!user) return <Navigate to="/login?next=/account" />
  const tabs = [[t('Заказы'), <Orders />], [t('Профиль'), <Profile />], [t('Уведомления'), <div className="space-y-2">{notes.length ? notes.map((n) => <Link key={n.id} to={n.link} className="card block p-4 text-sm">{t(n.text)}<p className="text-xs text-ash">{new Date(n.date).toLocaleString()}</p></Link>) : <p className="text-ash">{t('Пока нет уведомлений')}</p>}</div>], [t('Безопасность'), <Security />]]
  const isNew = !orders.some((o) => o.status !== 'Cancelled')
  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="font-display text-6xl">{t('Привет')}, {user.name}</h1>
        <div className="flex gap-2">{user.role !== 'user' && <Link to="/admin" className="btn-main">{t('Панель управления')}</Link>}<button onClick={logout} className="btn-ghost">{t('Выйти')}</button></div></div>
      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <div className="card p-5"><p className="text-sm text-ash">{t('Заказов')}</p><p className="font-display text-4xl">{orders.length}</p></div>
        <Link to="/wishlist" className="card p-5"><p className="text-sm text-ash">{t('В избранном')}</p><p className="font-display text-4xl">{wish.length}</p></Link>
        <div className="card p-5"><p className="text-sm text-ash">{t('Ваши скидки')}</p><p className="font-display text-2xl">{[isNew && `${t('Первый заказ')} −${settings.firstOrderPct}%`, user.discount > 0 && `${t('Личная')} −${user.discount}%`].filter(Boolean).join(' · ') || '—'}</p></div>
        <div className="card p-5"><p className="text-sm text-ash">{t('Наши соцсети')}</p><p className="text-xs text-ash">{t('Новинки — первыми')}</p><div className="mt-2 flex gap-2"><a href={settings.tgChannel} target="_blank" rel="noreferrer" className="btn-main px-3 py-1.5">Telegram</a><a href={settings.instagram} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5">Instagram</a></div></div>
      </div>
      <div className="mt-10 flex gap-6 overflow-x-auto border-b border-neutral-200 dark:border-line">{tabs.map(([l], i) => <button key={l} onClick={() => setTab(i)} className={`relative shrink-0 pb-3 text-sm ${tab === i ? '' : 'text-ash'}`}>{l}{tab === i && <motion.span layoutId="acc" className="absolute inset-x-0 -bottom-px h-0.5 bg-black dark:bg-white" />}</button>)}</div>
      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="py-8">{tabs[tab][1]}</motion.div>
    </div>
  )
}
