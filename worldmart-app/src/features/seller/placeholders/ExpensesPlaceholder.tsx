// ============================================================
// Expenses Placeholder — /seller/expenses (Phase 3.32, PDF p.19)
// Future phase only — non-operational per scope rules
// ============================================================
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/PortalUI'

const PLANNED_FIELDS = [
  'Expense category',
  'Date',
  'Amount',
  'Vendor / paid to',
  'Payment method',
  'Receipt attachment',
  'Notes & reports',
]

export default function ExpensesPlaceholder() {
  return (
    <div>
      <PageHeader
        title="Expenses (Future Scope)"
        subtitle="Planned module — not part of the initial launch."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Expenses' }]}
      />

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 720 }}>
        <span className="badge badge-muted" style={{ marginBottom: 'var(--space-3)' }}>
          FUTURE PHASE — NOT OPERATIONAL
        </span>
        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
          Business Expense Tracking (Coming Later)
        </h2>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
          Per product specification (PDF p.19), expense recording and reporting are outside initial launch scope and remain disabled.
        </p>

        <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--color-muted)', marginBottom: 8 }}>
          Planned fields
        </div>
        <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 8, marginBottom: 'var(--space-5)' }}>
          {PLANNED_FIELDS.map(f => (
            <li key={f} style={{ padding: '10px 12px', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              {f}
            </li>
          ))}
        </ul>

        <Link to="/seller" className="btn btn-secondary btn-sm">← Back to Seller Dashboard</Link>
      </div>
    </div>
  )
}
