// Built-in catalogue used when the site is deployed without a backend (VITE_API_URL not set).
// It answers the same GET requests as the Django API, from a snapshot in demo-data.json.
// Regenerate the snapshot from the backend whenever the catalogue changes.

const fail = (status, detail) => { throw Object.assign(new Error(detail), { status, data: { detail } }) }
const NOT_OPEN = 'Online requests open soon. This form isn\'t connected yet — please check back shortly.'

const listFields = ({ description, specs, warranty, images, group, ...p }) => p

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
  if (f('group')) list = list.filter((p) => p.group === f('group'))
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

export async function demoApi(path, opts = {}) {
  if (opts.method && opts.method !== 'GET') fail(503, NOT_OPEN)
  const { default: db } = await import('./demo-data.json')
  const [route, query = ''] = path.split('?')
  const params = new URLSearchParams(query)
  const parts = route.split('/').filter(Boolean)

  if (parts[0] === 'products') {
    if (parts.length === 1) return products(db.products, params)
    const p = db.products.find((x) => x.slug === parts[1]) || fail(404, 'Not found.')
    if (parts[2] === 'related') return db.products.filter((x) => x.category_slug === p.category_slug && x.id !== p.id).slice(0, 4).map(listFields)
    return p
  }
  if (parts[0] === 'articles') {
    if (parts.length === 1) return paginate(db.articles, params)
    return db.articles.find((a) => a.slug === parts[1]) || fail(404, 'Not found.')
  }
  if (parts[0] === 'orders') fail(404, 'Order tracking opens soon.')
  if (route === '/categories/') return db.categories
  if (route === '/catalog/') return db.catalog
  if (route === '/brands/') return db.brands
  if (route === '/banners/') return db.banners
  fail(404, 'Not found.')
}
