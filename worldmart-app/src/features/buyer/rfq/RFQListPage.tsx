// ============================================================
// My RFQs — /buyer/rfqs (Phase 4.7, PDF p.23)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function RFQListPage() {
  useDocumentTitle('My RFQs')
  const { rfqs, categories, quotations } = useMockStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const visible = statusFilter === 'all' ? rfqs : rfqs.filter(r => r.status === statusFilter)

  return (
    <div>
      <PageHeader
        title="My RFQs & Requirements"
        subtitle="Track your submitted buying requirements and incoming seller quotations."
        breadcrumbs={[{ label: 'Buyer', to: '/buyer' }, { label: 'RFQs' }]}
        actions={<Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">+ Create RFQ</Link>}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="rfq-st" className="sr-only">Filter by RFQ status</label>
          <select id="rfq-st" className="field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted">Submitted</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No RFQs yet"
          message="Post a buying requirement to receive commercial quotations from sellers."
          action={<Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">+ Create RFQ</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>RFQ ID</th>
                <th>Product / Category</th>
                <th>Quantity</th>
                <th>Delivery City</th>
                <th>Created Date</th>
                <th>Quotations</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(r => {
                const catName = categories.find(c => c.id === r.categoryId)?.name ?? r.categoryId
                return (
                  <tr key={r.id}>
                    <td><EntityChip id={r.id} to={`/buyer/rfqs/${r.id}`} /></td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{r.productName}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{catName}</div>
                    </td>
                    <td>{r.quantity} {r.unit}</td>
                    <td>{r.deliveryLocation}</td>
                    <td>{new Date(r.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>{quotations.length}</td>
                    <td>
                      <StatusBadge
                        status={r.status}
                        tone={r.status === 'submitted' ? 'green' : r.status === 'draft' ? 'warning' : 'muted'}
                      />
                    </td>
                    <td>
                      <Link to={`/buyer/rfqs/${r.id}`} className="btn btn-secondary btn-sm">Open RFQ</Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
