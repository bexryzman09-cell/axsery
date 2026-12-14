import dict from './dict'
export let lang = localStorage.getItem('ax_lang') || 'ru'
export const setLangGlobal = (l) => { lang = l; localStorage.setItem('ax_lang', l); document.documentElement.lang = l }
export const LANGS = [['ru', 'RU'], ['en', 'EN'], ['uz', 'UZ']]
// Ключ — русский текст. Нет перевода — показываем русский.
export function t(s, vars) {
  let r = (lang !== 'ru' && dict[s]?.[lang === 'en' ? 0 : 1]) || s
  if (vars) for (const k in vars) r = r.replaceAll(`{${k}}`, vars[k])
  return r
}
