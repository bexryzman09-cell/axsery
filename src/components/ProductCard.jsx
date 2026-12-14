import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ShoppingBag, Truck } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../context/Store'
import { useColors, pickIndex } from './useColors'
import { t } from '../i18n'
import { money } from '../lib/money'

export default function ProductCard({ p }) {
  const { wish, toggleWish, addToCart, setQuick, settings: st, orders, user, theme } = useStore()
  const colors = useColors(p)
  const [size, setSize] = useState(p.sizes[0]), [pick, setCi] = useState(null), [ok, setOk] = useState(false)
  const ci = pickIndex(pick, colors, theme), color = colors[ci]
  const liked = wish.includes(p.id)
  const isNew = !user || !orders.some((o) => o.userId === user.id && o.status !== 'Cancelled')
  return (
    <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="group flex flex-col">
      <div role="button" tabIndex={0} onClick={() => setQuick(p)} onKeyDown={(e) => e.key === 'Enter' && setQuick(p)} className="relative block aspect-[4/5] cursor-pointer overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 dark:border-line dark:bg-neutral-900">
        <img key={color.img} src={color.img} alt={p.name} loading="lazy" onError={(e) => { e.currentTarget.style.opacity = 0.15 }} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        {p.badge && <span className="absolute left-3 top-3 rounded bg-black px-2 py-0.5 text-[10px] font-bold text-white dark:bg-white dark:text-black">{p.badge}</span>}
        {p.stock < 10 && <span className="absolute bottom-3 left-3 rounded bg-white/90 px-2 py-0.5 text-[10px] text-black">{t('Осталось {n} шт.', { n: p.stock })}</span>}
        <button onClick={(e) => { e.stopPropagation(); toggleWish(p.id) }} aria-label={t('В избранное')} className="absolute right-3 top-3 rounded-full bg-white/80 p-2 text-black backdrop-blur dark:bg-black/60 dark:text-white"><Heart size={16} className={liked ? 'fill-current' : ''} /></button>
        <span className="absolute inset-x-3 bottom-3 translate-y-3 rounded-md bg-white/90 py-2 text-center text-xs font-medium text-black opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">{t('Быстрый просмотр')}</span>
      </div>
      <Link to={`/product/${p.id}`} className="mt-3 text-sm font-medium hover:underline">{p.name}</Link>
      <p className="text-[11px] text-ash">#{t(p.category)}</p>
      <div className="mt-1 flex items-baseline gap-2"><span className="font-display text-2xl">{money(p.price)}</span>{p.cargo && <span className="text-xs text-ash">+ {t('карго')}</span>}{p.old && <span className="text-sm text-ash line-through">{money(p.old)}</span>}</div>
      {isNew && <p className="text-xs">{t('Новым покупателям')}: <b>{money(Math.round((p.price * (1 - st.firstOrderPct / 100)) / 1000) * 1000)}</b> <span className="text-ash">(−{st.firstOrderPct}%)</span></p>}
      <dl className="mt-2 space-y-0.5 text-[11px] text-ash">
        <div className="flex gap-1"><dt>{t('Материал')}:</dt><dd className="truncate">{t(p.material)}</dd></div>
        <div className="flex items-center gap-1"><Truck size={11} /><dd>{t('Доставка по Узбекистану {d} дней', { d: st.deliveryDays })}</dd></div>
      </dl>
      {colors.length > 1 && <div className="mt-2 flex items-center gap-2">{colors.map((c, i) => <button key={c.img} onClick={() => setCi(i)} title={t(c.name)} aria-label={t(c.name)} style={{ background: c.hex }} className={`h-5 w-5 rounded-full border ${i === ci ? 'ring-2 ring-black ring-offset-2 dark:ring-white dark:ring-offset-black' : 'border-neutral-400'}`} />)}<span className="text-[11px] text-ash">{t(color.name)}</span></div>}
      {p.sizes[0] !== 'ONE SIZE' && <div className="mt-2 flex gap-1">{p.sizes.map((s) => <button key={s} onClick={() => setSize(s)} className={`rounded border px-1.5 py-0.5 text-[10px] ${size === s ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-neutral-300 dark:border-line'}`}>{s}</button>)}</div>}
      <button onClick={() => { addToCart(p, size, 1, color); setOk(true); setTimeout(() => setOk(false), 1200) }} disabled={!p.stock} className="btn-ghost mt-3 w-full disabled:opacity-40">{!p.stock ? t('Нет в наличии') : ok ? t('Добавлено ✓') : <>{t('В корзину')} <ShoppingBag size={14} /></>}</button>
    </motion.div>
  )
}
