import { useEffect, useState } from 'react'
import { useStore } from '../../context/Store'
import { api } from '../../lib/api'
import ChatBox from '../../components/ChatBox'

export default function SupportDesk() {
  const { user } = useStore()
  const [list, setList] = useState([]), [active, setActive] = useState(null), [filter, setFilter] = useState('new')
  const load = () => api('/tickets').then(setList).catch(() => {})
  useEffect(() => { load(); const i = setInterval(load, 4000); return () => clearInterval(i) }, [])
  const groups = { new: list.filter((c) => c.status === 'new'), mine: list.filter((c) => c.agentId === user.id && c.status !== 'closed'), others: list.filter((c) => c.agentId && c.agentId !== user.id && c.status !== 'closed'), closed: list.filter((c) => c.status === 'closed') }
  const names = { new: 'Новые', mine: 'Мои', others: 'У других', closed: 'Закрытые' }
  return (
    <>
      <h1 className="font-display text-5xl">Чаты поддержки</h1>
      <p className="mt-2 text-sm text-ash">Новое обращение видят все операторы. Кто ответит первым — тот и ведёт чат дальше, у остальных он станет «У других».</p>
      <div className="mt-6 grid gap-4 lg:grid-cols-[300px_1fr]">
        <aside>
          <div className="flex gap-1">{Object.keys(groups).map((k) => <button key={k} onClick={() => setFilter(k)} className={`flex-1 rounded-md px-2 py-1.5 text-xs ${filter === k ? 'bg-black text-white dark:bg-white dark:text-black' : 'bg-white dark:bg-black'}`}>{names[k]} {groups[k].length}</button>)}</div>
          <div className="mt-3 space-y-2">{groups[filter].map((c) => (
            <button key={c.id} onClick={() => setActive(c.id)} className={`card block w-full bg-white p-3 text-left text-sm dark:bg-black ${active === c.id ? 'border-black dark:border-white' : ''}`}>
              <p className="flex justify-between font-medium">{c.subject}{c.unread > 0 && <b className="rounded-full bg-red-600 px-2 text-xs text-white">{c.unread}</b>}</p>
              <p className="text-xs text-ash">{c.userName}{c.agentName && ` · ведёт ${c.agentName}`}</p>
              <p className="truncate text-xs text-ash">{c.last?.text}</p></button>))}
            {!groups[filter].length && <p className="p-3 text-sm text-ash">Пусто</p>}
          </div>
        </aside>
        <div className="card h-[72vh] min-h-[420px] overflow-hidden lg:h-[620px] bg-white dark:bg-black">{active ? <ChatBox id={active} onChange={load} /> : <p className="grid h-full place-items-center text-sm text-ash">Выберите чат слева</p>}</div>
      </div>
    </>
  )
}
