export const kes = (n) => 'KES ' + Math.round(n).toLocaleString('en-KE')
const DAY = 864e5
export const iso = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }
export const addDays = (d, n) => iso(new Date(new Date(d + 'T12:00').getTime() + n * DAY))
export const today = () => iso(new Date())
export const daysBetween = (a, b) => Math.max(1, Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / DAY))
export const dShort = (s) => { if (!s) return ''; const t = today(); if (s === t) return 'Today'; if (s === addDays(t, 1)) return 'Tomorrow'; return new Date(s + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) }
export const dLong = (s) => new Date(s + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const tm = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
export const dt = (t) => dShort(iso(t)) + ', ' + tm(t)
export const ago = (t) => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'Just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago' }
export const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's')
const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const code = (n) => Array.from({ length: n }, () => A[Math.floor(Math.random() * A.length)]).join('')
export const num = (n) => Array.from({ length: n }, (_, i) => Math.floor(Math.random() * (i ? 10 : 9)) + (i ? 0 : 1)).join('')
export const schedText = (b) => b.sched.mode === 'now' ? 'As soon as possible' : dShort(b.sched.date) + ', ' + b.sched.slot
export const phoneOk = (p) => /^(\+?254|0)(7|1)\d{8}$/.test(p.replace(/[\s-]/g, ''))
export const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)
export function readImage(file) {
  return new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej
    r.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('bad image')); im.onload = () => { const k = Math.min(1, 560 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.78)) }; im.src = r.result }
    r.readAsDataURL(file)
  })
}
