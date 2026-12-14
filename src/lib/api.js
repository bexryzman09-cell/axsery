const BASE = import.meta.env.VITE_API_URL || ''
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('ax_token')
  const res = await fetch(`${BASE}/api${path}`, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Сервер недоступен. Запустите server (npm run dev в папке server).'), data)
  return data
}
