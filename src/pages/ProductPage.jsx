import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, Minus, Plus, RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react'
import { useStore } from '../context/Store'
import { extra, seedReviews, sizeTable } from '../db/products'
import { useColors, pickIndex } from '../components/useColors'
import ProductCard from '../components/ProductCard'
import { t } from '../i18n'
import { money } from '../lib/money'

const TABS = ['Описание', 'Состав и уход', 'Размеры', 'Доставка и возврат', 'Отзывы']
function Page({ p }) {
  const nav = useNavigate()
  const { products, addToCart, wish, toggleWish, reviews, addReview, user, settings: st, theme } = useStore()
  const colors = useColors(p)
  const [size, setSize] = useState(p.sizes[0]), [qty, setQty] = useState(1), [added, setAdded] = useState(false), [zoom, setZoom] = useState(null)
  const [tab, setTab] = useState(0), [pick, setCi] = useState(null), [rv, setRv] = useState({ rating: 5, text: '' })
  const ci = pickIndex(pick, colors, theme), color = colors[ci], oneSize = p.sizes[0] === 'ONE SIZE'
  const list = [...(reviews[p.id] || []), ...seedReviews]
  const avg = (list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1)
  const add = () => { addToCart(p, size, qty, color); setAdded(true); setTimeout(() => setAdded(false), 1500) }
  const sendReview = async (e) => { e.preventDefault(); if (!user) return nav(`/login?next=/product/${p.id}`); await addReview(p.id, rv); setRv({ rating: 5, text: '' }) }
  const content = [
    <p className="max-w-prose leading-relaxed">{t(p.description)} {t(extra.model)}.</p>,
    <div className="grid gap-6 sm:grid-cols-2"><div><p className="font-medium">{t('Состав')}</p><p className="mt-1 text-ash">{t(p.material)}</p><p className="mt-4 font-medium">{t('Посадка')}</p><p className="mt-1 text-ash">{t(extra.fit)}</p></div><ul className="list-inside list-disc space-y-1 text-ash">{extra.care.map((c) => <li key={c}>{t(c)}</li>)}</ul></div>,
    <div className="overflow-x-auto"><table className="w-full max-w-lg text-sm"><thead className="text-ash"><tr>{['Размер', 'Длина, см', 'Ширина, см', 'Рукав, см'].map((h) => <th key={h} className="py-2 text-left">{t(h)}</th>)}</tr></thead><tbody>{sizeTable.map((r) => <tr key={r[0]} className={`border-t border-neutral-200 dark:border-line ${r[0] === size ? 'font-bold' : ''}`}>{r.map((c, i) => <td key={i} className="py-2">{c}</td>)}</tr>)}</tbody></table></div>,
    <div className="space-y-2 text-ash"><p>{t('Доставка по всему Узбекистану — {d} дней.', { d: st.deliveryDays })}</p><p>{t('Стоимость товара указана без карго. Карго оплачивается отдельно, сумму назовёт оператор при подтверждении заказа.')}</p><p>{t('Возврат в течение 14 дней, если сохранены бирки. Обмен размера бесплатно.')}</p></div>,
    <div><p className="flex items-center gap-2 font-display text-3xl">{avg} <Star className="fill-current" size={20} /> <span className="font-sans text-sm text-ash">{list.length} {t('отзывов')}</span></p>
      <ul className="mt-4 space-y-4">{list.map((r, i) => <li key={i} className="border-t border-neutral-200 pt-4 dark:border-line"><p className="font-medium">{r.name} {'★'.repeat(r.rating)}</p><p className="mt-1 text-ash">{t(r.text)}</p></li>)}</ul>
      <form onSubmit={sendReview} className="mt-6 max-w-lg space-y-2"><select className="input w-auto" value={rv.rating} onChange={(e) => setRv({ ...rv, rating: +e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}</select><textarea required rows={3} className="input" placeholder={t('Ваш отзыв о товаре')} value={rv.text} onChange={(e) => setRv({ ...rv, text: e.target.value })} /><button className="btn-main">{t('Оставить отзыв')}</button></form></div>,
  ]
  return (
    <div className="container-x py-10">
      <nav className="text-sm text-ash"><Link to="/">{t('Главная')}</Link> / <Link to={`/shop?cat=${p.category}`}>{t(p.category)}</Link> / {p.name}</nav>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div>
          <div className="aspect-[4/5] overflow-hidden rounded-xl border border-neutral-200 dark:border-line" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`) }} onMouseLeave={() => setZoom(null)}>
            <motion.img key={color.img} src={color.img} alt={p.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ transformOrigin: zoom || 'center' }} className={`h-full w-full object-cover transition-transform duration-300 ${zoom ? 'scale-150' : ''}`} />
          </div>
          {colors.length > 1 && <div className="mt-3 flex gap-3">{colors.map((c, i) => <button key={c.img} onClick={() => setCi(i)} className={`h-24 w-20 overflow-hidden rounded-md border-2 ${ci === i ? 'border-black dark:border-white' : 'border-transparent opacity-60'}`}><img src={c.img} alt="" className="h-full w-full object-cover" /></button>)}</div>}
        </div>
        <div>
          {p.badge && <span className="rounded bg-black px-2 py-0.5 text-xs font-bold text-white dark:bg-white dark:text-black">{p.badge}</span>}
          <h1 className="mt-3 font-display text-5xl leading-tight">{p.name}</h1>
          <p className="mt-2 flex items-center gap-1 text-sm"><Star size={14} className="fill-current" /> {avg} · {list.length} {t('отзывов')} · #{t(p.category)}</p>
          <p className="mt-4 font-display text-4xl">{money(p.price)} {p.cargo && <span className="text-xl text-ash">+ {t('карго')}</span>}</p>
          <p className="mt-6 max-w-prose leading-relaxed text-neutral-600 dark:text-neutral-400">{t(p.description)}</p>
          {colors.length > 1 && <><p className="mt-6 text-sm">{t('Цвет:')} {t(color.name)}</p><div className="mt-2 flex gap-2">{colors.map((c, i) => <button key={c.img} onClick={() => setCi(i)} aria-label={t(c.name)} style={{ background: c.hex }} className={`h-8 w-8 rounded-full border ${i === ci ? 'ring-2 ring-black ring-offset-2 dark:ring-white dark:ring-offset-black' : 'border-neutral-400'}`} />)}</div></>}
          {!oneSize && <><p className="mt-6 text-sm">{t('Размер')} · <button onClick={() => setTab(2)} className="underline">{t('таблица размеров')}</button></p>
            <div className="mt-2 flex gap-2">{p.sizes.map((s) => <button key={s} onClick={() => setSize(s)} className={`h-11 w-14 rounded-md border text-sm ${size === s ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-neutral-300 dark:border-line'}`}>{s}</button>)}</div></>}
          <div className="mt-6 flex gap-3">
            <div className="flex items-center rounded-md border border-neutral-300 dark:border-line"><button className="p-3" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14} /></button><span className="w-6 text-center">{qty}</span><button className="p-3" onClick={() => setQty(qty + 1)}><Plus size={14} /></button></div>
            <button onClick={add} disabled={!p.stock} className="btn-main flex-1 disabled:opacity-40">{added ? t('Добавлено ✓') : t('Добавить в корзину')}</button>
            <button onClick={() => toggleWish(p.id)} className="btn-ghost" aria-label={t('В избранное')}><Heart size={18} className={wish.includes(p.id) ? 'fill-current' : ''} /></button>
          </div>
          <p className="mt-3 text-sm text-ash">{p.stock < 10 ? t('Осталось {n} шт.', { n: p.stock }) : t('В наличии')}</p>
          <div className="mt-6 grid grid-cols-3 gap-3 text-xs">{[[Truck, `${t('Узбекистан')} ${st.deliveryDays} ${t('дней')}`], [RotateCcw, t('Возврат 14 дней')], [ShieldCheck, t('Оригинал AXSERY')]].map(([I, tx]) => <div key={tx} className="card flex flex-col items-center gap-2 p-3 text-center"><I size={18} />{tx}</div>)}</div>
        </div>
      </div>
      <div className="mt-16 flex gap-6 overflow-x-auto border-b border-neutral-200 dark:border-line">{TABS.map((tb, i) => <button key={tb} onClick={() => setTab(i)} className={`relative shrink-0 pb-3 text-sm ${tab === i ? '' : 'text-ash'}`}>{t(tb)}{tab === i && <motion.span layoutId="tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-black dark:bg-white" />}</button>)}</div>
      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="py-8">{content[tab]}</motion.div>
      <div className="fixed inset-x-0 bottom-14 z-30 flex items-center gap-3 border-t border-neutral-200 bg-white/95 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur dark:border-line dark:bg-black/95 lg:hidden">
        <div className="min-w-0 flex-1"><p className="truncate text-xs text-ash">{p.name}</p><p className="font-display text-xl leading-tight">{money(p.price)}</p></div>
        <button onClick={add} disabled={!p.stock} className="btn-main shrink-0 px-6 disabled:opacity-40">{added ? t('Добавлено ✓') : t('В корзину')}</button>
      </div>
      <h2 className="mt-10 font-display text-4xl">{t('Похожие товары')}</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{products.filter((x) => x.id !== p.id).slice(0, 4).map((x) => <ProductCard key={x.id} p={x} />)}</div>
    </div>
  )
}
export default function ProductPage() {
  const { id } = useParams()
  const { products } = useStore()
  const p = products.find((x) => String(x.id) === id)
  if (!p) return <div className="container-x py-24">{t('Товар не найден.')} <Link to="/shop" className="underline">{t('В магазин')}</Link></div>
  return <Page key={p.id} p={p} />
}
