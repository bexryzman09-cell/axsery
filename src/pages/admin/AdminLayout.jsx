import { NavLink, Outlet, Link, Navigate } from 'react-router-dom'
import { Headphones, LayoutDashboard, LogOut, MessageSquare, Package, Settings, ShoppingCart, Tag, Users } from 'lucide-react'
import { useStore } from '../../context/Store'
import NotificationBell from '../../components/NotificationBell'

const all = [['/admin', 'Дашборд', LayoutDashboard, 'admin'], ['/admin/support', 'Чаты поддержки', Headphones, 'support'], ['/admin/orders', 'Заказы', ShoppingCart, 'support'], ['/admin/products', 'Товары', Package, 'admin'],
  ['/admin/users', 'Пользователи', Users, 'admin'], ['/admin/coupons', 'Скидки', Tag, 'admin'], ['/admin/reviews', 'Отзывы', MessageSquare, 'support'], ['/admin/settings', 'Настройки', Settings, 'admin']]
export default function AdminLayout() {
  const { user, ready, logout } = useStore()
  if (!ready) return null
  if (!user) return <Navigate to="/login?next=/admin" />
  if (user.role === 'user') return <div className="grid min-h-screen place-items-center"><div className="text-center"><p className="font-display text-4xl">Нет доступа</p><Link to="/" className="btn-main mt-4">На главную</Link></div></div>
  const items = all.filter((i) => user.role === 'admin' || i[3] === 'support')
  return (
    <div className="flex min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-neutral-200 bg-white p-5 dark:border-line dark:bg-black md:flex">
        <Link to="/" className="font-display text-3xl">AXSERY</Link>
        <p className="mt-1 text-xs text-ash">{user.name} · {user.role === 'admin' ? 'Администратор' : 'Оператор'}</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1">{items.map(([to, l, I]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100 dark:hover:bg-neutral-900'}`}><I size={16} />{l}</NavLink>))}
        </nav>
        <button onClick={logout} className="flex items-center gap-3 px-3 py-2 text-sm text-ash"><LogOut size={16} />Выйти</button>
      </aside>
      <div className="flex-1 overflow-x-auto p-6 md:p-10">
        <div className="mb-6 flex items-center gap-4"><nav className="-mx-1 flex flex-1 gap-2 overflow-x-auto px-1 text-sm md:hidden">{items.map(([to, l]) => <NavLink key={to} to={to} end className={({ isActive }) => `shrink-0 rounded-full border px-3 py-1.5 ${isActive ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black' : 'border-neutral-300 dark:border-line'}`}>{l}</NavLink>)}</nav><div className="ml-auto"><NotificationBell /></div></div>
        {user.role !== 'admin' && location.pathname === '/admin' ? <Navigate to="/admin/support" /> : <Outlet />}
      </div>
    </div>
  )
}
