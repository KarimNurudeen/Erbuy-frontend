import { useState } from 'react'
import { api, money } from '../api'
import { useTitle } from '../hooks'
import { Crumbs } from './Categories'

export default function Account() {
  useTitle('Track your order')
  const [f, setF] = useState({ reference: '', email: '' })
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setRes(null)
    try { setRes(await api(`/orders/track/?reference=${encodeURIComponent(f.reference)}&email=${encodeURIComponent(f.email)}`)) }
    catch (x) { setErr(x.data?.detail || 'Something went wrong.') }
  }
  const steps = ['New request', 'Confirmed with customer', 'Paid', 'Shipped', 'Delivered']
  return (
    <div className="container page">
      <Crumbs trail={[['Account']]} />
      <header className="page-head"><h1>Track your order</h1><p className="muted">Enter the reference from your confirmation and the email you used.</p></header>
      <form className="narrow-form" onSubmit={submit}>
        <label className="field"><span>Order reference<em>*</em></span><input required placeholder="EB000123" value={f.reference} onChange={(e) => setF({ ...f, reference: e.target.value })} /></label>
        <label className="field"><span>Email<em>*</em></span><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        {err && <p className="notice err">{err}</p>}
        <div className="center"><button className="btn navy">Find order</button></div>
      </form>
      {res && (
        <div className="narrow-form track">
          <h3>{res.reference} · {money(res.total)}</h3>
          <ol className="steps">{steps.map((s, i) => <li key={s} className={i <= steps.indexOf(res.status) ? 'on' : ''}>{s}</li>)}</ol>
          {res.status === 'Cancelled' && <p className="notice err">This order was cancelled.</p>}
          <ul>{res.items.map((i, k) => <li key={k}>{i.quantity} × {i.name}</li>)}</ul>
        </div>
      )}
    </div>
  )
}
