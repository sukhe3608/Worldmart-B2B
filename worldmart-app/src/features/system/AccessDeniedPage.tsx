import { Link } from 'react-router-dom'

export default function AccessDeniedPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-5)', padding: 'var(--space-6)', background: 'var(--color-page)' }}>
      <div style={{ fontSize: 64, lineHeight: 1 }}>◑</div>
      <h1 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-heading)', margin: 0 }}>Access denied</h1>
      <p style={{ color: 'var(--color-muted)', margin: 0, textAlign: 'center', maxWidth: 400 }}>
        You don't have permission to view this page. Real authorization is managed by the backend.
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        <Link to="/" className="btn btn-primary">Go to homepage</Link>
        <Link to="/account" className="btn btn-secondary">Switch role</Link>
      </div>
    </div>
  )
}

