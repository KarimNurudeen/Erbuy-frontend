import { Link } from 'react-router-dom'
import { money } from '../api'
import { useStore } from '../store'
import { Media } from './Media'
import { ArrowUpRight, ShoppingBag } from './Icons'

export default function ProductCard({ p, variant = 'full' }) {
  const { add } = useStore()
  const out = p.stock === 0
  const enquire = p.sale_mode === 'enquire'
  return (
    <article className="pcard">
      <Link to={`/product/${p.slug}`} className="pcard-img" aria-label={p.name}>
        <Media src={p.image} kind={p.category_icon} alt={p.name} />
      </Link>
      {p.brand && <span className="pcard-brand">{p.brand}</span>}
      <h3 className="pcard-name"><Link to={`/product/${p.slug}`}>{p.name}</Link></h3>
      <p className="price"><b>{money(p.price)}</b></p>
      {variant === 'full' && (enquire ? (
        <Link className="btn soft wide" to={`/product/${p.slug}`}>{out ? 'Sold' : 'View details'} <ArrowUpRight size={16} /></Link>
      ) : (
        <button className="btn soft wide" disabled={out} onClick={() => add(p)}>
          <ShoppingBag size={17} /> {out ? 'Out of stock' : 'Add to cart'}
        </button>
      ))}
    </article>
  )
}

export const Skeletons = ({ n = 4 }) => (
  <div className="grid4">{Array.from({ length: n }, (_, i) => <div key={i} className="pcard skel"><div className="pcard-img" /><i /><i className="s" /></div>)}</div>
)
