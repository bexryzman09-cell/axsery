import { useEffect, useState } from 'react'
// Показываем все цвета; тот, у которого фото не загрузилось, убираем
export function useColors(p) {
  const [bad, setBad] = useState([])
  useEffect(() => {
    let alive = true
    p.colors.forEach((c) => { const i = new Image(); i.onerror = () => alive && setBad((b) => [...b, c.img]); i.src = c.img })
    return () => { alive = false }
  }, [p.id]) // eslint-disable-line
  const ok = p.colors.filter((c) => !bad.includes(c.img))
  return ok.length ? ok : p.colors.slice(0, 1)
}
// индекс цвета: выбор пользователя или по теме сайта (светлая тема -> светлый цвет)
export const pickIndex = (pick, colors, theme) => Math.min(pick ?? (theme === 'light' && colors.length > 1 ? 1 : 0), colors.length - 1)
