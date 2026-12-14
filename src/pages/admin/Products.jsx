import { useState } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useStore } from '../../context/Store'
import { categories } from '../../db/products'
import { money } from '../../lib/money'

const empty = { name: '', price: '', category: 'Худи', stock: 20, material: '', description: '', badge: '', cargo: true, sizes: 'M, L, XL, 2XL', colors: [{ name: 'Чёрный', hex: '#111111', img: '' }] }
export default function Products() {
  const { products, setProducts } = useStore()
  const [edit, setEdit] = useState(null)
  const open = (p) => setEdit(p ? { ...p, sizes: p.sizes.join(', ') } : empty)
  const save = (e) => {
    e.preventDefault()
    const colors = edit.colors.filter((c) => c.img)
    if (!colors.length) return alert('Добавьте хотя бы одно фото товара')
    const p = { ...edit, price: +edit.price, stock: +edit.stock, colors, img: colors[0].img, sizes: edit.sizes.split(',').map((s) => s.trim()).filter(Boolean) }
    setProducts((l) => (p.id ? l.map((x) => (x.id === p.id ? p : x)) : [...l, { ...p, id: Date.now() }]))
    setEdit(null)
  }
  const setColor = (i, patch) => setEdit({ ...edit, colors: edit.colors.map((c, k) => (k === i ? { ...c, ...patch } : c)) })
  const onFile = (i, f) => { const r = new FileReader(); r.onload = () => setColor(i, { img: r.result }); r.readAsDataURL(f) }
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="font-display text-5xl">Товары</h1><button onClick={() => open(null)} className="btn-main"><Plus size={16} />Добавить товар</button></div>
      <div className="card mt-6 overflow-x-auto bg-white dark:bg-black"><table className="w-full min-w-[640px] text-sm">
        <thead className="text-left text-ash"><tr><th className="p-3">Товар</th><th>Категория</th><th>Цена</th><th>Цвета</th><th>Склад</th><th /></tr></thead>
        <tbody>{products.map((p) => (
          <tr key={p.id} className="border-t border-neutral-200 dark:border-line">
            <td className="flex items-center gap-3 p-3"><img src={p.img} alt="" className="h-12 w-10 rounded object-cover" />{p.name}</td>
            <td>{p.category}</td><td>{money(p.price)}{p.cargo && ' + карго'}</td><td>{p.colors.map((c) => c.name).join(', ')}</td><td>{p.stock}</td>
            <td className="space-x-3 pr-3 text-right"><button onClick={() => open(p)} aria-label="Изменить"><Pencil size={16} /></button><button onClick={() => confirm('Удалить товар?') && setProducts((l) => l.filter((x) => x.id !== p.id))} aria-label="Удалить"><Trash2 size={16} /></button></td>
          </tr>))}</tbody></table></div>
      {edit && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/60 p-4" onClick={() => setEdit(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="card w-full max-w-lg space-y-3 bg-white p-6 dark:bg-black">
            <h2 className="font-display text-3xl">{edit.id ? 'Изменить товар' : 'Новый товар'}</h2>
            <input required className="input" placeholder="Название (например SP5DER Худи)" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            <div className="grid grid-cols-3 gap-2"><input required type="number" min={0} className="input" placeholder="Цена, сум (например 2020000)" step={1000} value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /><input type="number" min={0} className="input" placeholder="Склад" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: e.target.value })} /><input className="input" placeholder="Бейдж NEW/HOT" value={edit.badge || ''} onChange={(e) => setEdit({ ...edit, badge: e.target.value })} /></div>
            <select className="input" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
            <input className="input" placeholder="Материал" value={edit.material} onChange={(e) => setEdit({ ...edit, material: e.target.value })} />
            <input className="input" placeholder="Размеры через запятую (M, L, XL, 2XL) или ONE SIZE" value={edit.sizes} onChange={(e) => setEdit({ ...edit, sizes: e.target.value })} />
            <textarea className="input" rows={3} placeholder="Описание" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.cargo} onChange={(e) => setEdit({ ...edit, cargo: e.target.checked })} />Цена + карго</label>
            <div className="space-y-2"><p className="text-sm font-medium">Цвета и фото <span className="font-normal text-ash">(у кого нет второго цвета — оставьте один)</span></p>
              {edit.colors.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  {c.img ? <img src={c.img} alt="" className="h-12 w-10 rounded object-cover" /> : <span className="grid h-12 w-10 place-items-center rounded bg-neutral-200 text-[10px] dark:bg-neutral-800">нет</span>}
                  <input className="input" placeholder="Цвет" value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} />
                  <input type="color" value={c.hex} onChange={(e) => setColor(i, { hex: e.target.value })} className="h-9 w-10 shrink-0" />
                  <label className="btn-ghost shrink-0 cursor-pointer px-3 py-2 text-xs">Фото<input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && onFile(i, e.target.files[0])} /></label>
                  {edit.colors.length > 1 && <button type="button" onClick={() => setEdit({ ...edit, colors: edit.colors.filter((_, k) => k !== i) })}><X size={16} /></button>}
                </div>))}
              <button type="button" onClick={() => setEdit({ ...edit, colors: [...edit.colors, { name: '', hex: '#a3a3a3', img: '' }] })} className="text-sm underline">+ Добавить цвет</button>
            </div>
            <div className="flex gap-2"><button className="btn-main flex-1">Сохранить</button><button type="button" onClick={() => setEdit(null)} className="btn-ghost">Отмена</button></div>
          </form>
        </div>)}
    </>
  )
}
