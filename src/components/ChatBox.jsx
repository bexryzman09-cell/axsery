import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { api } from '../lib/api'
import { useStore } from '../context/Store'
import { t } from '../i18n'

export default function ChatBox({ id, onChange }) {
  const { user } = useStore()
  const [chat, setChat] = useState(null), [text, setText] = useState(''), [err, setErr] = useState('')
  const end = useRef(null)
  const load = () => api(`/tickets/${id}`).then(setChat).catch((e) => setErr(t(e.message)))
  useEffect(() => { setChat(null); setErr(''); load(); const i = setInterval(load, 3000); return () => clearInterval(i) }, [id]) // eslint-disable-line
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [chat?.messages.length])
  const send = async (e) => { e.preventDefault(); if (!text.trim()) return; setErr(''); try { setChat(await api(`/tickets/${id}/messages`, { method: 'POST', body: { text } })); setText(''); onChange?.() } catch (x) { setErr(t(x.message)) } }
  const close = async () => { setChat(await api(`/tickets/${id}/close`, { method: 'POST' })); onChange?.() }
  if (!chat) return <div className="grid h-full place-items-center text-sm text-ash">{err || t('Загрузка…')}</div>
  const mine = (m) => (user.id === chat.userId ? m.from === 'user' : m.from === 'agent')
  const lockedForMe = user.id !== chat.userId && chat.agentId && chat.agentId !== user.id && user.role !== 'admin'
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-neutral-200 p-4 dark:border-line">
        <div><p className="font-medium">{chat.subject}</p><p className="text-xs text-ash">{chat.agentName ? t('Ведёт: {n}', { n: chat.agentName }) : t('Ожидает ответа оператора')} · {chat.userName}</p></div>
        {chat.status !== 'closed' && <button onClick={close} className="text-xs underline">{t('Закрыть чат')}</button>}
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {chat.messages.map((m, i) => m.from === 'system' ? <p key={i} className="text-center text-xs text-ash">{t(m.text)}</p> : (
          <div key={i} className={`flex ${mine(m) ? 'justify-end' : ''}`}><div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${mine(m) ? 'bg-black text-white dark:bg-white dark:text-black' : 'bg-neutral-100 dark:bg-neutral-900'}`}>
            {!mine(m) && <p className="text-xs opacity-60">{m.name}</p>}<p className="whitespace-pre-wrap">{m.text}</p><p className="mt-1 text-right text-[10px] opacity-50">{new Date(m.date).toLocaleTimeString().slice(0, 5)}</p></div></div>))}
        <div ref={end} />
      </div>
      {err && <p className="px-4 text-xs text-red-500">{err}</p>}
      {chat.status === 'closed' ? <p className="p-4 text-center text-sm text-ash">{t('Чат закрыт. Создайте новое обращение.')}</p>
        : lockedForMe ? <p className="p-4 text-center text-sm text-ash">{t('Этот чат уже ведёт {n}', { n: chat.agentName })}</p>
        : <form onSubmit={send} className="flex gap-2 border-t border-neutral-200 p-3 dark:border-line"><input className="input" placeholder={t('Сообщение…')} value={text} onChange={(e) => setText(e.target.value)} /><button className="btn-main px-4" aria-label={t('Отправить')}><Send size={16} /></button></form>}
    </div>
  )
}
