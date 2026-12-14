import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useStore } from '../context/Store'
import { useColors, pickIndex } from './useColors'
import { extra } from '../db/products'
import { t } from '../i18n'
import { money } from '../lib/money'

function Body({ p, close }) {
  const { addToCart, settings: st, theme } = useStore()
  const colors = useColors(p)
  const [size, setSize] = useState(p.sizes[0]), [pick, setCi] = useState(null), [ok, setOk] = useState(false)
  const ci = pickIndex(pick, colors, theme), color = colors[ci]
  return (<>
    <img src={color.img} alt={p.name} className="h-64 w-full object-cover sm:h-full sm:max-h-[90vh]" />
    <div className="p-5 sm:p-8">
      <p className="text-sm text-ash">#{t(p.category)}</p>
      <h2 className="mt-2 font-display text-4xl leading-tight">{p.name}</h2>
      <p className="mt-3 font-display text-3xl">{money(p.price)} {p.cargo && <span className="text-base text-ash">+ {t('карго')}</span>}</p>
      <p className="mt-4 leading-relaxed text-neutral-600 dark:text-neutral-400">{t(p.description)}</p>
      <ul className="mt-4 space-y-1 text-sm">
        <li>{t('Материал:')} {t(p.material)}</li><li>{t('Посадка:')} {t(extra.fit)}</li>
        <li>{t('Размеры:')} {p.sizes.join(', ')}</li><li>{t('В наличии:')} {p.stock} {t('шт.')}</li>
        <li>{t('Доставка по Узбекистану {d} дней', { d: st.deliveryDays })}</li></ul>
      {colors.length > 1 && <div className="mt-4 flex items-center gap-2">{colors.map((c, i) => <button key={c.img} onClick={() => setCi(i)} aria-label={t(c.name)} style={{ background: c.hex }} className={`h-7 w-7 rounded-full border ${i === ci ? 'ring-2 ring-black ring-offset-2 dark:ring-white dark:ring-offset-black' : 'border-neutral-400'}`} />)}<span className="text-sm">{t(color.name)}</span></div>}
      {p.sizes[0] !== 'ONE SIZE' && <div className="mt-4 flex gap-2">{p.sizes.map((s) => <button key={s} onClick={() => setSize(s)} className={`h-10 w-12 rounded-md border text-sm ${size === s ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-neutral-300 dark:border-line'}`}>{s}</button>)}</div>}
      <button onClick={() => { addToCart(p, size, 1, color); setOk(true); setTimeout(() => setOk(false), 1400) }} className="btn-main mt-5 w-full">{ok ? t('Добавлено ✓') : t('Добавить в корзину')}</button>
      <Link to={`/product/${p.id}`} onClick={close} className="btn-ghost mt-2 w-full">{t('Подробнее о товаре')}</Link>
    </div></>)
}
export default function QuickView() {
  const { quick: p, setQuick } = useStore()
  useEffect(() => { const f = (e) => e.key === 'Escape' && setQuick(null); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [setQuick])
  return (
    <AnimatePresence>{p && (
      <motion.div className="fixed inset-0 z-50 grid items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setQuick(null)}>
        <motion.div onClick={(e) => e.stopPropagation()} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: 'spring', damping: 24 }} className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] dark:bg-neutral-950 sm:rounded-2xl md:grid-cols-2">
          <button onClick={() => setQuick(null)} className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-2 text-black" aria-label={t('Закрыть')}><X size={18} /></button>
          <Body key={p.id} p={p} close={() => setQuick(null)} />
        </motion.div>
      </motion.div>)}</AnimatePresence>
  )
}
