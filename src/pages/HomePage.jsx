import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useStore } from '../context/Store'
import ProductCard from '../components/ProductCard'
import { t } from '../i18n'

const line = { hidden: { opacity: 0, y: 40 }, show: (i) => ({ opacity: 1, y: 0, transition: { delay: 0.15 * i, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] } }) }
const imgOf = (p, theme) => (theme === 'light' && p.colors[1] ? p.colors[1].img : p.colors[0].img)

export default function HomePage() {
  const { products, theme, settings: st } = useStore()
  const hero = [products.find((p) => p.id === 7), products.find((p) => p.id === 5), products.find((p) => p.id === 3)].filter(Boolean)
  return (
    <>
      <section className="relative overflow-hidden border-b border-neutral-200 dark:border-line">
        <div className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-neutral-300/40 blur-3xl dark:bg-white/5" />
        <div className="container-x relative grid items-center gap-8 py-8 sm:py-12 lg:min-h-[76vh] lg:grid-cols-2">
          <div>
            <motion.p custom={0} variants={line} initial="hidden" animate="show" className="text-sm tracking-widest">{t('Новая коллекция')}</motion.p>
            {['Beyond', 'the ordinary.'].map((x, i) => (
              <div key={x} className="overflow-hidden"><motion.h1 custom={i + 1} variants={line} initial="hidden" animate="show" className="font-display text-6xl leading-none sm:text-8xl max-[380px]:text-5xl">{x}</motion.h1></div>
            ))}
            <motion.p custom={3} variants={line} initial="hidden" animate="show" className="mt-4 text-lg">Wear your own legend.</motion.p>
            <motion.div custom={4} variants={line} initial="hidden" animate="show" className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-main">{t('Смотреть коллекцию')} <ArrowRight size={16} /></Link>
              <Link to="/collections" className="btn-ghost">{t('Коллекции')}</Link>
            </motion.div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:hidden">{hero.slice(0, 2).map((p) => <Link key={p.id} to={`/product/${p.id}`}><img src={imgOf(p, theme)} alt={p.name} className="aspect-[4/5] w-full rounded-xl border border-neutral-200 object-cover dark:border-line" /></Link>)}</div>
          <div className="relative mx-auto hidden h-[520px] w-full max-w-xl lg:block">
            {hero.map((p, i) => (
              <motion.img key={p.id + theme} src={imgOf(p, theme)} alt={p.name}
                initial={{ opacity: 0, y: 60, rotate: 0 }} animate={{ opacity: 1, y: [0, -10, 0], rotate: [-6, 0, 6][i] }} transition={{ opacity: { delay: 0.3 + i * 0.2 }, y: { duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }, rotate: { duration: 1 } }}
                className="absolute w-60 rounded-2xl border border-neutral-200 object-cover shadow-2xl dark:border-line" style={{ left: `${i * 28}%`, top: `${i % 2 ? 18 : 0}%`, aspectRatio: '4/5', zIndex: i }} />
            ))}
          </div>
        </div>
      </section>

      <section className="container-x mt-20">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-display text-4xl sm:text-5xl">{t('Новинки')}</h2>
          <Link to="/shop" className="text-sm underline underline-offset-4">{t('Смотреть все')}</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      <section className="container-x mt-24 grid gap-4 md:grid-cols-2">
        <div className="relative grid h-80 place-items-center overflow-hidden rounded-xl bg-black p-8 text-white dark:bg-white dark:text-black">
          <div className="text-center"><p className="font-display text-5xl">{t('Наши соцсети')}</p><p className="mx-auto mt-2 max-w-xs text-sm opacity-80">{t('Подпишитесь, чтобы первыми узнавать о новинках и дропах')}</p>
            <div className="mt-5 flex justify-center gap-3"><a href={st.tgChannel} target="_blank" rel="noreferrer" className="btn bg-white text-black dark:bg-black dark:text-white">Telegram</a><a href={st.instagram} target="_blank" rel="noreferrer" className="btn border border-current">Instagram</a></div></div>
        </div>
        <a href={st.tgContact} target="_blank" rel="noreferrer" className="group grid h-80 place-items-center overflow-hidden rounded-xl border border-neutral-200 p-8 text-center dark:border-line">
          <div><p className="font-display text-5xl transition group-hover:scale-105">{t('Заказать в Telegram')}</p><p className="mx-auto mt-2 max-w-xs text-sm text-ash">{t('Напишите нам — поможем с размером и оформим заказ')}</p></div>
        </a>
      </section>
    </>
  )
}
