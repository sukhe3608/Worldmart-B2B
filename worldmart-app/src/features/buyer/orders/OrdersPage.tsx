// ============================================================
// Buyer Order List — /buyer/orders (Phase 4.18, PDF p.27)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function OrdersPage() {
  useDocumentTitle('My Orders')
  const { orders } = useMockStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const visible = statusFilter === 'all' ? orders : orders.filter(o => o.orderStatus === statusFilter)

  return (
    <div>
      <PageHeader
        title="My Orders"
        subtitle="View your current and previous orders, payment state and shipment progress."
        breadcrumbs={[{ label: 'Buyer', to: '/buyer' }, { label: 'Orders' }]}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="bo-st" className="sr-only">Filter by order status</label>
          <select id="bo-st" className="field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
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
        <EmptyState
          title="No orders found"
          message="Place an order from your cart or an accepted quotation."
          action={<Link to="/products" className="btn btn-primary btn-sm">Browse products</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Seller</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Payment Status</th>
                <th>Order Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="wm-list-enter">
              {visible.map(o => {
                const total = o.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
                return (
                  <tr key={o.id}>
                    <td><EntityChip id={o.id} to={`/buyer/orders/${o.id}`} /></td>
                    <td>Seller {o.sellerId}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>{o.lineItems.length}</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(total)}</td>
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
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/buyer/orders/${o.id}`} className="btn btn-secondary btn-sm">Open order</Link>
                        <Link to={`/buyer/orders/${o.id}/tracking`} className="btn btn-ghost btn-sm">Track</Link>
                      </div>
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
