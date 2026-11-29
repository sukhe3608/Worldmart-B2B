// ============================================================
// Seller Incoming Orders — /seller/orders (Phase 3.22, PDF p.16)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR, USERS } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function OrdersPage() {
  useDocumentTitle('Orders')
  const { orders } = useMockStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const visible = statusFilter === 'all'
    ? orders
    : orders.filter(o => o.orderStatus === statusFilter)

  return (
    <div>
      <PageHeader
        title="Incoming Orders"
        subtitle="Manage buyer orders, including transactions initiated at the PO stage."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Orders' }]}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="so-status" className="sr-only">Filter by status</label>
          <select id="so-status" className="field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="processing">Processing</option>
            <option value="dispatched">Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No orders found" message="No orders match the selected status filter." />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Linked Lead / PO</th>
                <th>Buyer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Order Amount</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="wm-list-enter">
              {visible.map(o => {
                const buyer = USERS.find(u => u.id === o.buyerId)
                const amount = o.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
                return (
                  <tr key={o.id}>
                    <td><EntityChip id={o.id} to={`/seller/orders/${o.id}`} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {o.leadId && <EntityChip id={o.leadId} to={`/seller/leads/${o.leadId}`} />}
                        {o.poId && <span className="badge badge-muted">{o.poId}</span>}
                      </div>
                    </td>
                    <td>{buyer?.name ?? o.buyerId}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>{o.lineItems.length}</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(amount)}</td>
                    <td>
                      <StatusBadge
                        status={o.paymentStatus}
                        tone={o.paymentStatus === 'success' ? 'green' : o.paymentStatus === 'failed' ? 'error' : 'warning'}
                      />
                    </td>
                    <td>
                      <StatusBadge
                        status={o.orderStatus}
                        tone={o.orderStatus === 'delivered' || o.orderStatus === 'accepted' ? 'green' : o.orderStatus === 'rejected' ? 'error' : 'brass'}
                      />
                    </td>
                    <td>
                      <Link to={`/seller/orders/${o.id}`} className="btn btn-primary btn-sm">Open order</Link>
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
