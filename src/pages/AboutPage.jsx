import { t } from '../i18n'
export default function AboutPage() {
  return (
    <div className="container-x grid gap-10 py-16 md:grid-cols-2">
      <h1 className="font-display text-6xl leading-none">{t('Одежда как личная легенда')}</h1>
      <p className="max-w-prose text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">{t('AXSERY — streetwear бренд из Ташкента. Мы соединяем античную скульптуру и уличный крой: плотный хлопок, тёмная палитра, лимитированные дропы.')}</p>
    </div>
  )
}
