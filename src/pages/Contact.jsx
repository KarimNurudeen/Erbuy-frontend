import { useState } from 'react'
import { api } from '../api'
import { useTitle } from '../hooks'
import { Crumbs } from './Categories'

export default function Contact() {
  useTitle('Contact')
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '' })
  const [st, setSt] = useState('idle')
  const [errs, setErrs] = useState({})
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault(); setSt('busy'); setErrs({})
    try { await api('/contact/', { method: 'POST', body: f }); setSt('ok'); setF({ name: '', email: '', phone: '', message: '' }) }
    catch (err) { setErrs(err.data || {}); setSt('err') }
  }
  return (
    <div className="container page">
      <Crumbs trail={[['Contact']]} />
      <header className="page-head"><span className="eyebrow-d">We're here to help — get in touch with us</span><h1>Contact Us</h1></header>
      {st === 'ok' ? (
        <div className="notice ok narrow-form">Thanks — your message has been sent. Our team will get back to you soon.</div>
      ) : (
        <form className="narrow-form" onSubmit={submit}>
          <label className="field"><span>Name</span><input value={f.name} onChange={on('name')} placeholder="Name" autoComplete="name" /></label>
          <label className="field"><span>Email<em>*</em></span><input type="email" required value={f.email} onChange={on('email')} placeholder="Email" autoComplete="email" />{errs.email && <small className="err">{errs.email}</small>}</label>
          <label className="field"><span>Phone number</span><input type="tel" value={f.phone} onChange={on('phone')} placeholder="Phone number" autoComplete="tel" /></label>
          <label className="field"><span>Message<em>*</em></span><textarea required rows="4" value={f.message} onChange={on('message')} placeholder="Message" />{errs.message && <small className="err">{errs.message}</small>}</label>
          {st === 'err' && !errs.email && !errs.message && <p className="notice err">{errs.detail || "Couldn't send your message. Please try again."}</p>}
          <div className="center"><button className="btn navy" disabled={st === 'busy'}>{st === 'busy' ? 'Sending…' : 'Submit'}</button></div>
        </form>
      )}
    </div>
  )
}
