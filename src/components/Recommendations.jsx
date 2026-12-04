import { useEffect, useState } from 'react'
import { api, visitorId } from '../api'
import ProductCard from './ProductCard'

// A row of recommended products. kind: similar | also_bought | for_you | popular
export default function Recommendations({ kind, product, title, limit = 4, className = 'section' }) {
  const [items, setItems] = useState(null)
  useEffect(() => {
    let live = true
    const q = new URLSearchParams({ kind, limit })
    if (product) q.set('product', product)
    if (kind === 'for_you') q.set('visitor', visitorId())
    api(`/recommendations/?${q}`).then((d) => live && setItems(d)).catch(() => live && setItems([]))
    return () => { live = false }
  }, [kind, product, limit])
  if (!items?.length) return null
  return (
    <section className={className}>
      <div className="section-head"><h2>{title}</h2></div>
      <div className="grid4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  )
}

export function trackView(slug) {
  api('/events/view/', { method: 'POST', body: { product: slug, visitor: visitorId() } }).catch(() => {})
}
