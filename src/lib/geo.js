// Local map engine: decodes the bundled OpenStreetMap extract, routes on real streets, no network calls.
import RAW from '../data/nairobi.js'
export const OX = 3666000, OY = 138500 // origin offsets in 1e-5 degrees
export const X = (lng) => lng * 1e5 - OX
export const Y = (lat) => -lat * 1e5 - 118500 // grows southwards
export const LNG = (x) => (x + OX) / 1e5
export const LAT = (y) => -(y + 118500) / 1e5
const M = 1.112 // metres per unit
const KMH = [80, 55, 42, 34, 28, 22, 16, 30]
const CELL = 2000
let D = null

function decode(str, i, out) {
  let shift = 0, res = 0, b
  do { b = str.charCodeAt(i++) - 63; res |= (b & 31) << shift; shift += 5 } while (b >= 32)
  out.v = res & 1 ? ~(res >> 1) : res >> 1
  return i
}
function lines(text, cb) {
  let px = 0, py = 0; const o = { v: 0 }
  for (const ln of text.split('\n')) {
    if (!ln) continue
    let i = 0, flag = false, name = -1
    if (ln[0] === '!') { flag = true; i = 1 }
    if (ln[i] === '(') { const e = ln.indexOf(')', i); name = +ln.slice(i + 1, e); i = e + 1 }
    const pts = []
    while (i < ln.length) { i = decode(ln, i, o); px += o.v; i = decode(ln, i, o); py += o.v; pts.push(px - OX, -py - 118500) }
    cb(pts, flag, name)
  }
}
export function data() {
  if (D) return D
  const cells = new Map(), segs = [], anchors = []
  RAW.roads.forEach((txt, c) => lines(txt, (p, ow, name) => {
    const id = segs.length; segs.push({ c, ow, name, p })
    const k = c + ':' + Math.floor(p[0] / CELL) + ':' + Math.floor(p[1] / CELL)
    let path = cells.get(k); if (!path) cells.set(k, (path = new Path2D()))
    path.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) path.lineTo(p[i], p[i + 1])
    if (name >= 0) {
      let best = 0, bi = 0
      for (let i = 2; i < p.length; i += 2) { const L = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (L > best) { best = L; bi = i } }
      if (best > 18) { let a = Math.atan2(p[bi + 1] - p[bi - 1], p[bi] - p[bi - 2]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI
        anchors.push({ x: (p[bi] + p[bi - 2]) / 2, y: (p[bi + 1] + p[bi - 1]) / 2, a, L: best, c, t: RAW.names[name], id }) }
    }
  }))
  anchors.sort((a, b) => a.c - b.c || b.L - a.L)
  const poly = (t) => { const P = new Path2D(); lines(t, (p) => { P.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) P.lineTo(p[i], p[i + 1]); P.closePath() }); return P }
  const rivers = new Path2D(), streams = new Path2D()
  lines(RAW.rivers, (p, big) => { const P = big ? rivers : streams; P.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) P.lineTo(p[i], p[i + 1]) })
  D = { cells, segs, anchors, CELL, green: poly(RAW.green), water: poly(RAW.water), rivers, streams, graph: null }
  return D
}
function graph() {
  const d = data(); if (d.graph) return d.graph
  const ids = new Map(), nx = [], ny = [], adj = []
  const node = (x, y) => { const k = x * 100000 + y; let i = ids.get(k); if (i === undefined) { i = nx.length; ids.set(k, i); nx.push(x); ny.push(y); adj.push([]) } return i }
  d.segs.forEach((s, id) => {
    const p = s.p, a = node(p[0], p[1]), b = node(p[p.length - 2], p[p.length - 1]); let L = 0
    for (let i = 2; i < p.length; i += 2) L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])
    L *= M; const t = L / (KMH[s.c] / 3.6) + 2.5
    adj[a].push(b, t, id, L); if (!s.ow) adj[b].push(a, t, ~id, L)
  })
  // keep to nodes with both ways in and out so every place is reachable
  const radj = adj.map(() => []); adj.forEach((e, i) => { for (let k = 0; k < e.length; k += 4) radj[e[k]].push(i, 0, 0, 0) })
  const reach = (g, s) => { const seen = new Uint8Array(nx.length), st = [s]; seen[s] = 1; while (st.length) { const u = st.pop(), e = g[u]; for (let k = 0; k < e.length; k += 4) if (!seen[e[k]]) { seen[e[k]] = 1; st.push(e[k]) } } return seen }
  let s = 0, bd = 1e18; const cx = X(36.8033), cy = Y(-1.2640)
  for (let i = 0; i < nx.length; i++) { const q = (nx[i] - cx) ** 2 + (ny[i] - cy) ** 2; if (q < bd && adj[i].length >= 8) { bd = q; s = i } }
  const f = reach(adj, s), r = reach(radj, s), ok = f.map((v, i) => v & r[i])
  return (d.graph = { nx, ny, adj, ok })
}
const snap = (g, x, y) => { let b = -1, m = 1e18; for (let i = 0; i < g.nx.length; i++) if (g.ok[i]) { const q = (g.nx[i] - x) ** 2 + (g.ny[i] - y) ** 2; if (q < m) { m = q; b = i } } return b }
const cache = new Map()
export function route(a, b) {
  const key = [a.lat, a.lng, b.lat, b.lng].map((v) => v.toFixed(4)).join(); if (cache.has(key)) return cache.get(key)
  const ax = X(a.lng), ay = Y(a.lat), bx = X(b.lng), by = Y(b.lat)
  const g = graph(), s = snap(g, ax, ay), t = snap(g, bx, by), n = g.nx.length
  const dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), via = new Int32Array(n), done = new Uint8Array(n)
  const h = (i) => (Math.hypot(g.nx[i] - g.nx[t], g.ny[i] - g.ny[t]) * M) / 22.3
  const heap = [[h(s), s]]
  const push = (e) => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p } heap[i] = e }
  const pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; const L = heap.length; for (;;) { let c = 2 * i + 1; if (c >= L) break; if (c + 1 < L && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c } heap[i] = e } return top }
  dist[s] = 0
  while (heap.length) {
    const [, u] = pop(); if (done[u]) continue; done[u] = 1; if (u === t) break
    const e = g.adj[u]
    for (let k = 0; k < e.length; k += 4) { const v = e[k], c = dist[u] + e[k + 1]; if (c < dist[v]) { dist[v] = c; prev[v] = u; via[v] = e[k + 2]; push([c + h(v), v]) } }
  }
  const hops = []; if (dist[t] < Infinity) for (let v = t; v !== s; v = prev[v]) hops.push(via[v]); hops.reverse()
  const pts = [[ax, ay]], groups = []
  for (const id of hops) {
    const sg = D.segs[id < 0 ? ~id : id], p = sg.p, nm = sg.name >= 0 ? RAW.names[sg.name] : ''
    const start = pts.length - 1
    if (id < 0) for (let i = p.length - 2; i >= 0; i -= 2) pts.push([p[i], p[i + 1]]); else for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]])
    const lg = groups[groups.length - 1]; if (nm && (!lg || lg.name !== nm)) groups.push({ name: nm, at: start + 1 })
  }
  pts.push([bx, by])
  const P = [pts[0]]; const map = [0]
  for (let i = 1; i < pts.length; i++) { const q = P[P.length - 1]; if (Math.abs(q[0] - pts[i][0]) + Math.abs(q[1] - pts[i][1]) > 0.5) P.push(pts[i]); map[i] = P.length - 1 }
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * M)
  const total = cum[cum.length - 1]
  const steps = groups.map((q) => {
    const i = Math.min(Math.max(map[q.at] || 1, 2), P.length - 2); let turn = 'straight'
    if (P[i - 1] && P[i + 1]) { const a1 = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]), a2 = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); let d = a2 - a1; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn = d > 0.5 ? 'right' : d < -0.5 ? 'left' : 'straight' }
    return { name: q.name, m: cum[map[q.at] || 0] || 0, turn }
  }).filter((q, i, a) => i === 0 || i === a.length - 1 || (a[i + 1].m - q.m) > 60)
  const main = steps.map((q, i) => [q.name, (steps[i + 1]?.m ?? total) - q.m]).sort((x, y) => y[1] - x[1])[0]?.[0]
  const r = { P, cum, m: total, km: total / 1000, min: Math.max(2, Math.round(((dist[t] < Infinity ? dist[t] : total / 8) * 1.3) / 60)), steps, via: main || 'local roads' }
  cache.set(key, r); return r
}
export function along(r, f) {
  const d = Math.max(0, Math.min(1, f)) * r.m; let lo = 0, hi = r.cum.length - 1
  while (lo < hi - 1) { const m = (lo + hi) >> 1; if (r.cum[m] <= d) lo = m; else hi = m }
  const a = r.P[lo], b = r.P[hi] || a, k = (d - r.cum[lo]) / (r.cum[hi] - r.cum[lo] || 1)
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, i: lo, d, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }
}
export function nearestRoad(lat, lng) {
  const x = X(lng), y = Y(lat); let b = '', m = 1e18
  for (const a of data().anchors) { const q = (a.x - x) ** 2 + (a.y - y) ** 2; if (q < m) { m = q; b = a.t } }
  return b
}
