import React, { useEffect, useRef, useCallback } from 'react'
import { Plus, Minus, LocateFixed } from 'lucide-react'
import { data, X, Y, LNG, LAT, along } from '../lib/geo.js'
import { AREAS } from '../data/places.js'

const THEMES = {
  day: { land: '#F4F1F3', green: '#DCE9D9', water: '#BFD9E6', case: '#DDD5DA', road: ['#E9B9C6', '#FBE3C8', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF'], text: '#5C5057', halo: '#FFFFFF', area: '#4A2233', route: '#6E1F40', done: '#B99AA7', rcase: '#FFFFFF' },
  night: { land: '#1B191E', green: '#1F2A22', water: '#1B2C38', case: '#141216', road: ['#6B5A35', '#57504A', '#46424B', '#3C3941', '#37343C', '#2F2C34', '#2A272F', '#46424B'], text: '#B7B0BC', halo: '#1B191E', area: '#E9E4EC', route: '#D6F24A', done: '#5E6733', rcase: '#141216' },
}
const W0 = [9, 8, 7, 6, 4.6, 3.4, 3, 4]
const MINS = [0, 0, 0, 0, 0.03, 0.09, 0.15, 0.06]

/* Interactive Nairobi map drawn on canvas from bundled street data.
   markers: [{id,lat,lng,el}]  route: geo.route()  progress: 0..1 (function or number) */
export default function CityMap({ theme = 'day', markers = [], route, progress, vehicle, pad = [60, 40, 60, 40], center, zoom = 0.28, onMove, onTap, controls = true, follow = false, className = '', fitKey, interactive = true, attrBottom = 4 }) {
  const box = useRef(null), cv = useRef(null), view = useRef(null), els = useRef({}), veh = useRef(null), raf = useRef(0), size = useRef([0, 0])
  const P = useRef({}); P.current = { theme, markers, route, progress, onMove, onTap, follow, pad, interactive }

  const draw = useCallback(() => {
    raf.current = 0
    const c = cv.current, v = view.current; if (!c || !v) return
    const T = THEMES[P.current.theme], [w, h] = size.current, dpr = Math.min(2, window.devicePixelRatio || 1), ctx = c.getContext('2d'), d = data(), s = v.s
    const tx = w / 2 - v.x * s, ty = h / 2 - v.y * s
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = T.land; ctx.fillRect(0, 0, w, h)
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * tx, dpr * ty); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.fillStyle = T.green; ctx.fill(d.green); ctx.fillStyle = T.water; ctx.fill(d.water)
    ctx.strokeStyle = T.water; ctx.lineWidth = Math.max(1.6, 8 * s) / s; ctx.stroke(d.rivers); if (s > 0.08) { ctx.lineWidth = 1.1 / s; ctx.stroke(d.streams) }
    const x0 = Math.floor((v.x - w / 2 / s) / d.CELL) - 1, x1 = Math.floor((v.x + w / 2 / s) / d.CELL) + 1, y0 = Math.floor((v.y - h / 2 / s) / d.CELL) - 1, y1 = Math.floor((v.y + h / 2 / s) / d.CELL) + 1
    const lw = (k) => Math.max(k > 4 ? 0.7 : 1.3, W0[k] * Math.pow(s / 0.35, 0.72)) / s
    const run = (k, style, width) => { ctx.strokeStyle = style; ctx.lineWidth = width; for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const p = d.cells.get(k + ':' + i + ':' + j); if (p) ctx.stroke(p) } }
    for (const k of [6, 5, 4, 7, 3, 2, 1, 0]) if (s >= MINS[k] && s > 0.05) run(k, T.case, lw(k) + 1.6 / s)
    for (const k of [6, 5, 4, 7, 3, 2, 1, 0]) if (s >= MINS[k]) run(k, s < 0.05 && k > 1 ? T.case : T.road[k], lw(k))
    // route
    const r = P.current.route, pg = P.current.progress, f = typeof pg === 'function' ? pg() : pg
    let pos = null
    if (r) {
      const path = new Path2D(); r.P.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])))
      ctx.strokeStyle = T.rcase; ctx.lineWidth = 9 / s; ctx.stroke(path); ctx.strokeStyle = T.route; ctx.lineWidth = 5 / s; ctx.stroke(path)
      if (f != null) { pos = along(r, f); const g = new Path2D(); g.moveTo(r.P[0][0], r.P[0][1]); for (let i = 1; i <= pos.i; i++) g.lineTo(r.P[i][0], r.P[i][1]); g.lineTo(pos.x, pos.y); ctx.strokeStyle = T.done; ctx.lineWidth = 5 / s; ctx.stroke(g) }
    }
    // labels
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'
    const boxes = []; const hit = (x, y, a, b) => { for (const q of boxes) if (Math.abs(q[0] - x) < q[2] + a && Math.abs(q[1] - y) < q[3] + b) return true; boxes.push([x, y, a, b]); return false }
    P.current.markers.forEach((m) => boxes.push([X(m.lng) * s + tx, Y(m.lat) * s + ty - 14, 26, 26]))
    if (s < 0.75) for (const [n, la, ln] of AREAS) { const x = X(ln) * s + tx, y = Y(la) * s + ty; if (x < -40 || y < -10 || x > w + 40 || y > h + 10) continue; ctx.font = `600 ${s > 0.12 ? 13 : 11.5}px "Schibsted Grotesk","Schibsted Grotesk Variable",system-ui,sans-serif`; const tw = ctx.measureText(n).width / 2 + 5; if (hit(x, y, tw, 9)) continue; ctx.strokeStyle = T.halo; ctx.lineWidth = 4; ctx.strokeText(n, x, y); ctx.fillStyle = T.area; ctx.fillText(n, x, y) }
    const lim = s > 0.5 ? 7 : s > 0.28 ? 4 : s > 0.1 ? 3 : 1, cnt = {}; ctx.font = '500 10.5px "Instrument Sans","Instrument Sans Variable",system-ui,sans-serif'; let drawn = 0
    if (s > 0.045) for (const a of d.anchors) {
      if (a.c > lim || drawn > 34) break; const x = a.x * s + tx, y = a.y * s + ty; if (x < 10 || y < 10 || x > w - 10 || y > h - 10 || (cnt[a.t] || 0) > 1) continue
      const tw = ctx.measureText(a.t).width / 2; if (a.L * s < tw * 0.55 && s < 1.2) continue
      const bx = Math.abs(Math.cos(a.a)) * tw + 7, by = Math.abs(Math.sin(a.a)) * tw + 7; if (hit(x, y, bx, by)) continue
      cnt[a.t] = (cnt[a.t] || 0) + 1; drawn++; ctx.save(); ctx.translate(x, y); ctx.rotate(a.a); ctx.strokeStyle = T.halo; ctx.lineWidth = 3; ctx.strokeText(a.t, 0, 0); ctx.fillStyle = T.text; ctx.fillText(a.t, 0, 0); ctx.restore()
    }
    P.current.markers.forEach((m) => { const e = els.current[m.id]; if (e) e.style.transform = `translate(${X(m.lng) * s + tx}px,${Y(m.lat) * s + ty}px)` })
    if (veh.current) { if (pos) { veh.current.style.transform = `translate(${pos.x * s + tx}px,${pos.y * s + ty}px)`; veh.current.style.opacity = 1 } else veh.current.style.opacity = 0 }
  }, [])
  const kick = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(draw) }, [draw])

  const fit = useCallback(() => {
    const [w, h] = size.current; if (!w || !h) return
    const pts = []; const { markers: mk, route: r, pad: p } = P.current
    if (r) r.P.forEach((q) => pts.push(q)); mk.forEach((m) => pts.push([X(m.lng), Y(m.lat)]))
    if (center) { view.current = { x: X(center.lng), y: Y(center.lat), s: zoom } }
    else if (pts.length) {
      let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]) }
      const iw = Math.max(60, w - p[1] - p[3]), ih = Math.max(60, h - p[0] - p[2]), s = Math.min(0.6, iw / Math.max(60, c - a), ih / Math.max(60, e - b))
      view.current = { s, x: (a + c) / 2 + (p[1] - p[3]) / 2 / s, y: (b + e) / 2 + (p[2] - p[0]) / 2 / s }
    } else view.current = { x: X(36.8172), y: Y(-1.2864), s: 0.09 }
    kick()
  }, [center?.lat, center?.lng, zoom, kick])

  useEffect(() => {
    const el = box.current, c = cv.current
    const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return; c.width = w * dpr; c.height = h * dpr; size.current = [w, h]; if (!view.current) fit(); else fit() })
    ro.observe(el); document.fonts?.ready?.then(kick); return () => { ro.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0 }
  }, [fit, kick])
  useEffect(() => { fit() }, [fitKey, fit, route])
  useEffect(() => { kick() })
  useEffect(() => { // moving vehicle
    if (typeof progress !== 'function') return
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const t = setInterval(() => {
      if (P.current.follow && P.current.route && view.current && !drag.current.on && Date.now() - drag.current.last > 4000) { const q = along(P.current.route, P.current.progress()); view.current.x = q.x; view.current.y = q.y; view.current.s = 0.42 }
      kick()
    }, calm ? 1000 : 60)
    return () => clearInterval(t)
  }, [typeof progress === 'function', kick])

  const drag = useRef({ on: false, last: 0, pts: new Map() })
  const clampS = (s) => Math.max(0.022, Math.min(2.2, s))
  const local = (e) => { const r = box.current.getBoundingClientRect(), k = box.current.clientWidth / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k] }
  const zoomAt = (k, px, py) => { const v = view.current, [w, h] = size.current; if (!v) return; const s = clampS(v.s * k), wx = v.x + (px - w / 2) / v.s, wy = v.y + (py - h / 2) / v.s; v.x = wx - (px - w / 2) / s; v.y = wy - (py - h / 2) / s; v.s = s; drag.current.last = Date.now(); kick() }
  const emit = () => { const v = view.current; v && P.current.onMove?.({ lat: LAT(v.y), lng: LNG(v.x) }) }
  useEffect(() => {
    const el = box.current; if (!interactive) return
    const wh = (e) => { e.preventDefault(); const [x, y] = local(e); zoomAt(Math.exp(-e.deltaY * 0.0018), ...(P.current.onMove ? [size.current[0] / 2, size.current[1] / 2] : [x, y])) }
    el.addEventListener('wheel', wh, { passive: false }); return () => el.removeEventListener('wheel', wh)
  }, [interactive])
  const down = (e) => { if (!interactive || e.target.closest('button')) return; e.stopPropagation(); try { box.current.setPointerCapture(e.pointerId) } catch {} const d = drag.current; d.pts.set(e.pointerId, local(e)); d.on = true; d.moved = 0 }
  const move = (e) => {
    const d = drag.current; if (!d.pts.has(e.pointerId)) return; const now = local(e), old = d.pts.get(e.pointerId), v = view.current
    if (d.pts.size === 1) { v.x -= (now[0] - old[0]) / v.s; v.y -= (now[1] - old[1]) / v.s; d.moved += Math.abs(now[0] - old[0]) + Math.abs(now[1] - old[1]) }
    else { const o = [...d.pts].find(([id]) => id !== e.pointerId)[1]; const a = Math.hypot(old[0] - o[0], old[1] - o[1]), b = Math.hypot(now[0] - o[0], now[1] - o[1]); if (a > 4) zoomAt(b / a, (now[0] + o[0]) / 2, (now[1] + o[1]) / 2); d.moved = 99 }
    d.pts.set(e.pointerId, now); d.last = Date.now(); kick()
  }
  const up = (e) => {
    const d = drag.current; if (!d.pts.has(e.pointerId)) return; const p = d.pts.get(e.pointerId); d.pts.delete(e.pointerId); if (d.pts.size) return; d.on = false
    const v = view.current, [w, h] = size.current
    if (d.moved < 6) { const la = LAT(v.y + (p[1] - h / 2) / v.s), ln = LNG(v.x + (p[0] - w / 2) / v.s); if (P.current.onMove) { v.x = X(ln); v.y = Y(la); kick(); emit() } P.current.onTap?.({ lat: la, lng: ln }) }
    else emit()
  }
  const cb = theme === 'night' ? 'bg-night2 text-white border-night4' : 'bg-white text-ink border-line'
  return (
    <div ref={box} className={'relative overflow-hidden select-none ' + className} style={{ touchAction: interactive ? 'none' : 'auto', cursor: interactive ? 'grab' : 'default' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="application" aria-label="Map of Nairobi">
      <canvas ref={cv} className="absolute inset-0 h-full w-full" />
      {markers.map((m) => <div key={m.id} ref={(e) => { els.current[m.id] = e }} className="pointer-events-none absolute left-0 top-0" style={{ zIndex: m.z || 2 }}>{m.el}</div>)}
      {vehicle && <div ref={veh} className="pointer-events-none absolute left-0 top-0 z-[5]" style={{ opacity: 0 }}>{vehicle}</div>}
      {controls && interactive && <div className="absolute right-3 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-2">
        {[[Plus, 'Zoom in', () => zoomAt(1.6, size.current[0] / 2, size.current[1] / 2)], [Minus, 'Zoom out', () => zoomAt(0.625, size.current[0] / 2, size.current[1] / 2)], [LocateFixed, 'Recentre map', () => { drag.current.last = 0; fit(); setTimeout(emit, 30) }]].map(([I, l, f]) => <button key={l} type="button" aria-label={l} onClick={f} className={'grid h-11 w-11 place-items-center rounded-full border shadow-sm active:scale-95 ' + cb}><I size={18} /></button>)}
      </div>}
      <div className={'absolute left-2 z-[6] rounded px-1 text-[10px] leading-4 ' + (theme === 'night' ? 'bg-night/70 text-white/70' : 'bg-white/80 text-mute')} style={{ bottom: attrBottom }}>© OpenStreetMap contributors</div>
    </div>
  )
}
export function Pin({ label, tone = 'wine', icon: I, sub }) {
  const c = { wine: 'bg-wine-700 text-white', ink: 'bg-ink text-white', vis: 'bg-vis text-night', white: 'bg-white text-wine-800' }[tone]
  return <div className="absolute flex -translate-x-1/2 flex-col items-center" style={{ bottom: 0, left: 0 }}><div className={'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-semibold shadow-lg ' + c}>{I && <I size={14} />}{label}</div><div className={'h-3 w-[3px] ' + c} /><div className={'h-2 w-2 rounded-full ' + c} /></div>
}
export function Vehicle({ src, dark }) {
  return <div className="absolute h-11 w-11 -translate-x-1/2 -translate-y-1/2"><span className={'pulse absolute inset-0 rounded-full ' + (dark ? 'bg-vis/40' : 'bg-wine-700/30')} /><span className={'absolute inset-[3px] overflow-hidden rounded-full border-[3px] shadow-lg ' + (dark ? 'border-vis' : 'border-white')}><img src={src} alt="" className="h-full w-full object-cover" /></span></div>
}
