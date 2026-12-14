import { useStore } from '../context/Store'
import ProductCard from '../components/ProductCard'
import { t } from '../i18n'
export default function WishlistPage() {
  const { products, wish } = useStore()
  const list = products.filter((p) => wish.includes(p.id))
  return (
    <div className="container-x py-12">
      <h1 className="font-display text-5xl">{t('Избранное')}</h1>
      {list.length ? <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="mt-6 text-ash">{t('Нажмите ♡ на товаре, чтобы сохранить его здесь.')}</p>}
    </div>
  )
}
