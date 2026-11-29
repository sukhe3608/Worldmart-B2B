// ============================================================
// Logistics & Ready to Dispatch — /seller/logistics (Phase 3.26, PDF p.15)
// ============================================================
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { USERS } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function LogisticsPage() {
  useDocumentTitle('Logistics')
  const { orders, shipments } = useMockStore()

  const shipmentOrderIds = new Set(shipments.map(s => s.orderId))
  const readyToDispatch = orders.filter(
    o => (o.orderStatus === 'accepted' || o.orderStatus === 'processing') && !shipmentOrderIds.has(o.id),
  )

  return (
    <div>
      <PageHeader
        title="Logistics & Dispatch"
        subtitle="Manage orders ready to dispatch and track active shipments."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Logistics' }]}
      />

      {/* Ready to Dispatch */}
      <section style={{ marginBottom: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>
          Orders Ready to Dispatch ({readyToDispatch.length})
        </h2>

        {readyToDispatch.length === 0 ? (
          <EmptyState
            title="No pending dispatches"
            message="Accepted or processing orders without a booked shipment appear here."
          />
        ) : (
          <div className="table-scroll">
            <table className="wm-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Lead ID</th>
                  <th>Buyer</th>
                  <th>Delivery Location</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {readyToDispatch.map(order => {
                  const buyer = USERS.find(u => u.id === order.buyerId)
                  return (
                    <tr key={order.id}>
                      <td><EntityChip id={order.id} to={`/seller/orders/${order.id}`} /></td>
                      <td>{order.leadId ? <EntityChip id={order.leadId} to={`/seller/leads/${order.leadId}`} /> : '—'}</td>
                      <td>{buyer?.name ?? order.buyerId}</td>
                      <td>{order.deliveryAddress}</td>
                      <td>{order.lineItems.length}</td>
                      <td><StatusBadge status={order.orderStatus} tone="brass" /></td>
                      <td>
                        <Link to={`/seller/logistics/${order.id}/partner`} className="btn btn-primary btn-sm">
                          Start dispatch →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Active Shipments */}
      <section>
        <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>
          Active &amp; Recent Shipments ({shipments.length})
        </h2>
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Shipment ID</th>
                <th>Order / Lead</th>
                <th>Carrier</th>
                <th>AWB / Tracking</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map(s => (
                <tr key={s.id}>
                  <td><EntityChip id={s.id} to={`/seller/shipments/${s.id}`} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <EntityChip id={s.orderId} to={`/seller/orders/${s.orderId}`} />
                      {s.leadId && <EntityChip id={s.leadId} to={`/seller/leads/${s.leadId}`} />}
                    </div>
                  </td>
                  <td>{s.carrier}</td>
                  <td><code>{s.awb}</code></td>
                  <td><StatusBadge status={s.status.replace(/_/g, ' ')} tone={s.status === 'issue' ? 'error' : 'green'} /></td>
                  <td>
                    <Link to={`/seller/shipments/${s.id}`} className="btn btn-secondary btn-sm">Track</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
