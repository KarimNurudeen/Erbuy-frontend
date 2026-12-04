import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorText, money } from '../api'
import { useTitle } from '../hooks'
import { useStore } from '../store'
import { Media } from '../components/Media'
import { CircleCheck, Minus, Plus } from '../components/Icons'
import { Crumbs } from './Categories'

export default function Checkout() {
  useTitle('Checkout')
  const { cart, subtotal, clear, setQty, remove, user } = useStore()
  const [f, setF] = useState({ customer_name: '', email: '', phone: '', address: '', city: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const [errs, setErrs] = useState({})
  const [order, setOrder] = useState(null)
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => {
    if (user) setF((x) => ({ ...x, customer_name: x.customer_name || user.name || '', email: x.email || user.email, phone: x.phone || user.phone || '', address: x.address || user.address || '', city: x.city || user.city || '' }))
  }, [user])

  if (order) {
    return (
      <div className="container page narrow center-text">
        <CircleCheck className="success" size={56} strokeWidth={1.2} />
        <h1>Thank you, {order.customer_name.split(' ')[0]}!</h1>
        <p>Your order <b>{order.reference}</b> has been received. Our team will call {order.phone} to confirm the details, payment and delivery.</p>
        <p className="muted">Total: {money(order.total)} · We've emailed your confirmation to {order.email}.</p>
        <div className="row-gap center"><Link className="btn dark" to="/account">Track order</Link><Link className="btn soft" to="/">Continue shopping</Link></div>
      </div>
    )
  }
  if (!cart.length) {
    return <div className="container page narrow center-text"><h1>Your cart is empty</h1><p className="muted">Add something you like and come back here.</p><Link className="btn dark" to="/shop/laptops">Browse laptops</Link></div>
  }
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErrs({})
    try {
      const o = await api('/orders/', { method: 'POST', body: { ...f, items: cart.map((i) => ({ product: i.id, quantity: i.qty })) } })
      clear(); setOrder(o)
      window.scrollTo(0, 0)
    } catch (err) { setErrs(err.data && Object.keys(err.data).length ? err.data : { _: errorText(err) }) }
    finally { setBusy(false) }
  }
  const field = ({ k, label, type = 'text', req = true, ...r }) => (
    <label className="field"><span>{label}{req && <em>*</em>}</span>
      <input type={type} required={req} value={f[k]} onChange={on(k)} {...r} />
      {errs[k] && <small className="err">{[].concat(errs[k]).join(' ')}</small>}
    </label>
  )
  return (
    <div className="container page">
      <Crumbs trail={[['Checkout']]} />
      <header className="page-head left"><h1>Checkout</h1>{!user && <p className="muted"><Link to="/login?next=/checkout">Sign in</Link> to fill in your details automatically, or continue as a guest.</p>}</header>
      <div className="checkout">
        <form onSubmit={submit} className="co-form">
          <h3>Your details</h3>
          {field({ k: 'customer_name', label: 'Full name', autoComplete: 'name' })}
          <div className="two">{field({ k: 'email', label: 'Email', type: 'email', autoComplete: 'email' })}{field({ k: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' })}</div>
          {field({ k: 'address', label: 'Delivery address', autoComplete: 'street-address' })}
          {field({ k: 'city', label: 'City' })}
          <label className="field"><span>Order notes</span><textarea rows="3" value={f.notes} onChange={on('notes')} placeholder="Preferred specs or colour, delivery time, landmarks…" /></label>
          {(errs._ || errs.items || errs.detail) && <p className="notice err">{[].concat(errs._ || errs.items || errs.detail).join(' ')}</p>}
          <button className="btn dark wide" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
          <p className="muted small">No payment is taken online. Our team will call you to confirm your order, then arrange payment and delivery with you.</p>
        </form>
        <aside className="summary">
          <h3>Order summary</h3>
          <ul>
            {cart.map((i) => (
              <li key={i.id}><Media src={i.image} kind={i.icon} className="thumb" label={false} />
                <div><span>{i.name}</span>
                  <div className="qty sm"><button type="button" onClick={() => setQty(i.id, i.qty - 1)} aria-label="Decrease"><Minus size={14} /></button><span>{i.qty}</span><button type="button" onClick={() => setQty(i.id, i.qty + 1)} aria-label="Increase"><Plus size={14} /></button><button type="button" className="link" onClick={() => remove(i.id)}>Remove</button></div>
                </div><b>{money(i.price * i.qty)}</b></li>
            ))}
          </ul>
          <div className="row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
          <div className="row"><span>Delivery</span><b>Arranged with you</b></div>
          <div className="row total"><span>Total</span><b>{money(subtotal)}</b></div>
        </aside>
      </div>
    </div>
  )
}
