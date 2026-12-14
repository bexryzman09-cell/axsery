import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { collections } from '../db/products'
import { t } from '../i18n'
export default function CollectionsPage() {
  return (
    <div className="container-x py-12">
      <h1 className="font-display text-6xl">{t('Коллекции')}</h1>
      <p className="mt-3 max-w-prose text-ash">{t('Четыре истории, из которых состоит AXSERY. Нажмите на коллекцию, чтобы увидеть её вещи.')}</p>
      <div className="mt-10 space-y-6">{collections.map((c, i) => (
        <motion.div key={c.slug} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <Link to={`/shop?cat=${c.cat}`} className={`group grid overflow-hidden rounded-2xl border border-neutral-200 dark:border-line md:grid-cols-2 ${i % 2 ? 'md:[&>img]:order-2' : ''}`}>
            <img src={c.img} alt={c.title} className="h-80 w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="flex flex-col justify-center p-10"><h2 className="font-display text-5xl">{c.title}</h2><p className="mt-3 text-ash">{t(c.text)}</p><span className="mt-6 text-sm underline underline-offset-4">{t('Смотреть вещи')}</span></div>
          </Link>
        </motion.div>))}
      </div>
    </div>
  )
}
