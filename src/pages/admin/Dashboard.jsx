import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useStore } from '../../context/Store'
import { money } from '../../lib/money'

const demo = [['Янв', 40], ['Фев', 62], ['Мар', 55], ['Апр', 90], ['Май', 84], ['Июн', 130]].map(([m, v]) => ({ m, v: v * 1000 }))
export default function Dashboard() {
  const { orders, products } = useStore()
  const revenue = orders.reduce((s, o) => s + o.total, 0)
  const stats = [['Заказы', orders.length], ['Товары', products.length], ['Выручка', money(revenue)], ['На складе', products.reduce((s, p) => s + +p.stock, 0)]]
  return (
    <>
      <h1 className="font-display text-5xl">Дашборд</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([t, v]) => <div key={t} className="card bg-white p-5 dark:bg-black"><p className="text-sm text-ash">{t}</p><p className="mt-2 font-display text-4xl">{v}</p></div>)}
      </div>
      <div className="card mt-6 h-80 bg-white p-5 dark:bg-black">
        <p className="mb-4 text-sm">Продажи за полгода</p>
        <ResponsiveContainer width="100%" height="85%">
          <AreaChart data={demo}><XAxis dataKey="m" stroke="#8a8a8a" fontSize={12} /><YAxis stroke="#8a8a8a" fontSize={12} /><Tooltip /><Area dataKey="v" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.15} strokeWidth={2} /></AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="card mt-6 bg-white p-5 dark:bg-black">
        <p className="text-sm">Последние заказы</p>
        {orders.slice(0, 5).map((o) => <div key={o.id} className="flex justify-between border-t border-neutral-200 py-3 text-sm dark:border-line"><span>#{o.id} · {o.customer.name}</span><span>${o.total}</span><span>{o.status}</span></div>)}
        {!orders.length && <p className="mt-3 text-sm text-ash">Заказов пока нет — оформите тестовый заказ в корзине.</p>}
      </div>
    </>
  )
}
