import { Link } from 'react-router-dom'
import { useApi, useTitle } from '../hooks'
import { BrandLogo } from '../components/Media'
import { Crumbs } from './Categories'

export default function Brands() {
  useTitle('All Brands')
  const { data, loading } = useApi('/brands/', { useCache: true })
  return (
    <div className="container page">
      <Crumbs trail={[['Brands at Eritbuy']]} />
      <header className="page-head"><h1>All Brands</h1></header>
      <div className="grid4 brands">
        {loading && Array.from({ length: 8 }, (_, i) => <div key={i} className="brand-card skel" />)}
        {data?.map((b) => (
          <Link key={b.id} to={`/brands/${b.slug}`} className="brand-card">
            <div className="brand-card-logo"><BrandLogo brand={b} /></div>
            <small>{b.product_count} product{b.product_count === 1 ? '' : 's'}</small>
          </Link>
        ))}
      </div>
    </div>
  )
}
