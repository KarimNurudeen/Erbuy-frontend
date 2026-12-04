import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, errorText, money } from '../api'
import { useApi, useTitle } from '../hooks'
import { useStore } from '../store'
import { Media } from '../components/Media'
import {
  ArrowUpRight, CalendarDays, CircleCheck, ClipboardList, Heart, Minus, PhoneCall, Plus, ShieldCheck, ShoppingBag, Truck,
} from '../components/Icons'
import Recommendations, { trackView } from '../components/Recommendations'
import { Crumbs } from './Categories'
import NotFound from './NotFound'

function SaveButton({ p }) {
  const { user, notify } = useStore()
  const nav = useNavigate()
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    if (!user) return
    api('/account/wishlist/').then((list) => setSaved(list.some((x) => x.id === p.id))).catch(() => {})
  }, [user, p.id])
  const toggle = async () => {
    if (!user) { nav(`/login?next=/product/${p.slug}`); return }
    try {
      if (saved) await api(`/account/wishlist/${p.id}/`, { method: 'DELETE' })
      else await api('/account/wishlist/', { method: 'POST', body: { product: p.id } })
      setSaved(!saved); notify(saved ? 'Removed from saved items' : 'Saved to your account')
    } catch { notify('Couldn\'t update saved items') }
  }
  return (
    <button className={'btn soft save' + (saved ? ' on' : '')} onClick={toggle} aria-pressed={saved}>
      <Heart size={17} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
    </button>
  )
}

function EnquiryForm({ p }) {
  const { user } = useStore()
  const [f, setF] = useState({ name: '', email: '', phone: '', preferred_date: '', message: '' })
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')
  useEffect(() => { if (user) setF((x) => ({ ...x, name: x.name || user.name || '', email: x.email || user.email, phone: x.phone || user.phone || '' })) }, [user])
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const today = new Date().toISOString().slice(0, 10)
  const submit = async (e) => {
    e.preventDefault(); setState('busy'); setErr('')
    try {
      await api('/enquiries/', { method: 'POST', body: { ...f, product: p.slug, preferred_date: f.preferred_date || null } })
      setState('sent')
    } catch (x) { setErr(errorText(x)); setState('idle') }
  }
  if (state === 'sent') {
    return (
      <div className="enquiry sent">
        <CircleCheck className="success" size={36} strokeWidth={1.3} />
        <h3>Request received</h3>
        <p className="muted">We'll call {f.phone} to arrange your viewing of the {p.name}. A confirmation is on its way to {f.email}.</p>
      </div>
    )
  }
  return (
    <form className="enquiry" onSubmit={submit} id="enquire">
      <h3>Request a viewing</h3>
      <p className="muted small">Cars are viewed in person and paid for when you're happy — nothing is paid online.</p>
      <label className="field"><span>Full name<em>*</em></span><input required autoComplete="name" value={f.name} onChange={on('name')} /></label>
      <div className="two">
        <label className="field"><span>Phone<em>*</em></span><input type="tel" required autoComplete="tel" value={f.phone} onChange={on('phone')} /></label>
        <label className="field"><span>Email<em>*</em></span><input type="email" required autoComplete="email" value={f.email} onChange={on('email')} /></label>
      </div>
      <label className="field"><span>Preferred viewing date</span><input type="date" min={today} value={f.preferred_date} onChange={on('preferred_date')} /></label>
      <label className="field"><span>Questions</span><textarea rows="3" value={f.message} onChange={on('message')} placeholder="e.g. service history, test drive, trade-in…" /></label>
      {err && <p className="notice err">{err}</p>}
      <button className="btn dark wide" disabled={state === 'busy'}><CalendarDays size={17} /> {state === 'busy' ? 'Sending…' : 'Request a viewing'}</button>
    </form>
  )
}

export default function Product() {
  const { slug } = useParams()
  const { data: p, loading, error } = useApi(`/products/${slug}/`)
  const { add, seen } = useStore()
  const nav = useNavigate()
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  useTitle(p?.name)
  useEffect(() => { if (p) { seen(p); setQty(1); setImg(0); trackView(p.slug) } }, [p, seen])

  if (error?.status === 404) return <NotFound />
  if (loading || !p) return <div className="container page"><div className="pdp"><div className="pdp-img skel" /><div><i className="skel-line" /><i className="skel-line s" /></div></div></div>
  const out = p.stock === 0
  const enquire = p.sale_mode === 'enquire'
  const imgs = p.images?.length ? p.images : [null]
  const trail = [p.group_slug && [p.group, `/shop/${p.group_slug}`], [p.category, `/categories/${p.category_slug}`], [p.name]].filter(Boolean)
  return (
    <div className="container page">
      <Crumbs trail={trail} />
      <div className="pdp">
        <div>
          <div className="pdp-img"><Media src={imgs[img]} kind={p.category_icon} alt={p.name} /></div>
          {imgs.length > 1 && <div className="thumbs">{imgs.map((s, i) => <button key={i} className={i === img ? 'on' : ''} onClick={() => setImg(i)}><Media src={s} kind={p.category_icon} label={false} /></button>)}</div>}
        </div>
        <div className="pdp-info">
          {p.brand && <Link to={`/brands/${p.brand_slug}`} className="eyebrow-d">{p.brand}</Link>}
          <h1>{p.name}</h1>
          <p className="price lg"><b>{money(p.price)}</b></p>
          <p className={'stock' + (out ? ' out' : '')}>{enquire ? (out ? 'Sold' : 'Available to view') : out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
          <p className="desc">{p.description}</p>
          {enquire ? (
            <>
              {Object.keys(p.specs || {}).length > 0 && (
                <table className="specs"><tbody>{Object.entries(p.specs).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
              )}
              <div className="buy"><SaveButton p={p} /></div>
              {!out && <EnquiryForm p={p} />}
            </>
          ) : (
            <>
              <div className="buy">
                <div className="qty"><button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><Minus size={16} /></button><span>{qty}</span><button onClick={() => setQty((q) => Math.min(Math.min(20, p.stock || 1), q + 1))} aria-label="Increase"><Plus size={16} /></button></div>
                <button className="btn dark grow" disabled={out} onClick={() => add(p, qty)}><ShoppingBag size={17} /> Add to cart</button>
                <button className="btn soft grow" disabled={out} onClick={() => { add(p, qty, false); nav('/checkout') }}>Buy now <ArrowUpRight size={16} /></button>
                <SaveButton p={p} />
              </div>
              <ul className="perks">
                <li><PhoneCall size={20} /> We call to confirm your order — no payment online</li>
                <li><Truck size={20} /> Delivery arranged with you on the call</li>
                <li><ClipboardList size={20} /> Need different specs? Add them to your order notes</li>
                {p.warranty && <li><ShieldCheck size={20} /> {p.warranty}</li>}
              </ul>
              {Object.keys(p.specs || {}).length > 0 && (
                <>
                  <h3 className="spec-h">Specifications</h3>
                  <table className="specs"><tbody>{Object.entries(p.specs).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
                </>
              )}
            </>
          )}
        </div>
      </div>
      <Recommendations kind="similar" product={p.slug} title="Similar items" />
      <Recommendations kind="also_bought" product={p.slug} title="Customers also viewed" />
    </div>
  )
}
