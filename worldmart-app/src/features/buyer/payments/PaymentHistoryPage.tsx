// ============================================================
// Payment History — /buyer/payments (Phase 4.17, PDF p.26)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function PaymentHistoryPage() {
  useDocumentTitle('Payment History')
  const { payments } = useMockStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const visible = statusFilter === 'all' ? payments : payments.filter(p => p.status === statusFilter)

  return (
    <div>
      <PageHeader
        title="Payment History"
        subtitle="Past demo payment attempts and statuses."
        breadcrumbs={[{ label: 'Buyer', to: '/buyer' }, { label: 'Payments' }]}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="ph-st" className="sr-only">Filter by status</label>
          <select id="ph-st" className="field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="success">Success</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No payments found" message="No payment transactions match your selected filter." />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Order ID</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(p => (
                <tr key={p.id}>
                  <td><code>{p.id}</code></td>
                  <td><EntityChip id={p.orderId} to={`/buyer/orders/${p.orderId}`} /></td>
                  <td>{new Date(p.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                  <td style={{ fontWeight: 700 }}>{formatINR(p.amount)}</td>
                  <td>{p.method ?? 'Not selected'}</td>
                  <td>
                    <StatusBadge
                      status={p.status}
                      tone={p.status === 'success' ? 'green' : p.status === 'failed' ? 'error' : 'warning'}
                    />
                  </td>
                  <td>
                    <Link to={`/buyer/payments/result?paymentId=${p.id}&orderId=${p.orderId}`} className="btn btn-secondary btn-sm">
                      Receipt
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
