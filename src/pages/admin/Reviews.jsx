import { Trash2 } from 'lucide-react'
import { useStore } from '../../context/Store'
export default function Reviews() {
  const { reviews, removeReview, products } = useStore()
  const all = Object.entries(reviews).flatMap(([id, l]) => l.map((r, i) => ({ ...r, id, i, p: products.find((x) => String(x.id) === id) })))
  return (
    <>
      <h1 className="font-display text-5xl">Отзывы <span className="text-ash">{all.length}</span></h1>
      {!all.length && <p className="mt-6 text-ash">Покупатели ещё не оставляли отзывов.</p>}
      <div className="mt-6 space-y-3">{all.map((r) => (
        <div key={r.id + r.i} className="card flex gap-4 bg-white p-4 text-sm dark:bg-black">
          {r.p && <img src={r.p.img} alt="" className="h-16 w-14 rounded object-cover" />}
          <div className="flex-1"><p className="font-medium">{r.name} {'★'.repeat(r.rating)} <span className="text-ash">· {r.p?.name}</span></p><p className="mt-1 text-ash">{r.text}</p></div>
          <button onClick={() => removeReview(r.id, r.i)} title="Удалить отзыв"><Trash2 size={16} /></button>
        </div>))}
      </div>
    </>
  )
}
