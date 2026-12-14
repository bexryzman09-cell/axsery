import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { initialProducts } from '../db/products'
import { api } from '../lib/api'
import { lang as initLang, setLangGlobal } from '../i18n'

const Ctx = createContext(null)
const norm = (l) => l.map((p) => ({ ...p, colors: p.colors?.length ? p.colors : [{ name: 'Чёрный', hex: '#111', img: p.img }], sizes: p.sizes || ['M', 'L', 'XL', '2XL'] }))
function usePersist(key, init) {
  const [v, setV] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? init } catch { return init } })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} }, [key, v])
  return [v, setV]
}

export function StoreProvider({ children }) {
  const [products, setProductsS] = useState(initialProducts)
  const [settings, setSettingsS] = useState({ firstOrderPct: 10, deliveryDays: '8–13', tgChannel: 'https://t.me/', instagram: 'https://instagram.com/', tgContact: 'https://t.me/safge1xz4' })
  const [reviews, setReviews] = useState({})
  const [googleClientId, setGid] = useState('')
  const [providers, setProviders] = useState({})
  const [online, setOnline] = useState(true)
  const [cart, setCart] = usePersist('ax_cart', [])
  const [wish, setWish] = usePersist('ax_wish', [])
  const [theme, setTheme] = usePersist('ax_theme', 'dark')
  const [lang, setLangS] = useState(initLang)
  const [user, setUserS] = useState(null)
  const [ready, setReady] = useState(false)
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [coupons, setCouponsS] = useState([])
  const [notes, setNotes] = useState([])
  const [quick, setQuick] = useState(null)

  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark') }, [theme])
  const setLang = (l) => { setLangGlobal(l); setLangS(l) }

  useEffect(() => {
    api('/bootstrap').then((d) => { setProductsS(norm(d.products)); setSettingsS(d.settings); setReviews(d.reviews); setGid(d.googleClientId); setProviders(d.providers || {}) }).catch(() => setOnline(false))
    if (localStorage.getItem('ax_token')) api('/me').then(setUserS).catch(() => localStorage.removeItem('ax_token')).finally(() => setReady(true))
    else setReady(true)
  }, [])

  const staff = user && user.role !== 'user'
  const loadOrders = useCallback(() => user && api(staff ? '/admin/orders' : '/me/orders').then(setOrders).catch(() => {}), [user, staff])
  const loadNotes = useCallback(() => user && api('/me/notifications').then(setNotes).catch(() => {}), [user])
  useEffect(() => {
    if (!user) { setOrders([]); setNotes([]); return }
    loadOrders(); loadNotes()
    if (user.role === 'admin') { api('/admin/users').then(setUsers); api('/admin/coupons').then(setCouponsS) }
    const i = setInterval(loadNotes, 15000); return () => clearInterval(i)
  }, [user?.id, user?.role]) // eslint-disable-line

  const signIn = ({ token, user }) => { localStorage.setItem('ax_token', token); setUserS(user) }
  const logout = () => { localStorage.removeItem('ax_token'); setUserS(null) }
  const updateMe = async (patch) => setUserS(await api('/me', { method: 'PATCH', body: patch }))
  const readNotes = () => { setNotes((n) => n.map((x) => ({ ...x, read: true }))); api('/me/notifications/read', { method: 'POST' }) }

  // админские списки: меняем локально и сохраняем на сервер
  const putter = (setter, path) => (next) => setter((prev) => { const v = typeof next === 'function' ? next(prev) : next; api(path, { method: 'PUT', body: v }).catch((e) => alert(e.message)); return v })
  const setProducts = putter(setProductsS, '/admin/products')
  const setCoupons = putter(setCouponsS, '/admin/coupons')
  const setSettings = putter(setSettingsS, '/admin/settings')
  const updateUser = async (id, patch) => { const u = await api(`/admin/users/${id}`, { method: 'PATCH', body: patch }); setUsers((l) => l.map((x) => (x.id === id ? u : x))) }
  const deleteUser = async (id) => { await api(`/admin/users/${id}`, { method: 'DELETE' }); setUsers((l) => l.filter((x) => x.id !== id)) }
  const setOrderStatus = async (id, status) => { const o = await api(`/admin/orders/${id}`, { method: 'PATCH', body: { status } }); setOrders((l) => l.map((x) => (x.id === id ? o : x))) }
  const addReview = async (id, r) => setReviews(await api(`/reviews/${id}`, { method: 'POST', body: r }))
  const removeReview = async (id, i) => setReviews(await api(`/admin/reviews/${id}/${i}`, { method: 'DELETE' }))

  const addToCart = (p, size, qty = 1, color) => setCart((c) => {
    const key = `${p.id}-${size}-${color?.name || ''}`
    const f = c.find((i) => i.key === key)
    return f ? c.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i)) : [...c, { key, id: p.id, name: p.name, img: color?.img || p.img, color: color?.name, price: p.price, size, qty }]
  })
  const setQty = (key, qty) => setCart((c) => (qty < 1 ? c.filter((i) => i.key !== key) : c.map((i) => (i.key === key ? { ...i, qty } : i))))
  const toggleWish = (id) => setWish((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const placeOrder = async (customer, coupon) => {
    const o = await api('/orders', { method: 'POST', body: { items: cart.map(({ id, size, qty, color }) => ({ id, size, qty, color })), customer, coupon } })
    setCart([]); loadOrders(); loadNotes(); api('/bootstrap').then((d) => setProductsS(norm(d.products))); return o
  }

  return (
    <Ctx.Provider value={{ products, setProducts, settings, setSettings, reviews, addReview, removeReview, googleClientId, providers, online, ready,
      cart, addToCart, setQty, total, wish, toggleWish, placeOrder, theme, setTheme, lang, setLang, quick, setQuick,
      user, signIn, logout, updateMe, orders, loadOrders, setOrderStatus, users, updateUser, deleteUser, coupons, setCoupons, notes, readNotes, loadNotes }}>
      {children}
    </Ctx.Provider>
  )
}
export const useStore = () => useContext(Ctx)
