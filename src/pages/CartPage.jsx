import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { useStore } from '../context/Store'
import { api } from '../lib/api'
import { t } from '../i18n'
import { money } from '../lib/money'

// телефон Узбекистана: префикс +998 нельзя стереть, дальше только цифры (9 штук): +998 90 123 45 67
const fmtPhone = (v) => {
  let d = String(v).replace(/\D/g, '')
  if (d.startsWith('998')) d = d.slice(3); else if ('998'.startsWith(d)) d = ''
  d = d.slice(0, 9)
  const g = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean)
  return '+998' + (g.length ? ' ' + g.join(' ') : '')
}

export default function CartPage() {
  const { cart, setQty, total, placeOrder, settings: st, user } = useStore()
  const [code, setCode] = useState(''), [d, setD] = useState({ parts: [], pct: 0 }), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ phone: fmtPhone(user?.phone || ''), tg: user?.tgUser || '' }), [done, setDone] = useState(null), [chk, setChk] = useState({ s: 'idle' })
  useEffect(() => { const id = setTimeout(() => api('/discounts', { method: 'POST', body: { code } }).then(setD).catch(() => { }), 400); return () => clearTimeout(id) }, [code, user?.id])
  const discount = Math.round(total * d.pct / 100)
  const sum = total - discount

  if (done) return (
    <div className="container-x py-24 text-center">
      <p className="font-display text-5xl">{t('Заказ #{id} оформлен', { id: done.id })}</p>
      <p className="mt-3 text-ash">{t('С вами свяжутся сразу, как только увидят ваш заказ.')}</p>
      <div className="mt-8 flex justify-center gap-3"><Link to="/account" className="btn-main">{t('Мои заказы')}</Link><Link to="/shop" className="btn-ghost">{t('Продолжить покупки')}</Link></div>
    </div>
  )
  if (!cart.length) return <div className="container-x py-24 text-center"><p className="font-display text-5xl">{t('Корзина пуста')}</p><Link to="/shop" className="btn-main mt-8">{t('Перейти в магазин')}</Link></div>

  const tgClean = form.tg.trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '')
  const verified = chk.s === 'ok' && chk.tg === tgClean
  const checkTg = async () => {
    setErr(''); setChk({ s: 'load' })
    try { const r = await api('/tg/check', { method: 'POST', body: { tg: tgClean } }); setChk({ s: 'ok', tg: r.tg, name: r.name }) }
    catch (x) { setChk({ s: 'bad', msg: t(x.message) }) }
  }
  const set = (k) => (e) => setForm({ ...form, [k]: k === 'phone' ? fmtPhone(e.target.value) : e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setErr('')
    if (!verified) return setErr(t('Сначала проверьте Telegram-аккаунт'))
    if (!/^\+998 \d{2} \d{3} \d{2} \d{2}$/.test(form.phone)) return setErr(t('Телефон: +998 и 9 цифр, например +998 90 123 45 67'))
    const tg = form.tg.trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '')
    if (!/^[a-z0-9_]{5,32}$/i.test(tg)) return setErr(t('Неверный Telegram-ник (5–32 символа: латиница, цифры, _)'))
    setBusy(true)
    try { setDone(await placeOrder({ name: user.name, phone: form.phone.replace(/[^\d+]/g, ''), tg }, d.error ? '' : code)) }
    catch (x) { setErr(t(x.message)) }
    finally { setBusy(false) }
  }

  return (
    <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_400px]">
      <div>
        <h1 className="font-display text-5xl">{t('Корзина')}</h1>
        <ul className="mt-6 divide-y divide-neutral-200 dark:divide-line">{cart.map((i) => (
          <li key={i.key} className="flex flex-wrap items-center gap-3 py-4 sm:gap-4">
            <img src={i.img} alt="" className="h-20 w-16 rounded-md object-cover sm:h-24 sm:w-20" />
            <div className="min-w-[120px] flex-1"><Link to={`/product/${i.id}`} className="hover:underline">{i.name}</Link><p className="text-sm text-ash">{i.color && `${t(i.color)} · `}{i.size !== 'ONE SIZE' && `${t('Размер')} ${i.size} · `}{money(i.price)}</p></div>
            <div className="flex items-center gap-2"><button onClick={() => setQty(i.key, i.qty - 1)}><Minus size={14} /></button>{i.qty}<button onClick={() => setQty(i.key, i.qty + 1)}><Plus size={14} /></button></div>
            <p className="w-full text-right font-medium sm:w-32">{money(i.price * i.qty)}</p>
            <button onClick={() => setQty(i.key, 0)} aria-label={t('Удалить')}><X size={16} /></button>
          </li>))}
        </ul>
        <p className="mt-4 text-sm text-ash">{t('Цены указаны без карго. Карго оплачивается отдельно, сумму назовёт оператор при подтверждении заказа.')}</p>
      </div>

      <form onSubmit={submit} className="card h-fit space-y-3 p-6">
        <h2 className="font-display text-3xl">{t('Оформление')}</h2>
        {!user ? <>
          <p className="text-sm text-ash">{t('Войдите, чтобы оформить заказ и следить за его статусом.')}</p>
          <Link to="/login?next=/cart" className="btn-main w-full">{t('Войти или зарегистрироваться')}</Link>
        </> : <>
          <input required type="tel" inputMode="numeric" maxLength={17} className="input" placeholder="+998 90 123 45 67" value={form.phone} onChange={set('phone')} />
          <div className="flex gap-2">
            <input required className="input min-w-0 flex-1" placeholder={t('Ваш Telegram, например @username')} value={form.tg} onChange={(e) => { set('tg')(e); setChk({ s: 'idle' }) }} />
            <button type="button" onClick={checkTg} disabled={!tgClean || chk.s === 'load' || verified} className="btn-ghost shrink-0 disabled:opacity-50">{chk.s === 'load' ? '…' : t('Проверить')}</button>
          </div>
          {verified && <p className="text-sm text-green-500">✓ {chk.name} <span className="text-ash">@{chk.tg}</span></p>}
          {chk.s === 'bad' && <p className="text-xs text-red-500">{chk.msg}</p>}
          <input className="input" placeholder={t('Промокод')} value={code} onChange={(e) => setCode(e.target.value)} />
          {d.error && <p className="text-xs text-red-500">{t(d.error)}</p>}
        </>}
        <div className="space-y-1 pt-2 text-sm">
          <p className="flex justify-between"><span>{t('Товары')}</span><span>{money(total)}</span></p>
          {d.parts.map(([n, v]) => <p key={n} className="flex justify-between text-ash"><span>{t(n)}</span><span>−{v}%</span></p>)}
          {discount > 0 && <p className="flex justify-between"><span>{t('Скидка')} {d.pct}%</span><span>−{money(discount)}</span></p>}
          <p className="flex justify-between"><span>{t('Доставка по Узбекистану {d} дней', { d: st.deliveryDays })}</span><span>+ {t('карго')}</span></p>
          <p className="flex justify-between pt-2 font-display text-2xl"><span>{t('Итого')}</span><span>{money(sum)}</span></p>
        </div>
        {err && <p className="text-sm text-red-500">{err}</p>}
        {user && <button disabled={busy || !verified} className="btn-main w-full disabled:opacity-50">{busy ? '…' : t('Оформить заказ')}</button>}
        {user && <p className="text-center text-xs text-ash">{t('С вами свяжутся сразу, как только увидят ваш заказ.')}</p>}
      </form>
    </div>
  )
}