import { useState } from 'react'
import { useStore } from '../../context/Store'
import { initialProducts } from '../../db/products'
export default function Settings() {
  const { settings, setSettings, setProducts } = useStore()
  const [f, setF] = useState(settings), [ok, setOk] = useState(false)
  const fields = [['firstOrderPct', 'Скидка на первый заказ, %'], ['deliveryDays', 'Срок доставки по Узбекистану, дней (например 8–13)'], ['tgChannel', 'Ссылка на Telegram-канал'], ['instagram', 'Ссылка на Instagram'], ['tgContact', 'Ссылка на Telegram для заказов (например https://t.me/safge1xz4)']]
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSettings({ ...f, firstOrderPct: +f.firstOrderPct }); setOk(true) }} className="max-w-lg space-y-4">
      <h1 className="font-display text-5xl">Настройки</h1>
      {fields.map(([k, t]) => <label key={k} className="block text-sm">{t}<input className="input mt-1" value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setOk(false) }} /></label>)}
      <button className="btn-main">{ok ? 'Сохранено ✓' : 'Сохранить настройки'}</button>
      <button type="button" onClick={() => confirm('Вернуть товары к исходным?') && setProducts(initialProducts)} className="btn-ghost ml-2">Сбросить товары</button>
    </form>
  )
}
