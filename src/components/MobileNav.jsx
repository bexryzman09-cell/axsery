import { NavLink } from 'react-router-dom'
import { Heart, Home, Search, ShoppingBag, User } from 'lucide-react'
import { useStore } from '../context/Store'
import { t } from '../i18n'

export default function MobileNav() {
  const { cart, wish, user } = useStore()
  const count = cart.reduce((s, i) => s + i.qty, 0)
  const items = [['/', Home, t('Главная'), 0], ['/shop', Search, t('Магазин'), 0], ['/wishlist', Heart, t('Избранное'), wish.length], ['/cart', ShoppingBag, t('Корзина'), count], [user ? '/account' : '/login', User, user ? t('Профиль') : t('Войти'), 0]]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-line dark:bg-black/95 lg:hidden">
      {items.map(([to, I, label, n]) => (
        <NavLink key={label} to={to} end className={({ isActive }) => `relative flex h-14 flex-col items-center justify-center gap-0.5 text-[10px] ${isActive ? '' : 'text-ash'}`}>
          <I size={20} />{label}
          {n > 0 && <b className="absolute right-[calc(50%-20px)] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-black px-1 text-[9px] text-white dark:bg-white dark:text-black">{n}</b>}
        </NavLink>))}
    </nav>
  )
}
