// ============================================================
// Admin Lead Detail — /admin/leads/:id (Phase 5.6, PDF pp.29–30)
// ============================================================
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, EmptyState } from '@/components/PortalUI'

export default function AdminLeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { leads, purchasedLeads, toggleLeadPauseAdmin } = useMockStore()

  const lead = leads.find(l => l.id === id)
  if (!lead) {
    return (
      <EmptyState
        title="Lead not found"
        message={`No lead found with ID ${id}.`}
        action={<Link to="/admin/leads" className="btn btn-primary btn-sm">Back to Leads</Link>}
      />
    )
  }

  const remaining = Math.max(0, lead.totalSlots - lead.claimedSlots)
  const claimedInSession = purchasedLeads.filter(p => p.leadId === lead.id)

  return (
    <div>
      <PageHeader
        title={`Lead Distribution — ${lead.id}`}
        subtitle={`${lead.productName} · ${lead.quantity} ${lead.unit} · ${lead.deliveryLocation}`}
        breadcrumbs={[
          { label: 'Admin', to: '/admin' },
          { label: 'Lead Distribution', to: '/admin/leads' },
          { label: lead.id },
        ]}
        actions={
          <button type="button" className="btn btn-danger btn-sm" onClick={() => toggleLeadPauseAdmin(lead.id)}>
            {lead.status === 'closed' ? 'Resume Lead Distribution' : 'Pause / Investigate Lead'}
          </button>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Slot &amp; Window Status</h2>
            <StatusBadge
              status={lead.status === 'closed' ? 'Paused' : lead.status}
              tone={lead.status === 'available' ? 'green' : lead.status === 'closed' ? 'error' : 'brass'}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--text-sm)' }}>
            <div><strong>Claimed slots:</strong> {lead.claimedSlots} of {lead.totalSlots} ({remaining} remaining)</div>
            <div><strong>Initial Batch Window:</strong> 1 hour (illustrative rule — PDF p.31)</div>
            <div><strong>Expires:</strong> {new Date(lead.expiresAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</div>
          </div>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Distribution History (Demo)</h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-xs)' }}>
            <li style={{ padding: '8px 12px', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)' }}>
              <strong>Lead created</strong> · {new Date(lead.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            </li>
            <li style={{ padding: '8px 12px', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)' }}>
              <strong>Offered to eligible sellers (Batch 1)</strong> · Max {lead.totalSlots} claims allowed (unconfirmed policy)
            </li>
            {claimedInSession.map(c => (
              <li key={c.claimRef} style={{ padding: '8px 12px', background: 'var(--color-green-soft)', borderRadius: 'var(--radius-md)' }}>
                <strong>Claimed by S-001</strong> (Ref: <code>{c.claimRef}</code>) · Follow-up: {c.followUpStatus}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
