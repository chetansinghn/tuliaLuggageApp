import React, { createContext, useContext, useSyncExternalStore, useMemo } from 'react'
import { seed, makeBooking, bag, ME, HME, HANDLERS } from './data/seed.js'
import { STAGES, SERVICES, DEMO_OTP, stagesFor } from './data/config.js'
import { place, FACILITIES } from './data/places.js'
import { route, along, LAT, LNG } from './lib/geo.js'
import { deliveryCharge } from './lib/pricing.js'
import { code, num, today, addDays, plural, kes } from './lib/fmt.js'

const KEY = 'tulia-demo-3'
export const newDraft = (service = null) => ({ service, from: null, to: null, then: null, sched: { mode: 'now', date: today(), slot: '' }, start: today(), end: addDays(today(), 3), days: 3, luggage: [], addons: [], notes: '', promo: '', confirmedPrice: 0 })
const travelMs = (r) => Math.max(24000, Math.min(60000, r.km * 2600)) // compressed demo travel time

export function createStore({ persist = false } = {}) {
  let s = null
  if (persist) try { const j = JSON.parse(sessionStorage.getItem(KEY)); if (j?.v === 3) s = j } catch {}
  s = s || seed()
  const subs = new Set(); let tmr = 0
  const save = () => { if (!persist) return; clearTimeout(tmr); tmr = setTimeout(() => { try { sessionStorage.setItem(KEY, JSON.stringify({ ...s, toast: { c: null, h: null } })) } catch {} }, 400) }
  const act = (fn) => { const d = structuredClone(s); const r = fn(d); s = d; save(); subs.forEach((f) => f()); return r }
  const B = (d, id) => d.bookings.find((b) => b.id === id), J = (d, id) => d.jobs.find((j) => j.id === id)
  const note = (d, who, icon, title, body, bid, cust) => { if (who === 'c' && cust && cust !== ME) return; const n = { id: code(8), icon, title, body, bid, at: Date.now(), read: false }; d.notes[who].unshift(n); if (d.auth[who]) d.toast[who] = n }
  const stage = (b, k) => { b.status = k; b.timeline.push({ s: k, at: Date.now() }) }
  const ev = (b, l, text) => { (l.log = l.log || []).push({ t: text, at: Date.now() }) }
  const first = (b) => HANDLERS[b.handler]?.name.split(' ')[0]
  const A = {
    act, get: () => s, sub: (f) => (subs.add(f), () => subs.delete(f)),
    reset: () => act((d) => { Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, seed()) }),
    // navigation
    push: (w, n, p = {}) => act((d) => { d.nav[w].push({ n, p, k: code(4) }) }),
    pop: (w) => act((d) => { if (d.nav[w].length > 1) d.nav[w].pop() }),
    go: (w, list) => act((d) => { d.nav[w] = (Array.isArray(list) ? list : [list]).map((x) => ({ k: code(4), p: {}, ...(typeof x === 'string' ? { n: x } : x) })) }),
    role: (r) => act((d) => { d.role = r }),
    login: (w, u) => act((d) => { d.auth[w] = true; if (u) Object.assign(d.customers[ME], u); d.nav[w] = [{ n: w === 'c' ? 'home' : 'hdash', p: {}, k: code(4) }] }),
    logout: (w) => act((d) => { d.auth[w] = false; d.nav[w] = [{ n: w === 'c' ? 'login' : 'hlogin', p: {}, k: code(4) }] }),
    draft: (p) => act((d) => { d.draft = { ...(d.draft || newDraft()), ...p } }),
    clearToast: (w) => act((d) => { d.toast[w] = null }),
    readNote: (w, id) => act((d) => d.notes[w].forEach((n) => { if (!id || n.id === id) n.read = true })),
    toggleOnline: () => act((d) => { d.online = !d.online }),
    say: (th, from, text) => act((d) => { (d.threads[th] = d.threads[th] || []).push({ from, text, at: Date.now() }) }),
    // customer
    create(pay) {
      return act((d) => {
        const dr = d.draft, S = SERVICES[dr.service], luggage = dr.luggage.flatMap((l) => Array.from({ length: l.qty || 1 }, () => ({ ...l, qty: 1, key: code(6), st: 'booked' })))
        const b = makeBooking({ service: dr.service, from: dr.from, to: dr.to, then: S.then ? dr.then : null, sched: dr.sched, start: S.days ? dr.start : null, end: S.days ? dr.end : null, days: S.days ? dr.days : 0, luggage, addons: dr.addons, notes: dr.notes, promo: dr.promo, pay })
        stage(b, 'confirmed'); d.bookings.unshift(b); d.jobs.unshift({ id: 'JOB-' + num(4), bid: b.id, kind: 'collect', step: 'offered', handler: HME, at: Date.now() })
        d.last = b.id; d.draft = null
        note(d, 'c', 'booking', 'Booking confirmed', `${b.id} is booked. We are finding your handler.`, b.id)
        if (b.pay.status === 'Paid') note(d, 'c', 'payment', 'Payment received', `${kes(b.pay.amount)} by ${b.pay.method}. Receipt ${b.pay.ref}.`, b.id)
        d.toast.c = null; note(d, 'h', 'job', 'New job assigned', `${b.id}, ${b.from.area}, ${plural(luggage.length, 'bag')}.`, b.id)
        return b.id
      })
    },
    cancel: (id) => act((d) => { const b = B(d, id); stage(b, 'cancelled'); d.jobs.filter((j) => j.bid === id && j.step !== 'done').forEach((j) => { j.step = 'cancelled' }); if (b.pay.status === 'Paid') { b.pay.status = 'Refunded'; note(d, 'c', 'payment', 'Refund sent', `${kes(b.pay.amount)} is on its way back to your ${b.pay.method}.`, id, b.cust) } else b.pay.status = 'Cancelled'; note(d, 'h', 'alert', 'Booking cancelled', `${id} was cancelled by the customer.`, id) }),
    requestDelivery: (id, r) => act((d) => {
      const b = B(d, id); b.dr = { ...r, status: 'requested', at: Date.now() }; b.luggage.forEach((l) => { if (r.keys.includes(l.key)) { l.st = 'requested'; ev(b, l, 'Delivery requested') } })
      if (r.charge) { b.extra = (b.extra || 0) + r.charge }
      d.jobs.unshift({ id: 'JOB-' + num(4), bid: id, kind: 'deliver', step: 'offered', handler: HME, at: Date.now() }); d.last = id
      note(d, 'h', 'job', 'Delivery requested', `${id}: ${plural(r.keys.length, 'bag')} from ${b.to.name} to ${r.loc.name}.`, id); note(d, 'c', 'delivery', 'Delivery requested', `We are assigning a handler for ${id}.`, id, b.cust)
    }),
    collectSelf: (id) => act((d) => { const b = B(d, id); b.luggage.forEach((l) => { if (l.st === 'stored') { l.st = 'delivered'; l.outAt = Date.now(); ev(b, l, 'Collected at the vault by customer') } }); stage(b, 'completed'); b.proof = { by: d.customers[b.cust].name, at: Date.now(), note: 'Collected at vault' }; note(d, 'c', 'booking', 'Bags collected', `${id} is complete. Thank you for using Tulia.`, id, b.cust) }),
    issue: (o) => act((d) => { const ref = 'CASE-' + num(5); d.issues.unshift({ ref, at: Date.now(), status: 'Open', ...o }); note(d, 'c', 'support', 'We have your report', `${ref}: our team replies within 15 minutes.`, o.bid); return ref }),
    // handler
    accept: (jid) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid); j.step = 'accepted'; j.handler = HME; b.handler = HME
      if (j.kind === 'collect') { if (b.status === 'confirmed') stage(b, 'assigned') } else b.dr.status = 'assigned'
      note(d, 'c', 'handler', `${HANDLERS[HME].name.split(' ')[0]} is your handler`, j.kind === 'collect' ? `He will collect ${b.id}. You can call or message him.` : `He will bring your bags to ${b.dr.loc.name}.`, b.id, b.cust)
    }),
    reject: (jid) => act((d) => { const j = J(d, jid), b = B(d, j.bid); j.step = 'rejected'; j.at = Date.now(); note(d, 'c', 'handler', 'Finding another handler', `${b.id} is being reassigned. Nothing to do on your side.`, b.id, b.cust) }),
    unreject: (jid) => act((d) => { J(d, jid).step = 'offered' }),
    depart: (jid) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid), L = leg(b, j), r = route(L.a, L.b); j.nav = { at: Date.now(), dur: travelMs(r) }; j.step = 'enroute'
      stage(b, 'enroute'); note(d, 'c', 'handler', `${first(b)} is on the way`, `About ${r.min} min via ${r.via}.`, b.id, b.cust)
    }),
    arrive: (jid) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid); j.nav = { at: 0, dur: 1 }
      if (j.step === 'enroute') { j.step = 'arrived'; stage(b, 'arrived'); note(d, 'c', 'handler', `${first(b)} has arrived`, `Please meet at ${b.from.name}.`, b.id, b.cust) }
      else { j.step = 'atdest'; const end = dest(b, j); if (!end.hub) note(d, 'c', 'delivery', `${first(b)} is at ${end.name}`, `Share delivery code ${b.otp} once you see your bags.`, b.id, b.cust) }
    }),
    verify: (jid, o) => act((d) => { const j = J(d, jid), b = B(d, j.bid); b.luggage.forEach((l) => { l.cond = o.cond[l.key]; if (o.photos[l.key]) l.handlerPhoto = o.photos[l.key]; l.st = 'verified'; ev(b, l, 'Verified at pickup, condition ' + l.cond.toLowerCase()) }); j.step = 'verified'; stage(b, 'verified') }),
    tag: (bid, key) => act((d) => { const b = B(d, bid), l = b.luggage.find((x) => x.key === key); l.lugId = 'TL-LG-' + num(5); l.sealId = 'KE-' + num(4) + '-' + num(4); l.seal = 'assigned'; ev(b, l, `Luggage ID ${l.lugId} created`) }),
    sealBag: (bid, key) => act((d) => { const b = B(d, bid), l = b.luggage.find((x) => x.key === key); l.seal = 'valid'; l.st = 'sealed'; ev(b, l, `Seal ${l.sealId} applied and scanned`) }),
    allSealed: (jid) => act((d) => { const j = J(d, jid), b = B(d, j.bid); if (!b.luggage.every((l) => l.seal === 'valid')) return; j.step = 'sealed'; stage(b, 'sealed'); note(d, 'c', 'security', 'Every bag is sealed', `${plural(b.luggage.length, 'seal')} recorded on ${b.id}. Tap to see the numbers.`, b.id, b.cust) }),
    pickup: (jid, cash) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid); if (cash) { b.pay.status = 'Paid'; b.pay.at = Date.now(); note(d, 'c', 'payment', 'Cash received', `${kes(b.pay.amount)} for ${b.id}.`, b.id, b.cust) }
      b.luggage.forEach((l) => { l.st = 'custody'; ev(b, l, `Custody passed to ${HANDLERS[b.handler].name}`) }); stage(b, 'picked')
      note(d, 'c', 'booking', 'Pickup complete', `${plural(b.luggage.length, 'bag')} collected, sealed and in ${first(b)}'s custody.`, b.id, b.cust)
      if (b.service === 'storage') { j.step = 'atdest'; return }
      stage(b, b.service === 'delivery' ? 'out' : 'transit'); const L = { ...j, step: 'transit' }, r = route(b.from, dest(b, L)); j.step = 'transit'; j.nav = { at: Date.now(), dur: travelMs(r) }
    }),
    checkSeal: (jid, key, res) => act((d) => { const j = J(d, jid), b = B(d, j.bid), l = b.luggage.find((x) => x.key === key); (j.ok = j.ok || {}); if (res === 'ok') { j.ok[key] = true; l.seal = 'valid'; ev(b, l, `Seal ${l.sealId} verified`) } else { l.seal = res; l.read = res === 'mismatch' ? 'KE-' + num(4) + '-' + num(4) : l.sealId; ev(b, l, res === 'mismatch' ? `Seal read ${l.read}, expected ${l.sealId}` : 'Seal found damaged') } }),
    checkIn: (jid, slots) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid); b.luggage.forEach((l) => { const [r, sh] = slots[l.key]; Object.assign(l, { st: 'stored', hub: b.to.id, rack: r, shelf: sh, inAt: Date.now() }); ev(b, l, `Stored on rack ${r}, shelf ${sh}`) })
      j.step = 'done'; j.doneAt = Date.now(); stage(b, 'stored'); note(d, 'c', 'storage', 'Your bags are stored', `Checked in at ${b.to.name}. Request delivery whenever you are ready.`, b.id, b.cust)
    }),
    checkOut: (jid) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid); items(b, j).forEach((l) => { l.st = 'custody'; l.outAt = Date.now(); ev(b, l, `Retrieved from rack ${l.rack}, shelf ${l.shelf}`) }); j.ok = {}; j.step = 'transit'; const r = route(b.to, b.dr.loc); j.nav = { at: Date.now(), dur: travelMs(r) }
      b.dr.status = 'out'; stage(b, 'out'); note(d, 'c', 'delivery', 'Out for delivery', `About ${r.min} min to ${b.dr.loc.name}.`, b.id, b.cust)
    }),
    deliver: (jid, proof) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid); items(b, j).forEach((l) => { l.st = 'delivered'; ev(b, l, `Delivered to ${proof.by}`) }); b.proof = { ...proof, at: Date.now() }; j.step = 'done'; j.doneAt = Date.now(); stage(b, 'delivered')
      const rest = b.luggage.filter((l) => l.st === 'stored'); if (b.dr) { b.deliveries.push({ ...b.dr, status: 'done', proof: b.proof }); b.dr = null }
      if (rest.length) { b.status = 'stored'; note(d, 'c', 'delivery', 'Part of your luggage is delivered', `${plural(rest.length, 'bag')} still in storage.`, b.id, b.cust) } else { stage(b, 'completed'); note(d, 'c', 'delivery', 'Delivered', `${b.id} is complete. Signed for by ${proof.by}.`, b.id, b.cust) }
    }),
    incident: (jid, o) => act((d) => {
      const j = J(d, jid), b = B(d, j.bid), ref = 'INC-' + num(5); b.incident = { ref, ...o, jid, at: Date.now(), status: 'open' }; (b.incidents = b.incidents || []).push(ref); if (o.type.startsWith('seal_')) { const l = b.luggage.find((x) => x.key === o.key); if (l?.sealId) l.seal = o.type.slice(5) }
      note(d, 'c', 'security', 'Security review in progress', `Our operations team is checking ${b.id}. Your bags stay under watch.`, b.id, b.cust); note(d, 'h', 'alert', `${ref} sent to operations`, 'Keep the luggage with you. Do not hand over.', b.id); return ref
    }),
    resolve: (bid) => act((d) => {
      const b = B(d, bid), i = b.incident; i.status = 'resolved'; i.resolvedAt = Date.now(); i.by = 'Njeri Kamau, operations lead'
      b.luggage.forEach((l) => { if (l.seal === 'mismatch' || l.seal === 'damaged') { l.oldSeal = l.sealId; l.sealId = 'KE-' + num(4) + '-' + num(4); l.seal = 'reseal'; ev(b, l, `Operations authorised replacement seal ${l.sealId}`) } })
      note(d, 'h', 'alert', 'Operations cleared the job', b.luggage.some((l) => l.seal === 'reseal') ? 'Fit the replacement seal, then continue.' : 'You can continue the job.', bid); note(d, 'c', 'security', 'Security review closed', `Contents checked and cleared. ${b.id} is moving again.`, bid, b.cust)
    }),
    /* Presenter shortcuts: run the real actions up to a point. */
    sample(kind = 'A') {
      const d = newDraft(kind === 'A' ? 'psd' : 'transport'); d.from = { ...place(kind === 'A' ? 'sankara' : 'serena'), kind: 'Hotel', note: 'Concierge has the bags' }
      if (kind === 'A') { d.to = { ...FACILITIES[0] }; d.then = { ...place('jkia1a'), kind: 'Airport', note: 'Departures, door 3' } } else d.to = { ...place('jkia1a'), kind: 'Airport', note: 'Departures, door 3' }
      d.luggage = [bag('hard', 'large', '20 to 32 kg', 'Glassware inside'), bag('backpack', 'medium', '10 to 20 kg')]; d.addons = ['cover']; act((x) => { x.draft = d })
    },
    jump(kind, to) {
      if (!s.auth.c) A.login('c'); if (!s.auth.h) A.login('h'); A.sample(kind); const id = A.create({ method: 'M-Pesa', status: 'Paid', ref: 'S' + code(9) }); const jb = () => s.jobs.find((j) => j.bid === id && !['done', 'rejected'].includes(j.step)), bk = () => B(s, id)
      const L = ['booked', 'enroute', 'sealing', 'transit', 'stored', 'delivering', 'door'], n = L.indexOf(to)
      if (n >= 1) { A.accept(jb().id); A.depart(jb().id) }
      if (n >= 2) { A.arrive(jb().id); A.verify(jb().id, { cond: Object.fromEntries(bk().luggage.map((l) => [l.key, 'Good'])), photos: {} }) }
      if (n >= 3) { bk().luggage.forEach((l) => { A.tag(id, l.key); A.sealBag(id, l.key) }); A.allSealed(jb().id); A.pickup(jb().id) }
      if (n >= 4 && kind === 'A') { A.arrive(jb().id); bk().luggage.forEach((l) => A.checkSeal(jb().id, l.key, 'ok')); A.checkIn(jb().id, Object.fromEntries(bk().luggage.map((l, i) => [l.key, ['A', 2 + i]]))) }
      if (n >= 5 && kind === 'A') { const b = bk(); A.requestDelivery(id, { keys: b.luggage.map((l) => l.key), loc: b.then, date: today(), slot: 'As soon as possible', charge: 0 }); A.accept(jb().id); bk().luggage.forEach((l) => A.checkSeal(jb().id, l.key, 'ok')); A.checkOut(jb().id) }
      if (n >= 6) A.arrive(jb().id)
      act((d) => { d.toast = { c: null, h: null } }); return id
    },
  }
  return A
}
export const items = (b, j) => (j.kind === 'deliver' && b.dr ? b.luggage.filter((l) => b.dr.keys.includes(l.key)) : b.luggage)
export const dest = (b, j) => (j.kind === 'deliver' ? b.dr?.loc || b.deliveries.at(-1)?.loc || b.then : b.to)
const standby = { lat: -1.2590, lng: 36.8190, name: 'Standby point' }, standby2 = { lat: -1.3080, lng: 36.8260, name: 'Standby point' }
export const leg = (b, j) => (['accepted', 'offered', 'enroute', 'arrived', 'verified', 'sealed'].includes(j.step) && j.kind === 'collect' ? { a: Math.hypot(b.from.lat - standby.lat, b.from.lng - standby.lng) > 0.014 ? standby : standby2, b: b.from } : { a: j.kind === 'deliver' ? b.to : b.from, b: dest(b, j) })
export const progress = (j) => (j?.nav ? Math.max(0, Math.min(1, (Date.now() - j.nav.at) / j.nav.dur)) : 0)
export const jobOf = (s, b) => s.jobs.find((j) => j.bid === b.id && !['rejected', 'cancelled'].includes(j.step) && (b.dr ? j.kind === 'deliver' : true))
export const isActive = (b) => !['completed', 'cancelled'].includes(b.status)
export const isUpcoming = (b) => isActive(b) && b.sched.mode === 'later' && b.sched.date > today() && ['confirmed', 'assigned'].includes(b.status)
export const held = (b) => b.incident?.status === 'open'
export const statusText = (b) => b.status === 'cancelled' ? 'Cancelled' : held(b) ? 'Security review' : b.dr?.status === 'requested' ? 'Delivery requested' : b.dr?.status === 'assigned' ? 'Delivery assigned' : STAGES[b.status][0]
const Ctx = createContext(null), Who = createContext('c')
export const StoreProvider = ({ store, children }) => <Ctx.Provider value={store}>{children}</Ctx.Provider>
export const RoleProvider = ({ who, children }) => <Who.Provider value={who}>{children}</Who.Provider>
export function useApp() {
  const st = useContext(Ctx), w = useContext(Who), s = useSyncExternalStore(st.sub, st.get, st.get)
  return useMemo(() => ({ s, A: st, w, go: (n, p) => st.push(w, n, p), back: () => st.pop(w), reset: (l) => st.go(w, l), me: s.customers[ME], handler: HANDLERS[HME], b: (id) => s.bookings.find((x) => x.id === id) }), [s, st, w])
}
export { ME, HME, HANDLERS, DEMO_OTP, stagesFor }
