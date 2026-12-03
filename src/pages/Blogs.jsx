import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { useApi, useTitle } from '../hooks'
import { ArrowLeft, ArrowRight } from '../components/Icons'
import { Crumbs } from './Categories'
import NotFound from './NotFound'

function Article({ slug }) {
  const { data: a, error } = useApi(`/articles/${slug}/`)
  useTitle(a?.title)
  if (error) return <NotFound />
  if (!a) return <div className="container page" />
  return (
    <div className="container page article">
      <Crumbs trail={[['Articles', '/blogs'], [a.title]]} />
      {a.tag && <span className="eyebrow-d">{a.tag}</span>}
      <h1>{a.title}</h1>
      <time className="muted">{new Date(a.created_at).toLocaleDateString('en-GB', { dateStyle: 'long' })}</time>
      {a.image && <div className="aimg hero-img"><img src={a.image} alt="" /></div>}
      {a.body.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
      <Link className="btn soft" to="/blogs"><ArrowLeft size={16} /> All articles</Link>
    </div>
  )
}

export default function Blogs() {
  const { slug } = useParams()
  const [items, setItems] = useState([])
  const [next, setNext] = useState(null)
  const [loading, setLoading] = useState(true)
  useTitle(slug ? '' : 'Articles')
  useEffect(() => {
    if (slug) return
    api('/articles/?page_size=6').then((d) => { setItems(d.results); setNext(d.next ? 2 : null); setLoading(false) })
  }, [slug])
  if (slug) return <Article slug={slug} />
  const more = async () => {
    const d = await api(`/articles/?page_size=6&page=${next}`)
    setItems((x) => [...x, ...d.results]); setNext(d.next ? next + 1 : null)
  }
  return (
    <div className="container page">
      <Crumbs trail={[['Articles']]} />
      <header className="page-head"><h1>Articles</h1></header>
      {!loading && items.length === 0 && <div className="empty"><h3>No articles yet</h3></div>}
      <div className="grid3 articles">
        {items.map((a) => (
          <article key={a.id} className="acard">
            <Link to={`/blogs/${a.slug}`} className="aimg">{a.image && <img src={a.image} alt="" loading="lazy" />}</Link>
            {a.tag && <small className="muted">{a.tag}</small>}
            <h3><Link to={`/blogs/${a.slug}`}>{a.title}</Link></h3>
            <p>{a.excerpt}</p>
            <Link to={`/blogs/${a.slug}`} className="read"><span><ArrowRight size={16} /></span> Read article</Link>
          </article>
        ))}
      </div>
      {next && <div className="center"><button className="btn dark" onClick={more}>Load More</button></div>}
    </div>
  )
}
