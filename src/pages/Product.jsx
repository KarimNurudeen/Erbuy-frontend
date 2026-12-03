import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { money } from '../api'
import { useApi, useTitle } from '../hooks'
import { useStore } from '../store'
import { Media } from '../components/Media'
import { ArrowUpRight, ClipboardList, Minus, PhoneCall, Plus, ShieldCheck, ShoppingBag, Truck } from '../components/Icons'
import ProductCard from '../components/ProductCard'
import { Crumbs } from './Categories'
import NotFound from './NotFound'

export default function Product() {
  const { slug } = useParams()
  const { data: p, loading, error } = useApi(`/products/${slug}/`)
  const { data: related } = useApi(`/products/${slug}/related/`)
  const { add, seen } = useStore()
  const nav = useNavigate()
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  useTitle(p?.name)
  useEffect(() => { if (p) { seen(p); setQty(1); setImg(0) } }, [p, seen])

  if (error?.status === 404) return <NotFound />
  if (loading || !p) return <div className="container page"><div className="pdp"><div className="pdp-img skel" /><div><i className="skel-line" /><i className="skel-line s" /></div></div></div>
  const out = p.stock === 0
  const imgs = p.images?.length ? p.images : [null]
  return (
    <div className="container page">
      <Crumbs trail={[[p.category, `/categories/${p.category_slug}`], [p.name]]} />
      <div className="pdp">
        <div>
          <div className="pdp-img"><Media src={imgs[img]} kind={p.category_icon} alt={p.name} /></div>
          {imgs.length > 1 && <div className="thumbs">{imgs.map((s, i) => <button key={i} className={i === img ? 'on' : ''} onClick={() => setImg(i)}><Media src={s} kind={p.category_icon} label={false} /></button>)}</div>}
        </div>
        <div className="pdp-info">
          {p.brand && <Link to={`/brands/${p.brand_slug}`} className="eyebrow-d">{p.brand}</Link>}
          <h1>{p.name}</h1>
          <p className="price lg">
            <b>{money(p.price)}</b>
          </p>
          <p className={'stock' + (out ? ' out' : '')}>{out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock'}</p>
          <p className="desc">{p.description}</p>
          <div className="buy">
            <div className="qty"><button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease"><Minus size={16} /></button><span>{qty}</span><button onClick={() => setQty((q) => Math.min(Math.min(20, p.stock || 1), q + 1))} aria-label="Increase"><Plus size={16} /></button></div>
            <button className="btn dark grow" disabled={out} onClick={() => add(p, qty)}><ShoppingBag size={17} /> Add to order</button>
            <button className="btn navy grow" disabled={out} onClick={() => { add(p, qty, false); nav('/checkout') }}>Request order <ArrowUpRight size={16} /></button>
          </div>
          <ul className="perks">
            <li><ClipboardList size={20} /> Need different specs? Add them to your order request</li>
            <li><PhoneCall size={20} /> We call to confirm availability and final price — no online payment</li>
            <li><Truck size={20} /> Delivery arranged with you on the call</li>
            {p.warranty && <li><ShieldCheck size={20} /> {p.warranty}</li>}
          </ul>
          {Object.keys(p.specs || {}).length > 0 && (
            <>
              <h3 className="spec-h">Specifications</h3>
              <table className="specs"><tbody>{Object.entries(p.specs).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
            </>
          )}
        </div>
      </div>
      {related?.length > 0 && (
        <section className="section"><div className="section-title"><h2>You may also like</h2></div><div className="grid4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div></section>
      )}
    </div>
  )
}
