import { t } from '../i18n'
// Все цены на сайте хранятся и показываются в сумах: 2 020 000 сум
export const money = (n) => `${Math.round(+n || 0).toLocaleString('ru-RU')} ${t('сум')}`
