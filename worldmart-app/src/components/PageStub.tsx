// Reusable placeholder for pages not yet built
// Used across all feature directories during phased build
import { Link, useLocation } from 'react-router-dom'

interface Props {
  title: string
  description?: string
  isFuture?: boolean   // true = future scope, grey out more
}

export default function PageStub({ title, description, isFuture = false }: Props) {
  const { pathname } = useLocation()
  return (
    <div style={{ padding: 'var(--space-8)', maxWidth: 600 }}>
      {isFuture && (
        <span className="badge badge-muted" style={{ marginBottom: 'var(--space-4)', display: 'inline-flex' }}>
          Future scope — not in initial launch
        </span>
      )}
      {!isFuture && (
        <span className="badge badge-warning" style={{ marginBottom: 'var(--space-4)', display: 'inline-flex' }}>
          Coming next — building phase by phase
        </span>
      )}
      <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0 0 var(--space-3)', color: 'var(--color-heading)' }}>
        {title}
      </h1>
      {description && (
        <p style={{ color: 'var(--color-muted)', marginBottom: 'var(--space-5)', lineHeight: 1.6 }}>
          {description}
        </p>
      )}
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontFamily: 'monospace', background: 'var(--color-surface-soft)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-5)' }}>
        Route: {pathname}
      </p>
      <Link to="/" className="btn btn-secondary btn-sm">← Back to homepage</Link>
    </div>
  )
}

