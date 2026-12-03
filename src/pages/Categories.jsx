import { Link } from 'react-router-dom'
import { useApi, useTitle } from '../hooks'
import { Media } from '../components/Media'

export const Crumbs = ({ trail }) => (
  <nav className="crumbs" aria-label="Breadcrumb">
    <Link to="/">Home</Link>
    {trail.map(([label, to], i) => <span key={i}><i>—</i>{to ? <Link to={to}>{label}</Link> : <em>{label}</em>}</span>)}
  </nav>
)

export default function Categories() {
  useTitle('Shop by Category')
  const { data, loading } = useApi('/catalog/', { useCache: true })
  return (
    <div className="container page">
      <Crumbs trail={[['Shop by Category']]} />
      <header className="page-head"><h1>Shop by collection</h1></header>
      {loading && <div className="grid3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="cat skel"><div className="cat-img" /></div>)}</div>}
      {data?.map((g) => (
        <section key={g.id} className="cat-group">
          <h2>{g.name}</h2>
          <div className="grid3">
            {g.categories.map((c) => (
              <Link key={c.id} to={`/categories/${c.slug}`} className="cat">
                <div className="cat-img"><Media src={c.image} kind={c.icon} alt={c.name} /></div>
                <h3>{c.name}</h3>
                <p>{c.product_count} product{c.product_count === 1 ? '' : 's'}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
