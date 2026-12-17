import { place, FACILITIES } from './places.js'
import { quote } from '../lib/pricing.js'
import { today, addDays, code, num } from '../lib/fmt.js'
import { BAGS, stagesFor } from './config.js'
export const ME = 'c1', HME = 'h1'
export const CUSTOMERS = {
  c1: { id: 'c1', name: 'Zawadi Kimani', email: 'zawadi.kimani@example.com', phone: '+254 712 480 336', photo: 'c_zawadi', since: 'March 2026' },
  c2: { id: 'c2', name: 'Marco Bellini', email: 'marco.b@example.com', phone: '+254 703 915 224', photo: 'c_marco' },
  c3: { id: 'c3', name: 'Lena Hoffmann', email: 'lena.h@example.com', phone: '+254 722 604 871', photo: 'c_lena' },
  c4: { id: 'c4', name: 'Tom Ashworth', email: 'tom.a@example.com', phone: '+254 110 338 902', photo: 'c_tom' },
  c5: { id: 'c5', name: 'Ray Santos', email: 'ray.s@example.com', phone: '+254 745 217 660', photo: 'c_raj' },
}
export const HANDLERS = {
  h1: { id: 'h1', name: 'Daniel Mwangi', phone: '+254 711 204 518', photo: 'h_daniel', badge: 'TLH-0142', rating: 4.9, jobs: 1284, vehicle: 'Toyota HiAce, KDM 418T', since: '2023', hub: 'hubw' },
  h2: { id: 'h2', name: 'Faith Wanjiru', phone: '+254 720 663 190', photo: 'h_faith', badge: 'TLH-0097', rating: 4.9, jobs: 1902, vehicle: 'Nissan NV200, KDG 902K', since: '2022', hub: 'huba' },
  h3: { id: 'h3', name: 'Kevin Otieno', phone: '+254 798 441 027', photo: 'h_kevin', badge: 'TLH-0188', rating: 4.8, jobs: 760, vehicle: 'Toyota HiAce, KDN 155B', since: '2024', hub: 'hubu' },
  h4: { id: 'h4', name: 'Brian Shah', phone: '+254 733 508 846', photo: 'h_brian', badge: 'TLH-0203', rating: 4.7, jobs: 512, vehicle: 'Suzuki Every, KDJ 730F', since: '2024', hub: 'hubw' },
  h5: { id: 'h5', name: 'Grace Achieng', phone: '+254 757 190 365', photo: 'h_grace', badge: 'TLH-0211', rating: 4.8, jobs: 438, vehicle: 'Nissan NV200, KDL 267C', since: '2025', hub: 'huba' },
}
export const bag = (type, size, weight, notes = '', x = {}) => ({ key: code(6), type, size, weight, notes, qty: 1, photo: BAGS[type][1], ...x })
const ids = (l) => Object.assign(l, { lugId: 'TL-LG-' + num(5), sealId: 'KE-' + num(4) + '-' + num(4), seal: 'valid', cond: 'Good' })
const H = 36e5
export function makeBooking(o) {
  const b = { id: 'TL-' + code(5), cust: ME, handler: null, then: null, days: 0, addons: [], notes: '', promo: '', status: 'confirmed', timeline: [], deliveries: [], dr: null, incident: null, otp: '4829', created: Date.now(), events: [], ...o }
  const q = quote(b); b.price = q; b.pay = { method: 'M-Pesa', status: 'Paid', ref: 'S' + code(9), amount: q.total, at: b.created, ...(o.pay || {}) }
  return b
}
function upto(b, stage, start, gap = 7 * 6e4) { const L = stagesFor(b); b.timeline = L.slice(0, L.indexOf(stage) + 1).map((s, i) => ({ s, at: start + i * gap })); b.status = stage; return b }
export function seed() {
  const t = today(), now = Date.now(), B = [], J = [], put = (b, j) => { B.push(b); j && J.push({ id: 'JOB-' + num(4), bid: b.id, kind: 'collect', step: 'offered', handler: 'h1', at: b.created, ...j }); return b }
  const hub = (i) => ({ ...FACILITIES[i] })
  // Zawadi: one case already in storage
  let b = makeBooking({ id: 'TL-8XKQ4', service: 'ps', from: { ...place('kilimani'), kind: 'Residence', note: 'Gate B, ask for Musa' }, to: hub(0), sched: { mode: 'later', date: addDays(t, -3), slot: SLOT(2) }, start: addDays(t, -3), end: addDays(t, 7), days: 10, luggage: [ids(bag('trunk', 'large', '20 to 32 kg', 'Leather, keep dry'))], created: now - 80 * H, handler: 'h2' })
  upto(b, 'stored', now - 74 * H); Object.assign(b.luggage[0], { st: 'stored', hub: 'hubw', rack: 'B', shelf: 3, inAt: now - 73 * H }); put(b)
  // upcoming
  put(upto(makeBooking({ id: 'TL-5MWR7', service: 'transport', from: { ...place('kilimani'), kind: 'Residence', note: '' }, to: { ...place('jkia1a'), kind: 'Airport', note: 'Departures drop-off, door 3' }, sched: { mode: 'later', date: addDays(t, 4), slot: SLOT(3) }, luggage: [bag('soft', 'medium', '10 to 20 kg'), bag('day', 'cabin', 'Under 10 kg')], created: now - 6 * H, handler: 'h3' }), 'assigned', now - 6 * H))
  // completed
  b = upto(makeBooking({ id: 'TL-2HJD9', service: 'psd', from: { ...place('jkia1e'), kind: 'Airport', note: '' }, to: hub(1), then: { ...place('serena'), kind: 'Hotel', note: 'Concierge desk' }, sched: { mode: 'later', date: addDays(t, -34), slot: SLOT(1) }, start: addDays(t, -34), end: addDays(t, -31), days: 3, luggage: [ids(bag('hard', 'large', '20 to 32 kg')), ids(bag('cabin', 'cabin', 'Under 10 kg'))], created: now - 830 * H, handler: 'h5' }), 'completed', now - 820 * H, 6 * H)
  b.luggage.forEach((l) => Object.assign(l, { st: 'delivered', hub: 'huba', rack: 'A', shelf: 2, inAt: now - 776 * H, outAt: now - 760 * H })); b.proof = { by: 'Concierge, N. Serena', at: now - 754 * H }; put(b)
  b = upto(makeBooking({ id: 'TL-9PTC3', service: 'transport', from: { ...place('sankara'), kind: 'Hotel', note: '' }, to: { ...place('karen'), kind: 'Other', note: '' }, sched: { mode: 'later', date: addDays(t, -58), slot: SLOT(4) }, luggage: [ids(bag('backpack', 'medium', '10 to 20 kg'))], created: now - 1400 * H, handler: 'h1', pay: { method: 'Card', ref: 'CARD-4417' } }), 'completed', now - 1392 * H); b.luggage[0].st = 'delivered'; b.proof = { by: 'Zawadi Kimani', at: now - 1391 * H }; put(b, { step: 'done', at: now - 1392 * H, doneAt: now - 1391 * H })
  // cancelled and refunded
  b = makeBooking({ id: 'TL-4VNB6', service: 'pickup', from: { ...place('yaya'), kind: 'Other', note: '' }, to: hub(2), sched: { mode: 'later', date: addDays(t, -20), slot: SLOT(5) }, luggage: [bag('vanity', 'cabin', 'Under 10 kg')], created: now - 500 * H }); b.status = 'cancelled'; b.pay.status = 'Refunded'; b.timeline = [{ s: 'confirmed', at: now - 500 * H }, { s: 'cancelled', at: now - 496 * H }]; put(b)
  // Other customers, so the handler app has work
  b = upto(makeBooking({ id: 'TL-7RLF2', cust: 'c3', service: 'transport', from: { ...place('stanley'), kind: 'Hotel', note: 'Porter has the bags ready' }, to: { ...place('wilson'), kind: 'Airport', note: 'Safarilink counter' }, sched: { mode: 'now', date: t }, luggage: [ids(bag('hard', 'medium', '10 to 20 kg')), ids(bag('backpack', 'medium', '10 to 20 kg'))], created: now - 1.2 * H, handler: 'h1' }), 'transit', now - 0.9 * H, 6 * 6e4); b.luggage.forEach((l) => (l.st = 'custody')); put(b, { step: 'transit', nav: { at: now - 6e4, dur: 9e4 } })
  put(upto(makeBooking({ id: 'TL-3GZE8', cust: 'c2', service: 'ps', from: { ...place('radisson'), kind: 'Hotel', note: 'Room 814, call from lobby' }, to: hub(2), sched: { mode: 'later', date: t, slot: SLOT(7) }, start: t, end: addDays(t, 5), days: 5, luggage: [bag('soft', 'large', '20 to 32 kg'), bag('cabin', 'cabin', 'Under 10 kg')], created: now - 0.4 * H }), 'confirmed', now - 0.4 * H), { step: 'offered' })
  put(upto(makeBooking({ id: 'TL-6YQA5', cust: 'c4', service: 'transport', from: { ...place('trademark'), kind: 'Hotel', note: '' }, to: { ...place('sgr'), kind: 'Other', note: 'Platform entrance' }, sched: { mode: 'later', date: addDays(t, 1), slot: SLOT(1) }, luggage: [bag('backpack', 'large', '10 to 20 kg', 'Camping stove, no gas')], created: now - 3 * H, handler: 'h1', pay: { method: 'Cash', status: 'Due on pickup', ref: 'Cash' } }), 'assigned', now - 3 * H), { step: 'accepted' })
  b = upto(makeBooking({ id: 'TL-1CSU4', cust: 'c5', service: 'transport', from: { ...place('jkia1e'), kind: 'Airport', note: '' }, to: { ...place('kempinski'), kind: 'Hotel', note: '' }, sched: { mode: 'now', date: addDays(t, -1) }, luggage: [ids(bag('hard', 'large', '20 to 32 kg')), ids(bag('hard', 'medium', '10 to 20 kg')), ids(bag('vanity', 'cabin', 'Under 10 kg'))], created: now - 27 * H, handler: 'h1' }), 'completed', now - 26 * H); b.luggage.forEach((l) => (l.st = 'delivered')); b.proof = { by: 'Bell desk, Kempinski', at: now - 25 * H }; put(b, { step: 'done', at: now - 27 * H, doneAt: now - 25 * H })
  b = upto(makeBooking({ id: 'TL-0WBT7', cust: 'c2', service: 'pickup', from: { ...place('un'), kind: 'Office', note: '' }, to: hub(0), sched: { mode: 'later', date: addDays(t, -2), slot: SLOT(3) }, luggage: [bag('soft', 'medium', '10 to 20 kg')], created: now - 52 * H, handler: 'h4' }), 'stored', now - 50 * H); ids(b.luggage[0]); Object.assign(b.luggage[0], { st: 'stored', hub: 'hubw', rack: 'C', shelf: 1, inAt: now - 48 * H }); put(b, { step: 'rejected', at: now - 52 * H })
  const n = (o) => ({ id: code(8), read: false, ...o })
  return {
    v: 3, role: 'c', auth: { c: false, h: false }, online: true, customers: structuredClone(CUSTOMERS), bookings: B, jobs: J,
    nav: { c: [{ n: 'splash' }], h: [{ n: 'hlogin' }] }, draft: null, last: null, toast: { c: null, h: null }, threads: {}, issues: [], done: {},
    saved: [{ id: 's1', label: 'Home', ...place('kilimani'), pid: 'kilimani' }, { id: 's2', label: 'Office', ...place('riverside'), pid: 'riverside' }, { id: 's3', label: "Mum's place", ...place('karenres'), pid: 'karenres' }].map((s) => ({ ...s, kind: s.type, note: '' })),
    prefs: { booking: true, handler: true, storage: true, payment: true, offers: false },
    notes: {
      c: [n({ icon: 'storage', title: 'Your trunk is settled in', body: 'TL-8XKQ4 is on rack B, shelf 3 at Tulia Vault Westlands.', bid: 'TL-8XKQ4', at: now - 73 * H, read: true }), n({ icon: 'handler', title: 'Kevin will collect your bags', body: 'TL-5MWR7 is assigned for ' + t.slice(0, 0) + 'your airport run.', bid: 'TL-5MWR7', at: now - 5.8 * H }), n({ icon: 'payment', title: 'Refund sent', body: 'KES ' + Math.round(B[4].price.total).toLocaleString() + ' went back to M-Pesa for TL-4VNB6.', bid: 'TL-4VNB6', at: now - 495 * H, read: true })],
      h: [n({ icon: 'job', title: 'New job near you', body: 'TL-3GZE8, Upper Hill, 2 bags.', bid: 'TL-3GZE8', at: now - 0.4 * H }), n({ icon: 'alert', title: 'Expressway toll lane closed', body: 'Use Mombasa Road between Bellevue and Cabanas until 18:00.', at: now - 2 * H }), n({ icon: 'storage', title: 'Rack D at Westlands is full', body: 'Use racks A to C for new check-ins.', at: now - 5 * H, read: true })],
    },
  }
}
function SLOT(i) { return ['06:00 – 08:00', '08:00 – 10:00', '10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00', '18:00 – 20:00', '20:00 – 22:00'][i] }
