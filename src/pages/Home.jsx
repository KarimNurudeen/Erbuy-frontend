import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { money } from '../api'
import { useApi, useTitle } from '../hooks'
import { useStore } from '../store'
import { BrandLogo, Media } from '../components/Media'
import {
  ArrowUpRight, Briefcase, Gamepad2, GraduationCap, Laptop, PackageCheck, Palette, PhoneCall, ClipboardList,
} from '../components/Icons'
import ProductCard, { Skeletons } from '../components/ProductCard'
import Recommendations from '../components/Recommendations'

function Hero() {
  const { data } = useApi('/banners/', { useCache: true })
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const slides = data || []
  useEffect(() => {
    if (paused || slides.length < 2) return
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6500)
    return () => clearInterval(t)
  }, [paused, slides.length])
  if (!slides.length) return <section className="hero skel-hero" />
  return (
    <section className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel">
      {slides.map((s, k) => (
        <div key={s.id} className={'slide' + (k === i ? ' on' : '')} aria-hidden={k !== i}>
          {s.image && <img className="slide-bg" src={s.image} alt="" />}
          <div className={'container slide-in ' + s.align}>
            {s.eyebrow && <span className="eyebrow">{s.eyebrow}</span>}
            <h1>{s.title}</h1>
            {s.subtitle && <p>{s.subtitle}</p>}
            <Link to={s.link} className="btn light" tabIndex={k === i ? 0 : -1}>{s.button_text} <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      ))}
      <div className="dashes" role="tablist">
        {slides.map((s, k) => (
          <button key={s.id} role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}`} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
            {k === i && !paused && <i />}
          </button>
        ))}
      </div>
    </section>
  )
}

function BrandMarquee() {
  const { data } = useApi('/brands/', { useCache: true })
  if (!data) return <div className="marquee" />
  const row = [...data, ...data]
  return (
    <div className="marquee" aria-label="Brands we sell">
      <div className="marquee-track">
        {row.map((b, k) => (
          <Link key={k} to={`/brands/${b.slug}`} className="marquee-item" tabIndex={k >= data.length ? -1 : 0} aria-hidden={k >= data.length}>
            <BrandLogo brand={b} />
          </Link>
        ))}
      </div>
    </div>
  )
}

function Bento() {
  return (
    <section className="container bento">
      <Link to="/categories/macbooks" className="tile tile-big">
        <img src="/img/promo-apple.jpg" alt="" />
        <div className="tile-txt">
          <span className="eyebrow">Apple</span>
          <h2>MacBook, iPhone &amp; more</h2>
          <p>Brand new and sealed, with your specs confirmed before you pay.</p>
          <span className="btn light">Shop Apple <ArrowUpRight size={16} /></span>
        </div>
      </Link>
      <Link to="/categories/laptops" className="tile tile-sm dark">
        <img src="/img/promo-dark-laptop.jpg" alt="" />
        <div className="tile-txt"><h3>Windows laptops</h3><p>HP · Dell · Lenovo · Acer</p><span className="link-arrow">Shop now <ArrowUpRight size={16} /></span></div>
      </Link>
      <Link to="/categories/smartphones" className="tile tile-sm light">
        <img src="/img/promo-iphone.jpg" alt="" />
        <div className="tile-txt"><h3>Smartphones</h3><p>iPhone · Galaxy · Xiaomi</p><span className="link-arrow">Shop now <ArrowUpRight size={16} /></span></div>
      </Link>
    </section>
  )
}

const TABS = [
  ['featured=1', 'Featured'], ['group=laptops', 'Laptops'], ['group=desktops', 'Desktops'],
  ['group=phones', 'Phones'], ['group=accessories', 'Accessories'],
]
function Discover() {
  const [tab, setTab] = useState(0)
  const { data, loading } = useApi(`/products/?${TABS[tab][0]}&page_size=4`)
  return (
    <section className="container section">
      <div className="section-head">
        <h2>Discover</h2>
        <div className="tabs" role="tablist">
          {TABS.map(([, l], k) => <button key={l} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
        <Link to="/products" className="btn dark">View all <ArrowUpRight size={16} /></Link>
      </div>
      {loading ? <Skeletons /> : <div className="grid4">{(data?.results || []).map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </section>
  )
}

function CategoryStrip() {
  const { data } = useApi('/categories/', { useCache: true })
  const list = (data || []).filter((c) => c.image).slice(0, 8)
  if (!list.length) return null
  return (
    <section className="container section">
      <div className="section-head"><h2>Shop by category</h2><Link to="/categories" className="btn dark">All categories <ArrowUpRight size={16} /></Link></div>
      <div className="cat-strip">
        {list.map((c) => (
          <Link key={c.id} to={`/categories/${c.slug}`} className="cat-chip">
            <div><img src={c.image} alt="" loading="lazy" /></div>
            <span>{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

function Duo() {
  return (
    <section className="container duo">
      <Link to="/categories/headphones" className="photo-card">
        <img src="/img/duo-audio.jpg" alt="" loading="lazy" />
        <div className="photo-card-txt"><span className="eyebrow">Audio</span><h3>Headphones, earbuds &amp; speakers</h3><span className="btn light sm">Discover <ArrowUpRight size={14} /></span></div>
      </Link>
      <Link to="/categories/keyboards-mice" className="photo-card">
        <img src="/img/duo-work.jpg" alt="" loading="lazy" />
        <div className="photo-card-txt"><span className="eyebrow">Workspace</span><h3>Monitors, keyboards &amp; mice</h3><span className="btn light sm">Discover <ArrowUpRight size={14} /></span></div>
      </Link>
    </section>
  )
}

const PICKS = [
  ['Student', 'Light, long battery life, great value', '/categories/laptops?max_price=9000', 'finder-student.jpg', GraduationCap],
  ['Business', 'Durable, secure, all-day comfort', '/categories/laptops', 'finder-business.jpg', Briefcase],
  ['Creator', 'Power for photo and video editing', '/categories/macbooks', 'finder-creator.jpg', Palette],
  ['Gamer', 'Dedicated RTX graphics, fast displays', '/categories/gaming-laptops', 'finder-gamer.jpg', Gamepad2],
]
function Finder() {
  return (
    <section className="container section">
      <div className="section-title"><span className="eyebrow-d">Laptop finder</span><h2>Which laptop is right for you?</h2><p>Start from how you'll use it — add any specs you want to your order notes.</p></div>
      <div className="finder">
        {PICKS.map(([t, d, to, img, Icon]) => (
          <Link key={t} to={to} className="finder-card">
            <div className="finder-img"><img src={`/img/${img}`} alt="" loading="lazy" /></div>
            <div className="finder-txt"><h3><Icon size={20} strokeWidth={1.6} /> {t}</h3><p>{d}</p><span className="link-arrow">Browse <ArrowUpRight size={16} /></span></div>
          </Link>
        ))}
      </div>
    </section>
  )
}

const SHOW = [
  { t: 'Laptops', to: '/categories/laptops', img: '/img/show-laptops.jpg' },
  { t: 'Smartphones', to: '/categories/smartphones', img: '/img/show-phones.jpg' },
  { t: 'Audio', to: '/categories/earbuds', img: '/img/show-audio.jpg' },
]
function Showcase() {
  const [a, setA] = useState(0)
  return (
    <section className="container showcase">
      <div className="showcase-img">
        {SHOW.map((x, k) => <img key={x.t} src={x.img} alt="" className={k === a ? 'on' : ''} loading="lazy" />)}
      </div>
      <ul>
        {SHOW.map((x, k) => (
          <li key={x.t}><Link to={x.to} className={k === a ? 'on' : ''} onMouseEnter={() => setA(k)} onFocus={() => setA(k)}>{x.t}</Link></li>
        ))}
      </ul>
    </section>
  )
}

const STEPS = [
  [Laptop, 'Choose what you need', 'Laptops, desktops, phones and accessories — add them to your cart.'],
  [ClipboardList, 'Place your order', 'No payment and no card details online. It takes under a minute.'],
  [PhoneCall, 'We call to confirm', 'Our team confirms your order, payment and delivery with you.'],
  [PackageCheck, 'Track it', 'Follow every order from your account. Buying a car? Book a viewing and pay in person.'],
]
function HowItWorks() {
  return (
    <section className="how" id="how-it-works">
      <div className="container">
        <div className="section-title light"><span className="eyebrow-d">How ordering works</span><h2>Simple, personal, no surprises</h2></div>
        <ol className="steps-grid">
          {STEPS.map(([Icon, t, d], k) => (
            <li key={t}><Icon size={28} strokeWidth={1.4} className="step-ic" /><small>Step {k + 1}</small><h3>{t}</h3><p>{d}</p></li>
          ))}
        </ol>
        <div className="center"><Link to="/shop/laptops" className="btn light">Start with laptops <ArrowUpRight size={16} /></Link></div>
      </div>
    </section>
  )
}

function Recent() {
  const { recent } = useStore()
  const list = useMemo(() => recent.slice(0, 4), [recent])
  if (!list.length) return null
  return (
    <section className="container section">
      <div className="section-head"><h2>Recently viewed</h2></div>
      <div className="grid4">
        {list.map((p) => (
          <Link key={p.id} to={`/product/${p.slug}`} className="pcard">
            <div className="pcard-img"><Media src={p.image} kind={p.category_icon} alt={p.name} /></div>
            <h3 className="pcard-name">{p.name}</h3><p className="price"><b>{money(p.price)}</b></p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function recentTitle() {
  try { return JSON.parse(localStorage.getItem('et_recent'))?.length ? 'Recommended for you' : 'Popular right now' } catch { return 'Popular right now' }
}

function CarsRow() {
  const { data, loading } = useApi('/products/?group=cars&page_size=4')
  if (!loading && !data?.results?.length) return null
  return (
    <section className="container section">
      <div className="section-head">
        <div><h2>Cars</h2><p className="muted">Enquire online, view in person, pay when you're happy.</p></div>
        <Link to="/shop/cars" className="btn dark">All cars <ArrowUpRight size={16} /></Link>
      </div>
      {loading ? <Skeletons /> : <div className="grid4">{data.results.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </section>
  )
}

function LaptopRow() {
  const { data, loading } = useApi('/products/?group=laptops&page_size=10')
  const [pos, setPos] = useState(0)
  return (
    <section className="container section">
      <div className="section-head"><h2>The laptop collection</h2><Link to="/shop/laptops" className="btn dark">View all <ArrowUpRight size={16} /></Link></div>
      {loading ? <Skeletons /> : (
        <>
          <div className="scroller" onScroll={(e) => setPos(e.target.scrollLeft / (e.target.scrollWidth - e.target.clientWidth || 1))}>
            {(data?.results || []).map((p) => <div key={p.id} className="snap"><ProductCard p={p} variant="plain" /></div>)}
          </div>
          <div className="progress" aria-hidden="true"><i style={{ width: `${25 + pos * 75}%` }} /></div>
        </>
      )}
    </section>
  )
}

function Journal() {
  const { data } = useApi('/articles/?page_size=3')
  if (!data?.results?.length) return null
  return (
    <section className="container section">
      <div className="section-head"><h2>Guides &amp; articles</h2><Link to="/blogs" className="btn dark">All articles <ArrowUpRight size={16} /></Link></div>
      <div className="grid3">
        {data.results.map((a) => (
          <Link key={a.id} to={`/blogs/${a.slug}`} className="acard">
            <div className="aimg">{a.image && <img src={a.image} alt="" loading="lazy" />}</div>
            {a.tag && <small className="muted">{a.tag}</small>}
            <h3>{a.title}</h3><p>{a.excerpt}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  useTitle()
  return (
    <>
      <Hero />
      <BrandMarquee />
      <Bento />
      <Discover />
      <CategoryStrip />
      <Duo />
      <Finder />
      <Showcase />
      <CarsRow />
      <HowItWorks />
      <Recommendations kind="for_you" title={recentTitle()} limit={4} className="container section" />
      <Recent />
      <LaptopRow />
      <Journal />
    </>
  )
}
