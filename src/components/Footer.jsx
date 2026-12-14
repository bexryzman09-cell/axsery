import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Instagram, Send, Youtube } from 'lucide-react'
import { t } from '../i18n'
import { useStore } from '../context/Store'
export default function Footer() {
  const [ok, setOk] = useState(false)
  const { settings: st } = useStore()
  const cols = [[t('Магазин'), [['/shop', t('Все товары')], ['/collections', t('Коллекции')], ['/shop?sale=1', 'Sale'], ['/wishlist', t('Избранное')]]],
    [t('Помощь'), [['/support', t('Доставка и возврат')], ['/support', t('Чат с поддержкой')], ['/account', t('Личный кабинет')]]],
    [t('Бренд'), [['/about', t('О нас')], ['/admin', t('Панель управления')]]]]
  return (
    <footer className="mt-24 border-t border-neutral-200 py-14 dark:border-line">
      <div className="container-x grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2"><p className="font-display text-4xl">AXSERY</p><p className="mt-2 max-w-xs text-sm text-ash">{t('Streetwear с античной графикой. Ташкент, Узбекистан.')}</p>
          {ok ? <p className="mt-5 text-sm">{t('Вы подписаны на новости')}</p> : <form onSubmit={(e) => { e.preventDefault(); setOk(true) }} className="mt-5 flex max-w-xs gap-2"><input required type="email" placeholder={t('Email для новостей')} className="input" /><button className="btn-main">OK</button></form>}
          <div className="mt-5 flex gap-4">{[[Instagram, st.instagram], [Send, st.tgChannel]].map(([I, h]) => <a key={h} href={h} target="_blank" rel="noreferrer" aria-label={h}><I size={20} /></a>)}</div></div>
        {cols.map(([c, l]) => <div key={c}><p className="text-sm font-medium">{c}</p><ul className="mt-3 space-y-2 text-sm text-ash">{l.map(([to, x]) => <li key={x}><Link to={to} className="hover:text-current">{x}</Link></li>)}</ul></div>)}
      </div>
      <p className="container-x mt-10 text-xs text-ash">© {new Date().getFullYear()} AXSERY. {t('Все права защищены.')}</p>
    </footer>
  )
}
