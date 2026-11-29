// ============================================================
// Accounting Placeholder — /seller/accounting (Phase 3.31, PDF p.18)
// Future phase only — non-operational per scope rules
// ============================================================
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/PortalUI'

const PLANNED_SECTIONS = [
  'Sales summary',
  'Purchase summary',
  'Receivables',
  'Payables',
  'Wallet & payment transactions ledger',
  'Tax / GST summary',
]

export default function AccountingPlaceholder() {
  return (
    <div>
      <PageHeader
        title="Accounting (Future Scope)"
        subtitle="Planned module — not part of the initial launch."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Accounting' }]}
      />

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 720 }}>
        <span className="badge badge-muted" style={{ marginBottom: 'var(--space-3)' }}>
          FUTURE PHASE — NOT OPERATIONAL
        </span>
        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
          Pending Accounting Scope Approval
        </h2>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
          Per product specification (PDF p.18), operational accounting ledgers and tax reports are deferred until accounting rules are approved.
        </p>

        <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--color-muted)', marginBottom: 8 }}>
          Planned overview sections
        </div>
        <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8, marginBottom: 'var(--space-5)' }}>
          {PLANNED_SECTIONS.map(sec => (
            <li key={sec} style={{ padding: '10px 12px', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              {sec}
            </li>
          ))}
        </ul>

        <Link to="/seller/wallet" className="btn btn-secondary btn-sm">View Wallet Transactions →</Link>
      </div>
    </div>
  )
}
