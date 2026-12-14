import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { faq } from '../db/products'
import { useStore } from '../context/Store'
import { api } from '../lib/api'
import { t } from '../i18n'
import ChatBox from '../components/ChatBox'

export default function SupportPage() {
  const { user } = useStore()
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(0), [list, setList] = useState([]), [f, setF] = useState({ subject: '', text: '' }), [err, setErr] = useState('')
  const active = params.get('chat')
  const load = () => user && api('/tickets').then(setList).catch(() => {})
  useEffect(() => { load(); const i = setInterval(load, 8000); return () => clearInterval(i) }, [user?.id]) // eslint-disable-line
  const create = async (e) => { e.preventDefault(); setErr(''); try { const tk = await api('/tickets', { method: 'POST', body: f }); setF({ subject: '', text: '' }); load(); setParams({ chat: tk.id }) } catch (x) { setErr(t(x.message)) } }
  return (
    <div className="container-x py-12">
      <h1 className="font-display text-6xl">{t('Поддержка')}</h1>
      <p className="mt-2 text-ash">{t('Напишите нам — сообщение сразу получат 3 оператора, первый ответивший продолжит чат с вами.')}</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        {!user ? <div className="card p-8 lg:col-span-2"><p>{t('Чтобы написать в поддержку и видеть ответы, войдите в аккаунт.')}</p><Link to="/login?next=/support" className="btn-main mt-4">{t('Войти')}</Link></div> : <>
          <aside className="space-y-2">
            <button onClick={() => setParams({})} className="btn-main w-full"><Plus size={16} />{t('Новое обращение')}</button>
            {list.map((c) => <button key={c.id} onClick={() => setParams({ chat: c.id })} className={`card block w-full p-3 text-left text-sm ${active === c.id ? 'border-black dark:border-white' : ''}`}>
              <p className="flex justify-between font-medium">{c.subject}{c.unread > 0 && <b className="rounded-full bg-red-600 px-2 text-xs text-white">{c.unread}</b>}</p>
              <p className="truncate text-xs text-ash">{c.last?.text}</p>
              <p className="text-[11px] text-ash">{{ new: t('Ждёт оператора'), taken: t('В работе'), closed: t('Закрыт') }[c.status]}</p></button>)}
          </aside>
          <div className="card h-[72vh] min-h-[420px] overflow-hidden lg:h-[560px]">
            {active ? <ChatBox id={active} onChange={load} /> : (
              <form onSubmit={create} className="space-y-3 p-6">
                <p className="font-display text-3xl">{t('Новое обращение')}</p>
                <input className="input" placeholder={t('Тема (необязательно)')} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} />
                <textarea required rows={6} className="input" placeholder={t('Опишите вопрос')} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} />
                {err && <p className="text-sm text-red-500">{err}</p>}
                <button className="btn-main">{t('Отправить')}</button>
              </form>)}
          </div></>}
      </div>
      <h2 className="mt-16 font-display text-4xl">{t('Частые вопросы')}</h2>
      <div className="mt-4 max-w-3xl divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-line dark:border-line">{faq.map(([q, a], i) => (
        <div key={q}><button onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between py-4 text-left">{t(q)}<Plus size={16} className={`transition ${open === i ? 'rotate-45' : ''}`} /></button>
          <AnimatePresence>{open === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-4 text-ash">{t(a)}</motion.p>}</AnimatePresence></div>))}
      </div>
    </div>
  )
}
