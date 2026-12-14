import { useState } from 'react'
import { useStore } from '../../context/Store'
import { money } from '../../lib/money'
const ST = [['Pending', 'Принят'], ['Processing', 'Собирается'], ['Shipped', 'В пути'], ['Delivered', 'Доставлен'], ['Cancelled', 'Отменён']]
export default function Orders() {
  const { orders, setOrderStatus } = useStore()
  const [f, setF] = useState('')
  const list = orders.filter((o) => !f || o.status === f)
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-5xl">Заказы</h1>
        <select className="input w-auto" value={f} onChange={(e) => setF(e.target.value)}><option value="">Все ({orders.length})</option>{ST.map(([v, l]) => <option key={v} value={v}>{l} ({orders.filter((o) => o.status === v).length})</option>)}</select></div>
      <p className="mt-2 text-sm text-ash">При смене статуса покупатель сразу получает уведомление.</p>
      {!list.length && <p className="mt-6 text-ash">Заказов нет.</p>}
      <div className="mt-6 space-y-3">{list.map((o) => (
        <div key={o.id} className="card bg-white p-5 text-sm dark:bg-black">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p><b>#{o.id}</b> · {new Date(o.date).toLocaleString('ru')} · {o.customer.name}, {o.customer.phone} · {o.email}</p>
            <select value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value)} className="input w-auto">{ST.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </div>
          <p className="mt-2 text-ash">{o.customer.address}{o.customer.comment && ` · «${o.customer.comment}»`} · оплата: {o.customer.pay}</p>
          <p className="mt-2">{o.items.map((i) => `${i.name} (${i.size}) ×${i.qty}`).join(', ')}</p>
          <p className="mt-1">Сумма {money(o.subtotal)} − скидка {money(o.discount)} = <b>{money(o.total)}</b> + карго {o.discounts?.length > 0 && <span className="text-ash">({o.discounts.map((x) => `${x[0]} ${x[1]}%`).join(', ')})</span>}</p>
        </div>))}
      </div>
    </>
  )
}
