import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell } from 'lucide-react'
import { useStore } from '../context/Store'
import { t } from '../i18n'

export default function NotificationBell() {
  const { notes, readNotes } = useStore()
  const [open, setOpen] = useState(false)
  const unread = notes.filter((n) => !n.read).length
  return (
    <div className="relative">
      <button onClick={() => { setOpen(!open); if (!open && unread) readNotes() }} className="relative" aria-label={t('Уведомления')}>
        <Bell size={20} />{unread > 0 && <b className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] text-white">{unread}</b>}
      </button>
      <AnimatePresence>{open && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="absolute right-0 top-9 w-80 rounded-xl border border-neutral-200 bg-white p-2 shadow-2xl dark:border-line dark:bg-neutral-950">
          <p className="px-2 py-1 text-sm font-medium">{t('Уведомления')}</p>
          <div className="max-h-96 overflow-y-auto">{notes.length ? notes.map((n) => (
            <Link key={n.id} to={n.link} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-900">
              <p>{t(n.text)}</p><p className="text-xs text-ash">{new Date(n.date).toLocaleString()}</p></Link>
          )) : <p className="px-2 py-4 text-sm text-ash">{t('Пока нет уведомлений')}</p>}</div>
        </motion.div>)}</AnimatePresence>
    </div>
  )
}
