import { PRICING as P, SERVICES, ADDONS } from '../data/config.js'
import { route } from './geo.js'
export const units = (lug) => lug.reduce((n, l) => n + (l.qty || 1), 0)
/* Works for a draft or a booking. Returns line items and the total, all in KES. */
export function quote(d) {
  const S = SERVICES[d.service]; if (!S) return { lines: [], total: 0, sub: 0 }
  const n = units(d.luggage), lines = [], add = (k, label, note, v) => v && lines.push({ k, label, note, v: Math.round(v / 10) * 10 })
  const km = (a, b) => (a && b ? route(a, b).km : 0), extra = Math.max(0, n - 1) * P.extraBag
  if (S.from === 'addr' && S.to === 'hub' && d.from && d.to) { const k = km(d.from, d.to); add('pickup', 'Pickup', `${k.toFixed(1)} km to vault, ${n} bag${n > 1 ? 's' : ''}`, P.pickupBase + k * P.pickupKm + extra) }
  if (d.service === 'transport' && d.from && d.to) { const k = km(d.from, d.to); add('transport', 'Transportation', `${k.toFixed(1)} km, ${n} bag${n > 1 ? 's' : ''}`, P.transportBase + k * P.transportKm + extra) }
  if (d.service === 'delivery' && d.from && d.to) { const k = km(d.from, d.to); add('delivery', 'Delivery', `${k.toFixed(1)} km from vault`, P.deliveryBase + k * P.deliveryKm + extra) }
  let store = 0
  if (S.days && d.days) { const day = d.luggage.reduce((t, l) => t + P.storageDay[l.size] * (l.qty || 1), 0); store = day * d.days; add('storage', 'Storage', `${d.days} day${d.days > 1 ? 's' : ''} at KES ${day} a day`, store) }
  if (S.then && d.then && d.to) { const k = km(d.to, d.then); add('delivery', 'Delivery', `${k.toFixed(1)} km from vault`, P.deliveryBase + k * P.deliveryKm + extra) }
  if (d.sched?.mode === 'now' && n) add('now', 'Immediate dispatch', 'Within the hour', P.immediate)
  for (const a of ADDONS) if (d.addons?.includes(a.id)) add('addon', a.name, a.per === 'bag' ? `${n} × KES ${a.price}` : 'Per booking', a.per === 'bag' ? a.price * n : a.price)
  const gross = lines.reduce((t, l) => t + l.v, 0)
  const ls = P.longStay.find(([dd]) => S.days && d.days >= dd); if (ls && store) add('disc', 'Long-stay discount', `${ls[1] * 100}% off storage`, -store * ls[1])
  const pr = P.promo[d.promo]; if (pr) add('disc', 'Promo ' + d.promo, `${pr * 100}% off`, -gross * pr)
  const sub = lines.reduce((t, l) => t + l.v, 0); add('fee', 'Service fee', '3%', sub * P.serviceFee); add('tax', 'VAT', '16%', sub * (1 + P.serviceFee) * P.vat)
  return { lines, sub, total: lines.reduce((t, l) => t + l.v, 0) }
}
export const deliveryCharge = (hub, loc, n) => Math.round(((P.deliveryBase + route(hub, loc).km * P.deliveryKm + Math.max(0, n - 1) * P.extraBag) * 1.03 * 1.16) / 10) * 10
