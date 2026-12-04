import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorText, money } from '../api'
import { useApi, useTitle } from '../hooks'
import { useStore } from '../store'
import ProductCard, { Skeletons } from '../components/ProductCard'
import { LogOut } from '../components/Icons'
import { Crumbs } from './Categories'

const STEPS = ['New order', 'Confirmed with customer', 'Paid', 'Shipped', 'Delivered']

function Progress({ status }) {
  if (status === 'Cancelled') return <p className="notice err">This order was cancelled.</p>
  const at = STEPS.indexOf(status)
  return <ol className="steps">{STEPS.map((s, i) => <li key={s} className={i <= at ? 'on' : ''}>{s}</li>)}</ol>
}

function TrackForm() {
  const [f, setF] = useState({ reference: '', email: '' })
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setRes(null)
    try { setRes(await api(`/orders/track/?reference=${encodeURIComponent(f.reference.trim())}&email=${encodeURIComponent(f.email.trim())}`)) }
    catch (x) { setErr(errorText(x)) }
  }
  return (
    <div id="track">
      <h2>Track an order</h2>
      <p className="muted">Enter the reference from your confirmation email and the email you used.</p>
      <form onSubmit={submit}>
        <label className="field"><span>Order reference<em>*</em></span><input required placeholder="ET000123" value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} /></label>
        <label className="field"><span>Email<em>*</em></span><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        {err && <p className="notice err">{err}</p>}
        <button className="btn dark">Find order</button>
      </form>
      {res && (
        <div className="track">
          <h3>{res.reference} · {money(res.total)}</h3>
          <p className="muted small">Payment: {res.payment}</p>
          <Progress status={res.status} />
          <ul>{res.items.map((i, k) => <li key={k}>{i.quantity} × {i.name}</li>)}</ul>
        </div>
      )}
    </div>
  )
}

function Orders() {
  const { data, loading, error } = useApi('/account/orders/')
  if (loading) return <Skeletons n={2} />
  if (error) return <p className="notice err">Couldn't load your orders.</p>
  if (!data.results.length) return <div className="empty"><h3>No orders yet</h3><p className="muted">When you place an order it will show up here.</p><Link className="btn dark" to="/shop/laptops">Start shopping</Link></div>
  return (
    <div className="order-list">
      {data.results.map((o) => (
        <article key={o.reference} className="order">
          <header>
            <div><b>{o.reference}</b><small className="muted">{new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>
            <div className="right"><b>{money(o.total)}</b><small className="muted">{o.payment_label}</small></div>
          </header>
          <Progress status={o.status_label} />
          <ul>{o.items.map((i, k) => <li key={k}>{i.quantity} × {i.product_slug ? <Link to={`/product/${i.product_slug}`}>{i.name}</Link> : i.name}</li>)}</ul>
        </article>
      ))}
    </div>
  )
}

function Saved() {
  const [items, setItems] = useState(null)
  useEffect(() => { api('/account/wishlist/').then(setItems).catch(() => setItems([])) }, [])
  if (!items) return <Skeletons n={4} />
  if (!items.length) return <div className="empty"><h3>Nothing saved yet</h3><p className="muted">Tap “Save” on any product to keep it here.</p></div>
  return <div className="grid4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}

function Details() {
  const { user, setUser } = useStore()
  const [f, setF] = useState({ name: user.name || '', phone: user.phone || '', address: user.address || '', city: user.city || '' })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg('')
    try { setUser(await api('/auth/me/', { method: 'PATCH', body: f })); setMsg('Saved.') }
    catch (x) { setMsg(errorText(x)) } finally { setBusy(false) }
  }
  return (
    <form className="narrow-form left" onSubmit={save}>
      <label className="field"><span>Email</span><input value={user.email} disabled /></label>
      <label className="field"><span>Full name</span><input autoComplete="name" value={f.name} onChange={on('name')} /></label>
      <label className="field"><span>Phone number</span><input type="tel" autoComplete="tel" value={f.phone} onChange={on('phone')} /></label>
      <label className="field"><span>Delivery address</span><input autoComplete="street-address" value={f.address} onChange={on('address')} /></label>
      <label className="field"><span>City</span><input value={f.city} onChange={on('city')} /></label>
      <p className="muted small">Saved details fill in automatically at checkout.</p>
      {msg && <p className="notice">{msg}</p>}
      <button className="btn dark" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button>
    </form>
  )
}

const TABS = [['orders', 'Orders', Orders], ['saved', 'Saved items', Saved], ['details', 'My details', Details]]

export default function Account() {
  const { user, signOut } = useStore()
  const [tab, setTab] = useState('orders')
  useTitle(user ? 'My account' : 'Account')

  if (user === undefined) return <div className="container page"><Skeletons n={2} /></div>
  if (!user) {
    return (
      <div className="container page">
        <Crumbs trail={[['Account']]} />
        <div className="account-split">
          <div>
            <h2>Sign in</h2>
            <p className="muted">See all your orders, save items for later and check out faster. We email you a code — no password to remember.</p>
            <Link className="btn dark" to="/login">Sign in with email</Link>
          </div>
          <TrackForm />
        </div>
      </div>
    )
  }
  const Panel = TABS.find((t) => t[0] === tab)[2]
  return (
    <div className="container page">
      <Crumbs trail={[['My account']]} />
      <header className="page-head left account-head">
        <div><h1>{user.name ? `Hi, ${user.name.split(' ')[0]}` : 'My account'}</h1><p className="muted">{user.email}</p></div>
        <button className="btn soft" onClick={signOut}><LogOut size={16} /> Sign out</button>
      </header>
      <div className="tabs left" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <div className="tab-panel"><Panel /></div>
    </div>
  )
}
