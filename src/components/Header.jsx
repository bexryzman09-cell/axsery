import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../context/Store'
import { t, LANGS } from '../i18n'
import NotificationBell from './NotificationBell'

export default function Header() {
  const { cart, wish, theme, setTheme, user, lang, setLang, online } = useStore()
  const links = [['/', t('Главная')], ['/shop', t('Магазин')], ['/collections', t('Коллекции')], ['/shop?sale=1', 'Sale'], ['/about', t('О нас')], ['/support', t('Поддержка')]]
  const [open, setOpen] = useState(false), [q, setQ] = useState('')
  const nav = useNavigate()
  const count = cart.reduce((s, i) => s + i.qty, 0)
  const dot = 'absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-black px-1 text-[10px] text-white dark:bg-white dark:text-black'
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/85 backdrop-blur dark:border-line dark:bg-black/80">
      {!online && <div className="bg-red-700 py-1.5 text-center text-xs text-white">{t('Сервер не запущен: запустите папку server — без него не работают вход, заказы и чат')}</div>}
      <div className="container-x flex h-14 items-center gap-4 sm:h-16 sm:gap-5">
        <button className="-ml-1 p-1 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        <Link to="/" className="font-display text-2xl tracking-wide sm:text-3xl">AXSERY</Link>
        <nav className="hidden flex-1 gap-5 text-sm lg:flex">
          {links.map(([to, l]) => <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'underline underline-offset-8' : 'opacity-70 hover:opacity-100')}>{l}</NavLink>)}
        </nav>
        <form onSubmit={(e) => { e.preventDefault(); nav(`/shop?q=${q}`) }} className="ml-auto hidden items-center gap-2 border-b border-neutral-300 dark:border-line xl:flex">
          <Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Поиск')} className="w-28 bg-transparent py-1 text-sm outline-none" />
        </form>
        <div className="ml-auto flex items-center gap-4 xl:ml-0">
          <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language" className="bg-transparent text-sm outline-none">{LANGS.map(([v, l]) => <option key={v} value={v} className="text-black">{l}</option>)}</select>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Theme">{theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
          {user && <NotificationBell />}
          <Link to="/wishlist" className="relative hidden lg:block"><Heart size={20} />{wish.length > 0 && <b className={dot}>{wish.length}</b>}</Link>
          <Link to={user ? '/account' : '/login'} className="hidden items-center gap-1 text-sm lg:flex">
            {user?.avatar ? <img src={user.avatar} alt="" className="h-6 w-6 rounded-full object-cover" /> : <User size={20} />}
            <span className="hidden xl:inline">{user ? user.name : t('Войти')}</span></Link>
          <Link to="/cart" className="relative hidden lg:block"><ShoppingBag size={20} />{count > 0 && <b className={dot}>{count}</b>}</Link>
        </div>
      </div>
      {open && <nav className="container-x flex flex-col gap-1 pb-4 text-base lg:hidden [&>a]:py-2">{links.map(([to, l]) => <Link key={to} to={to} onClick={() => setOpen(false)}>{l}</Link>)}
        {user && user.role !== 'user' && <Link to="/admin" onClick={() => setOpen(false)}>{t('Панель управления')}</Link>}</nav>}
    </header>
  )
}
