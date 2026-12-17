import React from 'react'
import { House, Package, Warehouse, Bell, UserRound } from 'lucide-react'
import { useApp } from '../store.jsx'
import { Toast, cx } from '../ui/kit.jsx'
import { Splash, Onboard, Login, Register, Otp, Forgot, NewPw } from './Auth.jsx'
import Book from './Book.jsx'
import { Home, Confirmed, Bookings, Detail, Track, Security, Storage, DeliverReq, Notes } from './Main.jsx'
import { Account, Profile, Addresses, Payments, Prefs, Policy, Support, Issue } from './Account.jsx'
const V = { splash: Splash, onboard: Onboard, login: Login, register: Register, otp: Otp, forgot: Forgot, newpw: NewPw, home: Home, book: Book, confirmed: Confirmed, bookings: Bookings, detail: Detail, track: Track, security: Security, storage: Storage, deliverReq: DeliverReq, notes: Notes, account: Account, profile: Profile, addresses: Addresses, payments: Payments, prefs: Prefs, policy: Policy, support: Support, issue: Issue }
const TABS = [['home', House, 'Home'], ['bookings', Package, 'Bookings'], ['storage', Warehouse, 'Storage'], ['notes', Bell, 'Alerts'], ['account', UserRound, 'Account']]
export default function CustomerApp() {
  const { s, reset, go } = useApp(), st = s.nav.c, top = st[st.length - 1], C = V[top.n] || Home, tab = TABS.some((t) => t[0] === top.n), un = s.notes.c.filter((n) => !n.read).length
  return <div className="relative flex h-full flex-col overflow-hidden bg-ground"><main key={top.k || top.n} className={cx('min-h-0 flex-1', !tab && 'in')}><C p={top.p || {}} /></main>
    {tab && <nav aria-label="Main" className="flex shrink-0 border-t border-line bg-white px-2 pt-1.5" style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>{TABS.map(([k, I, l]) => { const on = top.n === k; return <button key={k} type="button" aria-current={on ? 'page' : undefined} onClick={() => reset(k)} className={cx('relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 text-[12px] font-semibold', on ? 'text-wine-700' : 'text-mute')}><span className={cx('grid h-7 w-12 place-items-center rounded-full', on && 'bg-wine-100')}><I size={21} strokeWidth={on ? 2.4 : 2} /></span>{l}{k === 'notes' && un > 0 && <span className="absolute right-[calc(50%-18px)] top-1 h-2.5 w-2.5 rounded-full bg-wine-700 ring-2 ring-white" />}</button> })}</nav>}
    <Toast onOpen={(t) => t.bid && go('track', { id: t.bid })} /></div>
}
