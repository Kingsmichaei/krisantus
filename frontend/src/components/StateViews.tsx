type LoadingProps = { label?: string; rows?: number }

export function LoadingBlock({ label = 'Loading…', rows = 3 }: LoadingProps) {
  return (
    <div role="status" aria-live="polite" className="shell py-16">
      <span className="sr-only">{label}</span>
      <div className="grid gap-4">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
    </div>
  )
}

type ErrorProps = { message: string; onRetry?: () => void }

export function ErrorBlock({ message, onRetry }: ErrorProps) {
  return (
    <div role="alert" className="shell py-16">
      <div className="banner banner-error max-w-xl">
        <p className="font-semibold">We could not load this page.</p>
        <p className="mt-1">{message}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn btn-primary btn-sm mt-4">
            Try again
          </button>
        )}
      </div>
    </div>
  )
}
