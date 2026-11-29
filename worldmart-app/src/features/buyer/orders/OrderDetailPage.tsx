// ============================================================
// Buyer Order Detail — /buyer/orders/:id (Phase 4.19, PDF p.27)
// ============================================================
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState, ConfirmDialog } from '@/components/PortalUI'

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { orders, shipments } = useMockStore()
  const [issueOpen, setIssueOpen] = useState(false)
  const [issueReported, setIssueReported] = useState(false)

  const order = orders.find(o => o.id === id)
  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message={`No order found with ID ${id}.`}
        action={<Link to="/buyer/orders" className="btn btn-primary btn-sm">Back to Orders</Link>}
      />
    )
  }

  const shipment = shipments.find(s => s.orderId === order.id)
  const total = order.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)

  return (
    <div>
      <PageHeader
        title={`Order ${order.id}`}
        subtitle={`Seller ${order.sellerId} · Placed ${new Date(order.createdAt).toLocaleDateString('en-IN')}`}
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Orders', to: '/buyer/orders' },
          { label: order.id },
        ]}
        actions={
          <>
            {order.paymentStatus !== 'success' && order.orderStatus !== 'rejected' && (
              <Link to={`/buyer/payments/${order.id}`} className="btn btn-primary btn-sm">
                Pay Now (Demo)
              </Link>
            )}
            <Link to={`/buyer/orders/${order.id}/tracking`} className="btn btn-secondary btn-sm">
              Track Order
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
              Download / Print
            </button>
          </>
        }
      />

      {issueReported && (
        <div className="auth-success-box" role="status">
          Order issue flagged in demo mode. Support team review is simulated.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Order Items &amp; Commercials</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <StatusBadge status={order.orderStatus} tone={order.orderStatus === 'rejected' ? 'error' : 'green'} />
              <StatusBadge status={`Pay: ${order.paymentStatus}`} tone={order.paymentStatus === 'success' ? 'green' : 'warning'} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
            {order.poId && <EntityChip id={order.poId} label="PO" to={`/buyer/purchase-orders/${order.poId}`} />}
            {order.quotationId && <EntityChip id={order.quotationId} label="Quote" to={`/buyer/quotations/${order.quotationId}`} />}
            {shipment && <EntityChip id={shipment.id} label="Shipment" to={`/buyer/orders/${order.id}/tracking`} />}
          </div>

          <div className="table-scroll" style={{ boxShadow: 'none', marginBottom: 'var(--space-4)' }}>
            <table className="wm-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Agreed Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.lineItems.map((li, i) => (
                  <tr key={i}>
                    <td>{li.productName}</td>
                    <td>{li.qty} {li.unit}</td>
                    <td>{formatINR(li.unitPrice)}</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(li.qty * li.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: 'right', fontWeight: 900, fontSize: 'var(--text-lg)', color: 'var(--color-green)' }}>
            Order Total: {formatINR(total)}
          </div>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Delivery &amp; Support</h2>
          <div style={{ fontSize: 'var(--text-sm)' }}>
            <strong>Delivery Address:</strong>
            <p style={{ color: 'var(--color-muted)', marginTop: 4 }}>{order.deliveryAddress}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to={`/suppliers/${order.sellerId}`} className="btn btn-secondary btn-sm">Seller Profile</Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setIssueOpen(true)}>Report an issue</button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={issueOpen}
        title={`Report issue for ${order.id}?`}
        message="Confirm to log a demo issue report for this order."
        confirmLabel="Submit issue report"
        danger
        onCancel={() => setIssueOpen(false)}
        onConfirm={() => { setIssueReported(true); setIssueOpen(false) }}
      />
    </div>
  )
}
