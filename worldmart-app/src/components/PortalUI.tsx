// ============================================================
// Reusable Portal UI Components
// ============================================================
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

export interface BreadcrumbItem {
  label: string
  to?: string
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
}: {
  title: string
  subtitle?: string
  breadcrumbs?: BreadcrumbItem[]
  actions?: ReactNode
}) {
  return (
    <div className="portal-page-header">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((b, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                {i > 0 && <span aria-hidden="true">/</span>}
                {b.to ? <Link to={b.to}>{b.label}</Link> : <span>{b.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {subtitle && <p className="portal-page-sub">{subtitle}</p>}
      </div>
      {actions && <div className="portal-page-actions">{actions}</div>}
    </div>
  )
}

export function StatusBadge({
  status,
  tone = 'muted',
}: {
  status: string
  tone?: 'green' | 'warning' | 'error' | 'navy' | 'brass' | 'muted'
}) {
  const dotMap = {
    green: 'status-dot-green',
    warning: 'status-dot-warning',
    error: 'status-dot-error',
    navy: 'status-dot-muted',
    brass: 'status-dot-warning',
    muted: 'status-dot-muted',
  }
  return (
    <span className={`badge badge-${tone}`}>
      <span className={`status-dot ${dotMap[tone]}`} aria-hidden="true" />
      {status}
    </span>
  )
}

export function EntityChip({ id, to, label }: { id: string; to: string; label?: string }) {
  return (
    <Link to={to} className="entity-chip" title={label ? `${label}: ${id}` : id}>
      {label ? `${label} ${id}` : id}
    </Link>
  )
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string
  message: string
  action?: ReactNode
}) {
  return (
    <div className="card" style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
      <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>{title}</h2>
      <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', maxWidth: 420, margin: '0 auto var(--space-4)' }}>
        {message}
      </p>
      {action}
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    cancelBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="wm-modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="wm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={e => e.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" style={{ fontSize: 'var(--text-lg)', margin: '0 0 var(--space-2)' }}>
          {title}
        </h2>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', margin: '0 0 var(--space-5)' }}>
          {message}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
          <button ref={cancelBtnRef} type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export interface TimelineStep {
  title: string
  meta: string
  note?: string
  isIssue?: boolean
}

export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ul className="wm-timeline">
      {steps.map((step, idx) => {
        const isLatest = idx === steps.length - 1
        return (
          <li
            key={idx}
            className={`wm-timeline-step${isLatest && !step.isIssue ? ' is-latest' : ''}${step.isIssue ? ' is-issue' : ''}`}
          >
            <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-heading)' }}>
              {step.title}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2 }}>
              {step.meta}
            </div>
            {step.note && (
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-body)', marginTop: 4 }}>
                {step.note}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

