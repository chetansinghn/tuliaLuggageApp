import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X, Loader2, Check, Minus, Plus, Phone, PhoneOff, Send, MessageCircle, ShieldCheck, ShieldAlert, Package, Warehouse, Truck, CreditCard, UserRound, Bell, TriangleAlert, LifeBuoy, ScanLine, Upload, Images, MicOff, Volume2 } from 'lucide-react'
import { src, PHOTOS } from '../photos.js'
import { useApp, statusText, held } from '../store.jsx'
import { SERVICES, SIZES, BAGS } from '../data/config.js'
import { readImage, tm, schedText, plural } from '../lib/fmt.js'

// Overlays render into the phone they belong to, never the page.
export const PhoneCtx = createContext(null)
export const Over = ({ children }) => { const el = useContext(PhoneCtx); return el ? createPortal(children, el) : children }
export const cx = (...a) => a.filter(Boolean).join(' ')
export function Img({ n, alt = '', className = '', pos }) {
  return <img src={src(n)} alt={alt} draggable={false} onError={(e) => { if (e.target.src !== PHOTOS.set) e.target.src = PHOTOS.set }} className={'object-cover ' + className} style={pos ? { objectPosition: pos } : undefined} />
}
export function Btn({ v = 'primary', children, className = '', busy, icon: I, ...p }) {
  const V = { primary: 'bg-wine-700 text-white active:bg-wine-800', dark: 'bg-ink text-white', soft: 'bg-wine-100 text-wine-800 active:bg-wine-200', line: 'border border-[#CFC3C9] bg-white text-ink active:bg-ground', ghost: 'text-wine-700', danger: 'bg-badbg text-bad', white: 'bg-white text-wine-800', vis: 'bg-vis text-night active:brightness-95', night: 'bg-night3 text-white active:bg-night4', nline: 'border border-[#6A6370] text-white' }
  return <button type="button" disabled={busy || p.disabled} {...p} className={cx('inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-[16px] font-semibold transition active:scale-[.985] disabled:cursor-not-allowed disabled:opacity-45', V[v], className)}>{busy ? <Loader2 className="animate-spin" size={20} /> : I && <I size={19} />}{children}</button>
}
export const Chip = ({ tone = 'wine', children, icon: I, className = '' }) => <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4', { wine: 'bg-wine-100 text-wine-800', ok: 'bg-okbg text-ok', warn: 'bg-warnbg text-warn', bad: 'bg-badbg text-bad', grey: 'bg-[#EFEAED] text-mute', vis: 'bg-vis text-night', night: 'bg-night4 text-white', dok: 'bg-[#20392C] text-[#8FE3B5]', dwarn: 'bg-[#46351A] text-[#FFD48A]', dbad: 'bg-[#4B201E] text-[#FFB4AC]' }[tone], className)}>{I && <I size={13} />}{children}</span>
export const tone = (b) => b.status === 'cancelled' ? 'grey' : held(b) ? 'bad' : ['completed', 'delivered', 'stored'].includes(b.status) ? 'ok' : ['confirmed'].includes(b.status) ? 'warn' : 'wine'
export const Status = ({ b }) => <Chip tone={tone(b)}>{statusText(b)}</Chip>
export function Header({ title, sub, onBack, right, dark, className = '' }) {
  const { back } = useApp()
  return <header className={cx('flex items-center gap-2 px-3 pb-2 pt-3', className)}>
    <button type="button" aria-label="Back" onClick={onBack || back} className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full', dark ? 'bg-night3 text-white' : 'bg-white text-ink shadow-sm')}><ChevronLeft size={22} /></button>
    <div className="min-w-0 flex-1 px-1"><h1 className="truncate text-[19px] font-bold">{title}</h1>{sub && <p className={cx('truncate text-[13px]', dark ? 'text-fog' : 'text-mute')}>{sub}</p>}</div>{right}
  </header>
}
export const Screen = ({ children, foot, top, dark, className = '' }) => <div className={cx('flex h-full flex-col', dark ? 'bg-night text-white' : 'bg-ground')}>{top}<div className={cx('scroll min-h-0 flex-1 px-4 pb-6 pt-2', className)}>{children}</div>{foot && <div className={cx('shrink-0 border-t px-4 pt-3', dark ? 'border-night3 bg-night2' : 'border-line bg-white')} style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}>{foot}</div>}</div>
export const Card = ({ children, className = '', as: T = 'div', ...p }) => <T {...(T === 'button' ? { type: 'button' } : {})} {...p} className={cx('rounded-3xl bg-white p-4 shadow-[0_1px_2px_rgba(58,15,34,.05),0_6px_20px_-12px_rgba(58,15,34,.18)]', T === 'button' && 'w-full text-left transition active:scale-[.99]', className)}>{children}</T>
export const H2 = ({ children, right, className = '' }) => <div className={cx('mb-2.5 mt-6 flex items-end justify-between gap-3', className)}><h2 className="text-[18px] font-bold">{children}</h2>{right}</div>
export function Field({ label, err, hint, dark, area, ...p }) {
  const T = area ? 'textarea' : 'input'
  return <label className="block"><span className={cx('mb-1.5 block text-[14px] font-medium', dark ? 'text-fog' : 'text-ink')}>{label}</span><T {...p} aria-invalid={!!err} className={cx('w-full rounded-2xl border px-4 outline-none', area ? 'min-h-[92px] py-3' : 'h-[52px]', dark ? 'border-night4 bg-night2 text-white placeholder:text-[#8F8796]' : 'border-[#D9CFD4] bg-white placeholder:text-[#85777E]', err && 'border-bad')} />{err ? <span role="alert" className={cx('mt-1 block text-[13px] font-medium', dark ? 'text-[#FFB4AC]' : 'text-bad')}>{err}</span> : hint && <span className={cx('mt-1 block text-[13px]', dark ? 'text-fog' : 'text-mute')}>{hint}</span>}</label>
}
export function Sheet({ open, onClose, title, children, dark, full }) {
  if (!open) return null
  return <Over><div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}><button type="button" aria-label="Close" onClick={onClose} className="fade absolute inset-0 bg-[#1a0a11]/55" />
    <div className={cx('up relative flex flex-col rounded-t-[28px]', full ? 'h-[94%]' : 'max-h-[90%]', dark ? 'bg-night2 text-white' : 'bg-white')}><div className="flex items-center justify-between gap-3 px-5 pb-2 pt-5"><h2 className="text-[20px] font-bold">{title}</h2><button type="button" aria-label="Close" onClick={onClose} className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full', dark ? 'bg-night3' : 'bg-ground')}><X size={20} /></button></div><div className="scroll min-h-0 flex-1 px-5 pb-6 pt-1">{children}</div></div></div></Over>
}
export const Step = ({ v, set, min = 0, max = 20, dark, label = 'quantity' }) => <div className={cx('flex items-center gap-1 rounded-full p-1', dark ? 'bg-night3' : 'bg-ground')}>{[[Minus, 'Decrease ' + label, () => set(Math.max(min, v - 1)), v <= min], 0, [Plus, 'Increase ' + label, () => set(Math.min(max, v + 1)), v >= max]].map((x, i) => x ? <button key={i} type="button" aria-label={x[1]} disabled={x[3]} onClick={x[2]} className={cx('grid h-11 w-11 place-items-center rounded-full disabled:opacity-35', dark ? 'bg-night4 text-white' : 'bg-white text-wine-800 shadow-sm')}>{React.createElement(x[0], { size: 18 })}</button> : <span key={i} className="min-w-[30px] text-center text-[17px] font-bold tabular-nums">{v}</span>)}</div>
export const Pick = ({ on, children, dark, className = '', ...p }) => <button type="button" aria-pressed={on} {...p} className={cx('min-h-[44px] rounded-full border px-4 text-[14px] font-semibold transition disabled:line-through disabled:opacity-40', dark ? (on ? 'border-vis bg-vis text-night' : 'border-night4 bg-night2 text-white') : on ? 'border-wine-700 bg-wine-700 text-white' : 'border-[#D9CFD4] bg-white text-ink', className)}>{children}</button>
export const Toggle = ({ on, set, label, dark }) => <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={set} className={cx('relative h-8 w-14 shrink-0 rounded-full transition', on ? (dark ? 'bg-vis' : 'bg-wine-700') : dark ? 'bg-night4' : 'bg-[#CFC3C9]')}><span className={cx('absolute top-1 h-6 w-6 rounded-full transition-all', on ? 'left-7' : 'left-1', dark && on ? 'bg-night' : 'bg-white')} /></button>
export const Empty = ({ photo = 'passport', title, body, cta, onCta, dark }) => <div className="px-4 py-8 text-center"><Img n={photo} className="mx-auto h-36 w-52 rounded-3xl" /><h3 className="mt-5 text-[19px] font-bold">{title}</h3><p className={cx('mx-auto mt-1.5 max-w-[280px]', dark ? 'text-fog' : 'text-mute')}>{body}</p>{cta && <Btn v={dark ? 'night' : 'soft'} className="mt-5" onClick={onCta}>{cta}</Btn>}</div>
export const Line = ({ l, v, bold, dark, className = '' }) => <div className={cx('flex items-baseline justify-between gap-4 py-1.5', bold && 'text-[17px] font-bold', className)}><span className={bold ? '' : dark ? 'text-fog' : 'text-mute'}>{l}</span><span className={cx('text-right tabular-nums', !bold && 'font-medium')}>{v}</span></div>
export const Row = ({ icon: I, title, sub, onClick, right, dark, danger }) => <button type="button" onClick={onClick} className={cx('flex min-h-[60px] w-full items-center gap-3 py-2 text-left', danger && 'text-bad')}>{I && <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full', danger ? 'bg-badbg' : dark ? 'bg-night3 text-vis' : 'bg-wine-50 text-wine-700')}><I size={19} /></span>}<span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span>{sub && <span className={cx('block text-[13px]', dark ? 'text-fog' : 'text-mute')}>{sub}</span>}</span>{right ?? <ChevronRight size={18} className={dark ? 'text-fog' : 'text-mute'} />}</button>

/* Signature piece: the baggage tag. Same codes travelers know from flights. */
export function Codes({ b, dark }) {
  const st = SERVICES[b.service], end = b.dr?.loc || b.then || (st.to === 'addr' ? b.to : null), L = [[b.from.code, b.from.area]]
  if (b.to.hub && !b.from.hub) L.push([b.to.code, 'Vault']); if (b.from.hub && b.service === 'storage') L.push([b.to.code, 'Stored']); if (end) L.push([end.code, end.area])
  return <div className="flex items-start">{L.map(([c, a], i) => <React.Fragment key={i}>{i > 0 && <span className={cx('mx-2 mt-[15px] h-[2px] min-w-[14px] flex-1 rounded', dark ? 'bg-night4' : 'bg-wine-200')} />}<span className={i && i === L.length - 1 ? 'text-right' : i ? 'text-center' : ''}><span className="head block text-[26px] font-extrabold leading-8 tracking-tight">{c}</span><span className={cx('block max-w-[104px] truncate text-[12px]', dark ? 'text-fog' : 'text-mute')}>{a}</span></span></React.Fragment>)}</div>
}
export function Bars({ v, h = 34, className = '' }) {
  const s = v || 'TULIA'; let x = 0; const R = []; for (let i = 0; i < 46; i++) { const c = s.charCodeAt(i % s.length) * (i + 7) + i * 13, w = 1 + (c % 3); if (i % 2 === 0) R.push(<rect key={i} x={x} y={0} width={w} height={h} />); x += w + (i % 2 ? 0.4 : 0) }
  return <svg aria-hidden="true" viewBox={`0 0 ${x} ${h}`} preserveAspectRatio="none" className={className} fill="currentColor">{R}</svg>
}
export function QR({ v, className = '' }) {
  const n = 21, R = []; let h = 7; for (const c of v) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const eye = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { h = (h * 1103515245 + 12345) >>> 0; if (!eye(x, y) && (h >> 16) & 1) R.push(<rect key={x + '-' + y} x={x} y={y} width="1.02" height="1.02" />) }
  return <svg viewBox="-1 -1 23 23" className={className} role="img" aria-label={'Booking code ' + v}><rect x="-1" y="-1" width="23" height="23" fill="#fff" />{R}{[[0, 0], [14, 0], [0, 14]].map(([a, b]) => <g key={a + '' + b}><rect x={a} y={b} width="7" height="7" /><rect x={a + 1} y={b + 1} width="5" height="5" fill="#fff" /><rect x={a + 2} y={b + 2} width="3" height="3" /></g>)}</svg>
}
export function SealTag({ l, big }) {
  const bad = l.seal === 'mismatch' || l.seal === 'damaged'
  return <div className={cx('flex items-stretch overflow-hidden rounded-xl text-night', bad ? 'bg-[#FFB4AC]' : 'bg-vis')}><span className="grid w-9 place-items-center border-r-2 border-dashed border-night/30"><span className="h-3.5 w-3.5 rounded-full bg-night/85" /></span><span className="flex-1 px-3 py-2"><span className="block text-[12px] font-semibold">Seal number</span><span className={cx('mono block font-medium', big ? 'text-[21px]' : 'text-[16px]')}>{l.sealId}</span></span><Bars v={l.sealId} className="my-2 mr-3 w-16" /></div>
}
export const SealState = ({ l, dark }) => l.seal === 'valid' ? <Chip tone={dark ? 'dok' : 'ok'} icon={ShieldCheck}>Seal intact</Chip> : l.seal === 'mismatch' ? <Chip tone={dark ? 'dbad' : 'bad'} icon={ShieldAlert}>Seal mismatch</Chip> : l.seal === 'damaged' ? <Chip tone={dark ? 'dbad' : 'bad'} icon={ShieldAlert}>Seal damaged</Chip> : l.seal === 'reseal' ? <Chip tone={dark ? 'dwarn' : 'warn'} icon={ShieldAlert}>New seal to fit</Chip> : <Chip tone={dark ? 'night' : 'grey'}>Not sealed yet</Chip>
export const CUST = { booked: 'With you', verified: 'Checked by handler', sealed: 'Sealed, awaiting pickup', custody: 'With your handler', stored: 'In the vault', requested: 'In the vault, delivery booked', delivered: 'Delivered' }
export function BagRow({ l, dark, onClick, right }) {
  const T = onClick ? 'button' : 'div'
  return <T {...(onClick ? { type: 'button', onClick } : {})} className="flex w-full items-center gap-3 py-2.5 text-left"><Img n={l.photo} alt={BAGS[l.type][0]} className="h-14 w-14 shrink-0 rounded-2xl" /><span className="min-w-0 flex-1"><span className="block font-semibold">{BAGS[l.type][0]}{l.qty > 1 && ` × ${l.qty}`}</span><span className={cx('block text-[13px]', dark ? 'text-fog' : 'text-mute')}>{SIZES[l.size][0]}, {l.weight.toLowerCase()}</span>{l.notes && <span className={cx('block text-[13px]', dark ? 'text-[#FFD48A]' : 'text-warn')}>{l.notes}</span>}</span>{right}{onClick && !right && <ChevronRight size={18} className="text-mute" />}</T>
}
export const PriceLines = ({ q, dark }) => <div>{q.lines.map((l, i) => <div key={i} className="flex justify-between gap-4 py-2"><span><span className="block font-medium">{l.label}</span><span className={cx('block text-[13px]', dark ? 'text-fog' : 'text-mute')}>{l.note}</span></span><span className={cx('whitespace-nowrap font-medium tabular-nums', l.v < 0 && 'text-ok')}>{l.v < 0 ? '− ' : ''}{Math.abs(l.v).toLocaleString('en-KE')}</span></div>)}</div>
export function PhotoPick({ onPick, label = 'Add photo', dark, samples = ['b_hard', 'b_soft', 'b_backpack', 'b_red', 'b_trunk', 'b_vanity'] }) {
  const [open, so] = useState(false), [err, se] = useState('')
  const f = async (e) => { const x = e.target.files?.[0]; e.target.value = ''; if (!x) return; try { onPick(await readImage(x)); so(false); se('') } catch { se('That file could not be read. Try a JPG or PNG.') } }
  return <div className="w-full"><div className="flex gap-2"><label className={cx('flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-3 text-[14px] font-semibold', dark ? 'border-[#6A6370] text-white' : 'border-wine-300 text-wine-700')}><Upload size={17} />{label}<input type="file" accept="image/*" className="sr-only" onChange={f} /></label><button type="button" onClick={() => so(!open)} className={cx('flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-[14px] font-semibold', dark ? 'bg-night3 text-white' : 'bg-wine-50 text-wine-700')}><Images size={17} />Samples</button></div>
    {err && <p role="alert" className="mt-1 text-[13px] text-bad">{err}</p>}{open && <div className="mt-2 grid grid-cols-6 gap-1.5">{samples.map((s, i) => <button key={s} type="button" aria-label={'Use sample photo ' + (i + 1)} onClick={() => { onPick(s); so(false) }}><Img n={s} className="aspect-square w-full rounded-lg" /></button>)}</div>}</div>
}

/* Simulated camera scanner. `faults` adds presenter-only outcomes. */
export function Scanner({ open, onClose, title, hint, expect, onResult, faults, kind = 'bar' }) {
  const [st, set] = useState('idle'), t = useRef(0)
  useEffect(() => { if (open) set('idle'); return () => clearTimeout(t.current) }, [open, expect])
  if (!open) return null
  const go = (r) => { set('busy'); clearTimeout(t.current); t.current = setTimeout(() => { set(r === 'ok' ? 'ok' : 'bad'); t.current = setTimeout(() => onResult(r), 750) }, 900) }
  return <Over><div className="fade absolute inset-0 z-50 flex flex-col bg-night text-white" role="dialog" aria-modal="true" aria-label={title}>
    <div className="flex items-center justify-between px-4 pb-2 pt-4"><h2 className="text-[20px] font-bold">{title}</h2><button type="button" aria-label="Close scanner" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full bg-night3"><X size={20} /></button></div>
    <div className="relative mx-4 min-h-0 flex-1 overflow-hidden rounded-3xl"><Img n="scan" className="absolute inset-0 h-full w-full opacity-55" /><div className="absolute left-1/2 top-1/2 w-[76%] max-w-[280px] -translate-x-1/2 -translate-y-1/2">
      <div className={cx('relative overflow-hidden rounded-3xl border-[3px] bg-white p-5 text-night transition', st === 'ok' ? 'border-[#4FD18B]' : st === 'bad' ? 'border-[#FF7A6E]' : 'border-vis')}>{kind === 'qr' ? <QR v={expect} className="mx-auto aspect-square w-full" /> : <Bars v={expect} h={60} className="h-24 w-full" />}<p className="mono mt-2 text-center text-[17px]">{expect}</p>{st !== 'ok' && st !== 'bad' && <span className="scanline absolute inset-x-0 h-[3px] bg-[#E5484D] shadow-[0_0_14px_3px_#E5484D99]" />}{st === 'ok' && <span className="absolute inset-0 grid place-items-center bg-[#E4F3EA]/90"><span className="pop grid h-20 w-20 place-items-center rounded-full bg-ok text-white"><Check size={42} /></span></span>}{st === 'bad' && <span className="absolute inset-0 grid place-items-center bg-[#FCE9E7]/90"><span className="pop grid h-20 w-20 place-items-center rounded-full bg-bad text-white"><TriangleAlert size={40} /></span></span>}</div></div></div>
    <div className="px-4 pb-5 pt-3"><p className="mb-3 text-center text-fog" aria-live="polite">{st === 'busy' ? 'Reading…' : st === 'ok' ? 'Match confirmed' : st === 'bad' ? 'Check failed' : hint}</p><Btn v="vis" className="w-full" icon={ScanLine} busy={st === 'busy'} disabled={st !== 'idle'} onClick={() => go('ok')}>Scan now</Btn>
      {faults && <div className="mt-3 rounded-2xl border border-dashed border-[#6A6370] p-3"><p className="mb-2 text-[13px] text-fog">Demo only: simulate a security exception</p><div className="grid grid-cols-2 gap-2"><Btn v="night" className="!min-h-[44px] !px-2 !text-[14px]" disabled={st !== 'idle'} onClick={() => go('mismatch')}>Wrong number</Btn><Btn v="night" className="!min-h-[44px] !px-2 !text-[14px]" disabled={st !== 'idle'} onClick={() => go('damaged')}>Damaged seal</Btn></div></div>}</div>
  </div></Over>
}
export function OtpBoxes({ v, set, err, dark }) {
  return <label className="relative block"><span className="sr-only">Four digit code</span><input inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={v} onChange={(e) => set(e.target.value.replace(/\D/g, '').slice(0, 4))} className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0" /><span className="flex justify-center gap-3">{[0, 1, 2, 3].map((i) => <span key={i} className={cx('grid h-16 w-14 place-items-center rounded-2xl border-2 text-[26px] font-bold', dark ? 'bg-night2' : 'bg-white', err ? 'border-bad' : v.length === i ? (dark ? 'border-vis' : 'border-wine-700') : dark ? 'border-night4' : 'border-[#D9CFD4]')}>{v[i] || ''}</span>)}</span></label>
}

/* Contact: simulated call and chat. Customer and handler share one thread per booking. */
export function Contact({ open, onClose, mode: m0 = 'chat', name, photo, phone, thread, role, dark, replies, greet }) {
  const { s, A } = useApp(), [mode, sm] = useState(m0), [txt, st] = useState(''), [sec, ss] = useState(0), end = useRef(null), msgs = s.threads[thread] || []
  useEffect(() => { if (open) { sm(m0); ss(0) } }, [open, m0])
  useEffect(() => { if (!open || mode !== 'call') return; const t = setInterval(() => ss((x) => x + 1), 1000); return () => clearInterval(t) }, [open, mode])
  useEffect(() => { const e = end.current; if (e) e.scrollTop = e.scrollHeight }, [msgs.length, open, mode])
  if (!open) return null
  const wa = thread === 'whatsapp'
  const send = (t) => { if (!t.trim()) return; A.say(thread, role, t.trim()); st(''); if (replies) setTimeout(() => A.say(thread, 'bot', replies(t)), 1100) }
  if (mode === 'call') return <Over><div className="fade absolute inset-0 z-50 flex flex-col items-center justify-between bg-wine-950 px-6 py-14 text-white" role="dialog" aria-label={'Call with ' + name}><div className="text-center"><Img n={photo} className="mx-auto h-32 w-32 rounded-full" /><h2 className="mt-5 text-[26px] font-bold">{name}</h2><p className="mt-1 text-white/80">{phone}</p><p className="mt-3 tabular-nums" aria-live="polite">{sec < 3 ? 'Ringing…' : `Connected ${String(Math.floor((sec - 3) / 60)).padStart(2, '0')}:${String((sec - 3) % 60).padStart(2, '0')}`}</p><p className="mt-2 text-[13px] text-white/70">Simulated call, no one is being dialled</p></div><div className="flex items-center gap-6"><CallBtn I={MicOff} l="Mute" /><button type="button" aria-label="End call" onClick={onClose} className="grid h-20 w-20 place-items-center rounded-full bg-[#D6352B]"><PhoneOff size={30} /></button><CallBtn I={Volume2} l="Speaker" /></div></div></Over>
  return <Over><div className={cx('up absolute inset-0 z-50 flex flex-col', dark ? 'bg-night text-white' : wa ? 'bg-[#EFE9E2]' : 'bg-ground')} role="dialog" aria-label={'Chat with ' + name}>
    <div className={cx('flex items-center gap-3 px-3 py-3', wa ? 'bg-[#0B5A4E] text-white' : dark ? 'bg-night2' : 'bg-white')}><button type="button" aria-label="Close chat" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full"><ChevronLeft size={22} /></button><Img n={photo} className="h-10 w-10 rounded-full" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{name}</p><p className={cx('text-[13px]', wa ? 'text-white/85' : dark ? 'text-fog' : 'text-mute')}>{wa ? 'WhatsApp demo, online' : 'Booking chat'}</p></div>{phone && <button type="button" aria-label="Call" onClick={() => sm('call')} className="grid h-11 w-11 place-items-center rounded-full"><Phone size={20} /></button>}</div>
    <div ref={end} className="scroll flex min-h-0 flex-1 flex-col gap-2 p-4">{greet && <Bub t={greet} />}{msgs.map((q, i) => <Bub key={i} me={q.from === role} t={q.text} at={q.at} wa={wa} dark={dark} />)}{!greet && !msgs.length && <p className={cx('m-auto max-w-[240px] text-center', dark ? 'text-fog' : 'text-mute')}>Messages here show up on both sides of the booking.</p>}</div>
    <div className="hs gap-2 px-4 pb-2">{(wa ? ['Where are my bags?', 'Change my pickup time', 'Talk to a person'] : role === 'h' ? ["I'm outside", 'Running 5 min late', 'Please bring your ID'] : ["I'm in the lobby", 'Please call reception', 'How far are you?']).map((q) => <button key={q} type="button" onClick={() => send(q)} className={cx('min-h-[40px] shrink-0 rounded-full px-4 text-[14px] font-medium', dark ? 'bg-night3' : 'bg-white shadow-sm')}>{q}</button>)}</div>
    <form onSubmit={(e) => { e.preventDefault(); send(txt) }} className={cx('flex gap-2 p-3', dark ? 'bg-night2' : 'bg-white')} style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}><input aria-label="Message" value={txt} onChange={(e) => st(e.target.value)} placeholder="Message" className={cx('h-12 min-w-0 flex-1 rounded-full px-5 outline-none', dark ? 'bg-night3 text-white placeholder:text-fog' : 'bg-ground placeholder:text-mute')} /><button type="submit" aria-label="Send" className={cx('grid h-12 w-12 place-items-center rounded-full', dark ? 'bg-vis text-night' : wa ? 'bg-[#0B5A4E] text-white' : 'bg-wine-700 text-white')}><Send size={19} /></button></form>
  </div></Over>
}
const CallBtn = ({ I, l }) => { const [on, s] = useState(false); return <button type="button" aria-label={l} aria-pressed={on} onClick={() => s(!on)} className={cx('grid h-14 w-14 place-items-center rounded-full', on ? 'bg-white text-wine-950' : 'bg-white/15')}><I size={22} /></button> }
const Bub = ({ me, t, at, wa, dark }) => <div className={cx('fade max-w-[80%] rounded-2xl px-4 py-2.5', me ? cx('self-end', dark ? 'bg-vis text-night' : wa ? 'bg-[#D7F5CB] text-ink' : 'bg-wine-700 text-white') : cx('self-start', dark ? 'bg-night3' : 'bg-white text-ink'))}><p>{t}</p>{at && <p className="mt-0.5 text-right text-[11px] opacity-75">{tm(at)}</p>}</div>

const NI = { booking: Package, handler: UserRound, payment: CreditCard, storage: Warehouse, delivery: Truck, security: ShieldCheck, support: LifeBuoy, job: Bell, alert: TriangleAlert, chat: MessageCircle }
export const NoteIcon = ({ k, size = 19 }) => React.createElement(NI[k] || Bell, { size })
export function Toast({ dark, onOpen }) {
  const { s, A, w } = useApp(), t = s.toast[w]
  useEffect(() => { if (!t) return; const x = setTimeout(() => A.clearToast(w), 4200); return () => clearTimeout(x) }, [t?.id])
  if (!t) return null
  return <button key={t.id} type="button" onClick={() => { A.clearToast(w); onOpen(t) }} className={cx('drop absolute inset-x-3 top-3 z-[60] flex items-center gap-3 rounded-2xl p-3 text-left shadow-2xl', dark ? 'bg-vis text-night' : 'bg-ink text-white')} aria-live="polite"><span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-full', dark ? 'bg-night text-vis' : 'bg-white/15')}><NoteIcon k={t.icon} /></span><span className="min-w-0"><span className="block font-semibold">{t.title}</span><span className="block truncate text-[13px] opacity-90">{t.body}</span></span></button>
}
export { SERVICES, SIZES, BAGS, schedText, plural }
