import { Link } from 'react-router-dom'

export default function Breadcrumbs({ trail }: { trail: { name: string; path?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {trail.map((item, index) => (
          <li key={item.name} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.path ? (
              <Link to={item.path} className="hover:text-brand hover:underline">{item.name}</Link>
            ) : (
              <span aria-current="page" className="font-semibold text-ink">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
