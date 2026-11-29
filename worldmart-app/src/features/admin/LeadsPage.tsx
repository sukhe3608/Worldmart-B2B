// ============================================================
// Admin Lead Distribution Monitoring — /admin/leads (Phase 5.5, PDF pp.29–30)
// ============================================================
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, EntityChip } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function AdminLeadsPage() {
  useDocumentTitle('Lead Distribution')
  const { leads, categories, toggleLeadPauseAdmin } = useMockStore()

  return (
    <div>
      <PageHeader
        title="Lead Distribution Monitoring"
        subtitle="Monitor lead batches, slot limits (max 7 illustrative) and pause leads under investigation."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Lead Distribution' }]}
      />

      <div className="table-scroll">
        <table className="wm-table">
          <thead>
            <tr>
              <th>Lead ID</th>
              <th>Product / Search</th>
              <th>Batch &amp; Window (Illustrative)</th>
              <th>Slots Claimed / Remaining</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map(lead => {
              const catName = categories.find(c => c.id === lead.categoryId)?.name ?? lead.categoryId
              const remaining = Math.max(0, lead.totalSlots - lead.claimedSlots)
              return (
                <tr key={lead.id}>
                  <td><EntityChip id={lead.id} to={`/admin/leads/${lead.id}`} /></td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{lead.productName}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{catName} · {lead.deliveryLocation}</div>
                  </td>
                  <td>
                    <div>Batch 1 · 60 min window</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Policy unconfirmed</div>
                  </td>
                  <td>
                    <strong>{lead.claimedSlots}</strong> / {lead.totalSlots} claimed ({remaining} left)
                  </td>
                  <td>
                    <StatusBadge
                      status={lead.status === 'closed' ? 'Paused / Closed' : lead.status}
                      tone={lead.status === 'available' ? 'green' : lead.status === 'closed' ? 'error' : 'brass'}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link to={`/admin/leads/${lead.id}`} className="btn btn-secondary btn-sm">History</Link>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleLeadPauseAdmin(lead.id)}
                      >
                        {lead.status === 'closed' ? 'Resume' : 'Pause'}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
