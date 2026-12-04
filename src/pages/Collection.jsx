import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useApi, useTitle } from '../hooks'
import ProductCard, { Skeletons } from '../components/ProductCard'
import { Crumbs } from './Categories'

export default function Collection({ mode }) {
  const { slug } = useParams()
  const [sp, setSp] = useSearchParams()
  const sort = sp.get('sort') || ''
  const q = sp.get('q') || ''
  const maxPrice = sp.get('max_price') || ''
  const brand = sp.get('brand') || ''
  const { data: cats } = useApi('/categories/', { useCache: true })
  const { data: brands } = useApi('/brands/', { useCache: true })
  const { data: groups } = useApi('/catalog/', { useCache: true })

  const base = new URLSearchParams()
  if (mode === 'category') base.set('category', slug)
  if (mode === 'brand') base.set('brand', slug)
  if (mode === 'group') base.set('group', slug)
  if (q) base.set('q', q)
  if (sort) base.set('sort', sort)
  if (maxPrice) base.set('max_price', maxPrice)
  if (brand && mode !== 'brand') base.set('brand', brand)
  const key = base.toString() + '|' + slug

  const [items, setItems] = useState([])
  const [count, setCount] = useState(0)
  const [page, setPage] = useState(1)
  const [state, setState] = useState('loading')

  useEffect(() => {
    let live = true
    setState('loading'); setPage(1)
    api(`/products/?${base}&page_size=12`)
      .then((d) => { if (!live) return; setItems(d.results); setCount(d.count); setState('ok') })
      .catch(() => live && setState('error'))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const more = async () => {
    const n = page + 1
    const d = await api(`/products/?${base}&page_size=12&page=${n}`)
    setItems((x) => [...x, ...d.results]); setPage(n)
  }

  const cat = cats?.find((c) => c.slug === slug)
  const br = brands?.find((b) => b.slug === slug)
  const grp = groups?.find((g) => g.slug === slug)
  const isCars = mode === 'group' ? slug === 'cars' : cat?.sale_mode === 'enquire'
  const prices = isCars ? [150000, 250000, 350000, 450000] : [1000, 3000, 5000, 9000, 15000, 25000]
  const title = { group: grp?.name || '', category: cat?.name || 'Category', brand: br?.name || 'Brand', all: q ? `Results for “${q}”` : 'All products' }[mode]
  useTitle(title)
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }

  return (
    <div className="container page">
      <Crumbs trail={mode === 'group' ? [[title]] : [mode === 'brand' ? ['Brands', '/brands'] : ['Categories', '/categories'], [title]]} />
      <header className="page-head left">
        <h1>{title}</h1>
        {isCars && <p className="muted">Foreign-used cars, viewed in person. Request a viewing on any car — you pay only when you're happy with it.</p>}
      </header>
      {mode === 'group' && grp?.categories?.length > 1 && (
        <div className="chips sub-cats">{grp.categories.map((c) => <Link key={c.id} className="chip" to={`/categories/${c.slug}`}>{c.name}</Link>)}</div>
      )}
      <div className="toolbar">
        <span className="muted">{state === 'ok' ? `${count} product${count === 1 ? '' : 's'}` : ' '}</span>
        <div className="filters">
          {mode !== 'brand' && (
            <select value={brand} onChange={(e) => set('brand', e.target.value)} aria-label="Brand">
              <option value="">All brands</option>
              {brands?.map((b) => <option key={b.id} value={b.slug}>{b.name}</option>)}
            </select>
          )}
          <select value={maxPrice} onChange={(e) => set('max_price', e.target.value)} aria-label="Max price">
            <option value="">Any price</option>
            {prices.map((v) => <option key={v} value={v}>Under GH₵{v.toLocaleString()}</option>)}
          </select>
          <select value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
            <option value="">Featured</option><option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>
      {state === 'loading' && <Skeletons n={8} />}
      {state === 'error' && <p className="notice err">Couldn't load products. Please try again.</p>}
      {state === 'ok' && items.length === 0 && (
        <div className="empty"><h3>No products found</h3><p className="muted">Try removing a filter or searching for something else.</p></div>
      )}
      {state === 'ok' && items.length > 0 && <div className="grid4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      {state === 'ok' && items.length < count && <div className="center"><button className="btn dark" onClick={more}>Load more</button></div>}
    </div>
  )
}
