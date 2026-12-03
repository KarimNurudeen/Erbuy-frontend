import { Link } from 'react-router-dom'
import { useTitle } from '../hooks'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <div className="container page narrow center-text">
      <h1 className="big404">404</h1>
      <p className="muted">We couldn't find that page.</p>
      <Link className="btn dark" to="/">Back to home</Link>
    </div>
  )
}
