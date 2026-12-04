import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { api, money } from '../api'
import { useStore } from '../store'
import { Media } from './Media'
import { ArrowRight, ArrowUpRight, Close, Menu, Minus, Plus, Search, ShoppingBag, Social, Trash2, User } from './Icons'

export const Logo = ({ light = false }) => (
  <Link to="/" className={'logo' + (light ? ' light' : '')} aria-label="Eritbuy home">
    <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill={light ? '#ffffff' : '#000000'} />
      <path d="M12 12h16v4H17v4h9v4h-9v4h11v4H12z" fill={light ? '#000000' : '#ffffff'} />
    </svg>
    <span>erit<b>buy</b></span>
    <small>tech &amp; cars</small>
  </Link>
)

export function Announcement() {
  return <div className="announce">Laptops, desktops, phones and accessories online · Cars by viewing appointment</div>
}

const NAV = [
  ['/', 'Home'], ['/shop/laptops', 'Laptops'], ['/shop/desktops', 'Desktops'], ['/shop/phones', 'Phones'],
  ['/shop/cars', 'Cars'], ['/shop/accessories', 'Accessories'], ['/brands', 'Brands'], ['/contact', 'Contact'],
]

export function Header() {
  const { count, setDrawer, setSearchOpen, user } = useStore()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setMenu(false) }, [pathname])

  return (
    <header className="header">
      <div className="container header-in">
        <button className="icon-btn burger" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
          {menu ? <Close size={22} /> : <Menu size={22} />}
        </button>
        <Logo />
        <nav className={'nav' + (menu ? ' open' : '')} aria-label="Main">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search"><Search size={22} strokeWidth={1.7} /></button>
          <Link className={'icon-btn' + (user ? ' signed-in' : '')} to={user ? '/account' : '/login'} aria-label={user ? 'My account' : 'Sign in'}><User size={22} strokeWidth={1.7} /></Link>
          <button className="cart-pill" onClick={() => setDrawer(true)} aria-label={`Cart, ${count} items`}>{count}</button>
        </div>
      </div>
    </header>
  )
}

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore()
  const [q, setQ] = useState('')
  const [res, setRes] = useState([])
  const nav = useNavigate()
  const ref = useRef()

  useEffect(() => {
    if (searchOpen) setTimeout(() => ref.current?.focus(), 50)
    const onKey = (e) => { if (e.key === 'Escape') setSearchOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searchOpen, setSearchOpen])

  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return }
    const t = setTimeout(() => {
      api(`/products/?q=${encodeURIComponent(q)}&page_size=5`).then((d) => setRes(d.results)).catch(() => {})
    }, 220)
    return () => clearTimeout(t)
  }, [q])

  if (!searchOpen) return null
  const go = (e) => { e.preventDefault(); setSearchOpen(false); nav(`/products?q=${encodeURIComponent(q)}`) }
  return (
    <div className="overlay" onClick={() => setSearchOpen(false)}>
      <div className="search-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
        <form onSubmit={go} className="search-form">
          <Search size={20} />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search laptops, phones, cars…" />
          <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close"><Close size={20} /></button>
        </form>
        {res.length > 0 && (
          <ul className="search-res">
            {res.map((p) => (
              <li key={p.id}>
                <Link to={`/product/${p.slug}`} onClick={() => setSearchOpen(false)}>
                  <Media src={p.image} kind={p.category_icon} className="thumb" label={false} />
                  <span>{p.name}<small>{p.brand}</small></span>
                  <b>{money(p.price)}</b>
                </Link>
              </li>
            ))}
            <li className="all"><button onClick={go}>See all results for “{q}” <ArrowRight size={16} /></button></li>
          </ul>
        )}
        {q.length >= 2 && res.length === 0 && <p className="muted pad">No quick matches — press Enter to search everything.</p>}
        {q.length < 2 && (
          <div className="chips pad">
            {['MacBook', 'iMac', 'iPhone', 'Galaxy', 'RAV4'].map((t) => <button key={t} className="chip" onClick={() => setQ(t)}>{t}</button>)}
          </div>
        )}
      </div>
    </div>
  )
}

export function CartDrawer() {
  const { drawer, setDrawer, cart, setQty, remove, subtotal } = useStore()
  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : ''
    const onKey = (e) => { if (e.key === 'Escape') setDrawer(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawer, setDrawer])
  return (
    <div className={'drawer-wrap' + (drawer ? ' open' : '')} aria-hidden={!drawer}>
      <div className="drawer-bg" onClick={() => setDrawer(false)} />
      <aside className="drawer" aria-label="Cart">
        <div className="drawer-head"><h3>Your cart</h3><button className="icon-btn" onClick={() => setDrawer(false)} aria-label="Close"><Close size={22} /></button></div>
        {cart.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={40} strokeWidth={1.2} />
            <p>Nothing added yet.</p>
            <Link className="btn dark" to="/shop/laptops" onClick={() => setDrawer(false)}>Browse laptops <ArrowUpRight size={16} /></Link>
          </div>
        ) : (
          <>
            <ul className="drawer-list">
              {cart.map((i) => (
                <li key={i.id}>
                  <Media src={i.image} kind={i.icon} className="thumb" label={false} />
                  <div>
                    <Link to={`/product/${i.slug}`} onClick={() => setDrawer(false)}>{i.name}</Link>
                    <b>{money(i.price)}</b>
                    <div className="qty sm">
                      <button onClick={() => setQty(i.id, i.qty - 1)} aria-label="Decrease"><Minus size={14} /></button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.id, i.qty + 1)} aria-label="Increase"><Plus size={14} /></button>
                      <button className="link" onClick={() => remove(i.id)} aria-label="Remove"><Trash2 size={15} /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <div className="row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
              <p className="muted small">No payment online — we call to confirm your order, payment and delivery.</p>
              <Link className="btn dark wide" to="/checkout" onClick={() => setDrawer(false)}>Checkout <ArrowUpRight size={16} /></Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export function Footer() {
  const [email, setEmail] = useState('')
  const [ok, setOk] = useState(false)
  const [accept, setAccept] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (!accept) return setErr('Please accept the privacy policy.')
    try { await api('/subscribe/', { method: 'POST', body: { email } }); setOk(true); setEmail('') }
    catch (x) { setErr(x.data?.detail || 'Enter a valid email address.') }
  }
  return (
    <footer className="footer container">
      <div className="footer-card">
        <Logo light />
        <p className="footer-about">Laptops, desktops, phones, cars and accessories from brands you know. Order online and our team calls to confirm — and view any car in person before you buy.</p>
        <div className="socials">
          {['x', 'facebook', 'instagram', 'tiktok', 'youtube'].map((s) => <a key={s} href="#" aria-label={s} onClick={(e) => e.preventDefault()}><Social name={s} /></a>)}
        </div>
        <div className="footer-cols">
          <div><span className="muted-l">Visit us</span><p>Address coming soon</p></div>
          <div><span className="muted-l">Talk to us</span><p>Phone: to be added</p><p>Email: to be added</p></div>
          <div><span className="muted-l">Quick links</span>
            <Link to="/shop/laptops">Laptops</Link><Link to="/shop/cars">Cars</Link><Link to="/blogs">Guides</Link><Link to="/contact">Contact</Link><Link to="/account">My account</Link>
          </div>
        </div>
        <form className="newsletter" onSubmit={submit}>
          <h4>Get new arrivals by email</h4>
          {ok ? <p className="ok-l">Thanks — you're on the list.</p> : (
            <>
              <div className="nl-row">
                <input type="email" required placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
                <button className="btn light" type="submit">Subscribe <ArrowUpRight size={16} /></button>
              </div>
              <label className="check"><input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} /> I accept the terms of <u>Privacy policy</u></label>
              {err && <p className="err-l">{err}</p>}
            </>
          )}
        </form>
      </div>
      <div className="legal">
        <span>© {new Date().getFullYear()} Eritbuy.</span>
        <a href="#" onClick={(e) => e.preventDefault()}>Privacy policy</a>
        <a href="#" onClick={(e) => e.preventDefault()}>Returns policy</a>
        <a href="#" onClick={(e) => e.preventDefault()}>Terms of service</a>
      </div>
    </footer>
  )
}
