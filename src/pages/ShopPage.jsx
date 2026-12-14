import { useSearchParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useStore } from '../context/Store'
import { categories } from '../db/products'
import ProductCard from '../components/ProductCard'
import { t } from '../i18n'

export default function ShopPage() {
  const { products } = useStore()
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('new')
  const cat = params.get('cat') || '', q = (params.get('q') || '').toLowerCase(), sale = params.get('sale')
  const list = useMemo(() => {
    let l = products.filter((p) => (!cat || p.category === cat) && p.name.toLowerCase().includes(q) && (!sale || p.old))
    if (sort === 'asc') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'desc') l = [...l].sort((a, b) => b.price - a.price)
    return l
  }, [products, cat, q, sale, sort])
  return (
    <div className="container-x py-12">
      <h1 className="font-display text-5xl">{cat ? t(cat) : t('Все товары')}</h1>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {['', ...categories].map((c) => (
          <button key={c} onClick={() => setParams(c ? { cat: c } : {})} className={`rounded-full border px-4 py-1.5 text-sm ${cat === c ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-neutral-300 dark:border-line'}`}>{c ? t(c) : t('Все')}</button>
        ))}
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input ml-auto w-auto">
          <option value="new">{t('Новые')}</option><option value="asc">{t('Дешевле')}</option><option value="desc">{t('Дороже')}</option>
        </select>
      </div>
      {list.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : <p className="mt-16 text-ash">{t('Ничего не найдено. Сбросьте фильтры или измените запрос.')}</p>}
    </div>
  )
}
