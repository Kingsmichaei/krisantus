import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { ROUTES } from '../lib/routes'

export default function NotFound() {
  return (
    <section className="shell py-20 text-center">
      <Seo title="Page not found | KRISANTUS Special Collections" noindex />
      <p className="eyebrow">Error 404</p>
      <h1 className="h1 mt-3">We couldn’t find that page</h1>
      <p className="lead mx-auto mt-4">The link may be out of date, or the page may have moved.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to={ROUTES.home} className="btn btn-primary">Back to home</Link>
        <Link to={ROUTES.services} className="btn btn-outline">Browse services</Link>
      </div>
    </section>
  )
}
