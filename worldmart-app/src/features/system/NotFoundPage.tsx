import { Link } from 'react-router-dom'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found')
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-5)', padding: 'var(--space-6)', background: 'var(--color-page)' }}>
      <div style={{ fontSize: 64, lineHeight: 1 }}>◎</div>
      <h1 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-heading)', margin: 0 }}>Page not found</h1>
      <p style={{ color: 'var(--color-muted)', margin: 0, textAlign: 'center', maxWidth: 400 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn btn-primary">Back to WorldMart</Link>
    </div>
  )
}

