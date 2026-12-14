import { Fragment, useState } from 'react'
import { Ban, Trash2 } from 'lucide-react'
import { useStore } from '../../context/Store'
import { money } from '../../lib/money'
export default function Users() {
  const { users, updateUser, deleteUser, orders, user: me } = useStore()
  const [q, setQ] = useState(''), [open, setOpen] = useState(null)
  const list = users.filter((u) => (u.name + u.email + u.login + (u.phone || '')).toLowerCase().includes(q.toLowerCase()))
  const stat = (id) => { const o = orders.filter((x) => x.userId === id); return { o, n: o.length, spent: o.filter((x) => x.status !== 'Cancelled').reduce((s, x) => s + x.total, 0) } }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-5xl">Пользователи <span className="text-ash">{users.length}</span></h1><input className="input w-72" placeholder="Поиск: имя, логин, почта, телефон" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="card mt-6 overflow-x-auto bg-white dark:bg-black"><table className="w-full min-w-[900px] text-sm">
        <thead className="text-left text-ash"><tr><th className="p-3">Пользователь</th><th>Телефон</th><th>Заказов</th><th>Потратил</th><th>Роль</th><th>Личная скидка</th><th /></tr></thead>
        <tbody>{list.map((u) => { const s = stat(u.id); return (<Fragment key={u.id}>
          <tr className="cursor-pointer border-t border-neutral-200 hover:bg-neutral-50 dark:border-line dark:hover:bg-neutral-900" onClick={() => setOpen(open === u.id ? null : u.id)}>
            <td className="p-3"><p className="font-medium">{u.name} {u.blocked && <span className="text-xs text-red-500">заблокирован</span>} {!u.verified && <span className="text-xs text-ash">почта не подтверждена</span>}</p><p className="text-xs text-ash">@{u.login} · {u.email}{u.google && ' · Google'} · с {new Date(u.date).toLocaleDateString('ru')}</p></td>
            <td>{u.phone || '—'}</td><td>{s.n}</td><td>{money(s.spent)}</td>
            <td onClick={(e) => e.stopPropagation()}><select disabled={u.id === me.id} className="input w-32" value={u.role} onChange={(e) => updateUser(u.id, { role: e.target.value })}><option value="user">Покупатель</option><option value="support">Оператор</option><option value="admin">Админ</option></select></td>
            <td onClick={(e) => e.stopPropagation()}><select className="input w-24" value={u.discount || 0} onChange={(e) => updateUser(u.id, { discount: +e.target.value })}>{[0, 5, 10, 15, 20, 25, 30, 50].map((n) => <option key={n} value={n}>{n}%</option>)}</select></td>
            <td className="space-x-3 pr-3 text-right" onClick={(e) => e.stopPropagation()}>{u.id !== me.id && <>
              <button title={u.blocked ? 'Разблокировать' : 'Заблокировать'} onClick={() => updateUser(u.id, { blocked: !u.blocked })}><Ban size={16} className={u.blocked ? 'text-red-500' : ''} /></button>
              <button title="Удалить" onClick={() => confirm(`Удалить ${u.name}?`) && deleteUser(u.id)}><Trash2 size={16} /></button></>}</td>
          </tr>
          {open === u.id && <tr><td colSpan={7} className="bg-neutral-50 p-4 dark:bg-neutral-900">{s.n ? s.o.map((o) => <p key={o.id} className="py-1">#{o.id} · {new Date(o.date).toLocaleDateString('ru')} · ${o.total} · {o.status} · {o.items.map((i) => i.name).join(', ')}</p>) : <p className="text-ash">Заказов нет</p>}</td></tr>}
        </Fragment>) })}</tbody></table></div>
      <p className="mt-3 text-xs text-ash">Нажмите на строку — увидите заказы. Роль «Оператор» даёт доступ к чатам поддержки и заказам. Личная скидка применяется автоматически, пользователь получает уведомление.</p>
    </>
  )
}
