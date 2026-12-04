// Built-in catalogue used when the site is deployed without a backend (VITE_API_URL not set).
// It answers the same GET requests as the Django API, from a snapshot in demo-data.json.
// Regenerate the snapshot from the backend whenever the catalogue changes.

const fail = (status, detail) => { throw Object.assign(new Error(detail), { status, data: { detail } }) }
const NOT_OPEN = 'Online orders, sign-in and car enquiries open soon. This isn\'t connected yet — please check back shortly.'

const listFields = ({ description, specs, warranty, images, ...p }) => p

function paginate(items, params, size = 12) {
  const pageSize = Math.min(Number(params.get('page_size')) || size, 48)
  const page = Number(params.get('page')) || 1
  const results = items.slice((page - 1) * pageSize, page * pageSize)
  return { count: items.length, next: page * pageSize < items.length ? page + 1 : null, previous: page > 1 ? page - 1 : null, results }
}

function products(all, params) {
  let list = all
  const f = (k) => params.get(k)
  if (f('category')) list = list.filter((p) => p.category_slug === f('category'))
  if (f('brand')) list = list.filter((p) => p.brand_slug === f('brand'))
  if (f('group')) list = list.filter((p) => p.group_slug === f('group') || p.group === f('group'))
  if (f('featured') === '1') list = list.filter((p) => p.is_featured)
  if (f('q')) {
    const q = f('q').toLowerCase()
    list = list.filter((p) => [p.name, p.brand, p.category].some((v) => v?.toLowerCase().includes(q)))
  }
  if (f('min_price')) list = list.filter((p) => Number(p.price) >= Number(f('min_price')))
  if (f('max_price')) list = list.filter((p) => Number(p.price) <= Number(f('max_price')))
  const sort = { price_asc: (a, b) => a.price - b.price, price_desc: (a, b) => b.price - a.price, newest: (a, b) => b.id - a.id }[f('sort')]
  if (sort) list = [...list].sort(sort)
  return paginate(list.map(listFields), params)
}

// Same idea as the server's built-in engine, on the snapshot: same department, then category, brand and price.
function similar(all, p, limit) {
  const score = (x) => (x.category_slug === p.category_slug ? 3 : 0) + (x.brand_slug && x.brand_slug === p.brand_slug ? 1.5 : 0)
    + Math.max(0, 1 - Math.abs(x.price - p.price) / Math.max(x.price, p.price, 1))
  return all.filter((x) => x.id !== p.id && x.group_slug === p.group_slug).sort((a, b) => score(b) - score(a)).slice(0, limit).map(listFields)
}

function recommendations(all, params) {
  const limit = Math.min(Number(params.get('limit')) || 4, 12)
  const kind = params.get('kind')
  if (kind === 'similar') return similar(all, all.find((x) => x.slug === params.get('product')) || fail(404, 'Not found.'), limit)
  if (kind === 'also_bought') return [] // needs real shopper history
  let recent = []
  try { recent = JSON.parse(localStorage.getItem('et_recent')) || [] } catch { /* ignore */ }
  const seen = new Set(recent.map((x) => x.id))
  const base = recent.map((r) => all.find((x) => x.id === r.id)).filter(Boolean)
  const picks = base.flatMap((p) => similar(all, p, limit)).filter((x) => !seen.has(x.id))
  const featured = all.filter((x) => x.is_featured && !seen.has(x.id)).map(listFields)
  return [...new Map([...picks, ...featured].map((x) => [x.id, x])).values()].slice(0, limit)
}

export async function demoApi(path, opts = {}) {
  if (path.startsWith('/events/')) return {}
  if (opts.method && opts.method !== 'GET') fail(503, NOT_OPEN)
  if (path.startsWith('/auth/') || path.startsWith('/account/')) fail(401, NOT_OPEN)
  const { default: db } = await import('./demo-data.json')
  const [route, query = ''] = path.split('?')
  const params = new URLSearchParams(query)
  const parts = route.split('/').filter(Boolean)

  if (parts[0] === 'products') {
    if (parts.length === 1) return products(db.products, params)
    const p = db.products.find((x) => x.slug === parts[1]) || fail(404, 'Not found.')
    if (parts[2] === 'related') return similar(db.products, p, 4)
    return p
  }
  if (parts[0] === 'articles') {
    if (parts.length === 1) return paginate(db.articles, params)
    return db.articles.find((a) => a.slug === parts[1]) || fail(404, 'Not found.')
  }
  if (parts[0] === 'orders') fail(404, 'Order tracking opens soon.')
  if (route === '/recommendations/') return recommendations(db.products, params)
  if (route === '/categories/') return db.categories
  if (route === '/catalog/') return db.catalog
  if (route === '/brands/') return db.brands
  if (route === '/banners/') return db.banners
  fail(404, 'Not found.')
}
