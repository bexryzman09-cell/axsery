import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useStore } from '../../context/Store'
const gen = () => 'AX' + Math.random().toString(36).slice(2, 8).toUpperCase()
export default function Coupons() {
  const { coupons, setCoupons, users, updateUser } = useStore()
  const [f, setF] = useState({ code: gen(), pct: 10, limit: 0, expires: '' }), [err, setErr] = useState('')
  const [mass, setMass] = useState({ pct: 10, who: 'all' }), [msg, setMsg] = useState('')
  const add = (e) => {
    e.preventDefault()
    if (coupons.some((c) => c.code.toUpperCase() === f.code.toUpperCase())) return setErr('Такой код уже есть')
    setCoupons([{ ...f, code: f.code.toUpperCase(), pct: +f.pct, limit: +f.limit, uses: 0, active: true }, ...coupons]); setF({ code: gen(), pct: 10, limit: 0, expires: '' }); setErr('')
  }
  const giveAll = (e) => {
    e.preventDefault()
    const target = users.filter((u) => u.role === 'user')
    target.forEach((u) => updateUser(u.id, { discount: +mass.pct }))
    setMsg(`Скидка ${mass.pct}% выдана: ${target.length} польз.`)
  }
  const upd = (code, patch) => setCoupons(coupons.map((c) => (c.code === code ? { ...c, ...patch } : c)))
  return (
    <>
      <h1 className="font-display text-5xl">Скидки и промокоды</h1>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <form onSubmit={add} className="card space-y-3 bg-white p-6 dark:bg-black">
          <p className="font-medium">Новый промокод</p>
          <div className="flex gap-2"><input required className="input" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /><button type="button" onClick={() => setF({ ...f, code: gen() })} className="btn-ghost">Сгенерировать</button></div>
          <div className="grid grid-cols-3 gap-2 text-xs"><label>Скидка %<input type="number" min={1} max={90} className="input mt-1" value={f.pct} onChange={(e) => setF({ ...f, pct: e.target.value })} /></label><label>Лимит (0 = ∞)<input type="number" min={0} className="input mt-1" value={f.limit} onChange={(e) => setF({ ...f, limit: e.target.value })} /></label><label>Действует до<input type="date" className="input mt-1" value={f.expires} onChange={(e) => setF({ ...f, expires: e.target.value })} /></label></div>
          {err && <p className="text-sm text-red-500">{err}</p>}
          <button className="btn-main w-full">Создать промокод</button>
        </form>
        <form onSubmit={giveAll} className="card space-y-3 bg-white p-6 dark:bg-black">
          <p className="font-medium">Выдать личную скидку пользователям</p>
          <select className="input" value={mass.who} onChange={(e) => setMass({ ...mass, who: e.target.value })}><option value="all">Всем покупателям ({users.filter((u) => u.role === 'user').length})</option></select>
          <select className="input" value={mass.pct} onChange={(e) => setMass({ ...mass, pct: e.target.value })}>{[0, 5, 10, 15, 20, 30, 50].map((n) => <option key={n} value={n}>{n ? `${n}%` : 'Убрать скидку (0%)'}</option>)}</select>
          <button className="btn-main w-full">Выдать скидку</button>
          {msg && <p className="text-sm">{msg}</p>}
          <p className="text-xs text-ash">Выдать скидку одному человеку можно в разделе «Пользователи».</p>
        </form>
      </div>
      <div className="card mt-6 overflow-x-auto bg-white dark:bg-black"><table className="w-full min-w-[640px] text-sm">
        <thead className="text-left text-ash"><tr><th className="p-3">Код</th><th>Скидка</th><th>Использован</th><th>До</th><th>Активен</th><th /></tr></thead>
        <tbody>{coupons.map((c) => { const exp = c.expires && new Date(c.expires) < new Date(); return (
          <tr key={c.code} className="border-t border-neutral-200 dark:border-line"><td className="p-3 font-mono">{c.code}</td><td>{c.pct}%</td><td>{c.uses}{c.limit ? ` / ${c.limit}` : ''}</td><td className={exp ? 'text-red-500' : ''}>{c.expires ? new Date(c.expires).toLocaleDateString('ru') : '—'}</td>
            <td><input type="checkbox" checked={c.active} onChange={(e) => upd(c.code, { active: e.target.checked })} /></td>
            <td className="pr-3 text-right"><button onClick={() => confirm(`Удалить ${c.code}?`) && setCoupons(coupons.filter((x) => x.code !== c.code))}><Trash2 size={16} /></button></td></tr>) })}</tbody></table></div>
    </>
  )
}
