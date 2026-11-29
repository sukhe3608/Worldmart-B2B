// ============================================================
// Seller Order Details — /seller/orders/:id (Phase 3.23, PDF p.16)
// ============================================================
import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR, USERS } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState, ConfirmDialog } from '@/components/PortalUI'

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { orders, shipments, sales, documents, updateOrderStatus, convertOrderToSale } = useMockStore()

  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const order = orders.find(o => o.id === id)
  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message={`No order found with ID ${id}.`}
        action={<Link to="/seller/orders" className="btn btn-primary btn-sm">Back to Orders</Link>}
      />
    )
  }

  const buyer = USERS.find(u => u.id === order.buyerId)
  const shipment = shipments.find(s => s.orderId === order.id)
  const sale = sales.find(s => s.orderId === order.id)
  const invoice = documents.find(d => d.leadId && d.leadId === order.leadId)
  const totalAmount = order.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)

  function handleConfirmSale() {
    if (!order) return
    const s = convertOrderToSale(order.id)
    if (s) setNotice(`Sale ${s.id} confirmed in Sales module.`)
  }

  return (
    <div>
      <PageHeader
        title={`Order ${order.id}`}
        subtitle={`Buyer: ${buyer?.name ?? order.buyerId} · Updated ${new Date(order.updatedAt).toLocaleDateString('en-IN')}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Orders', to: '/seller/orders' },
          { label: order.id },
        ]}
        actions={
          <>
            {invoice && <Link to={`/seller/documents/${invoice.id}`} className="btn btn-secondary btn-sm">Open Invoice ({invoice.id})</Link>}
            {shipment ? (
              <Link to={`/seller/shipments/${shipment.id}`} className="btn btn-primary btn-sm">Track Shipment ({shipment.id})</Link>
            ) : (
              order.orderStatus !== 'rejected' && (
                <Link to={`/seller/logistics/${order.id}/partner`} className="btn btn-primary btn-sm">
                  Prepare for dispatch →
                </Link>
              )
            )}
          </>
        }
      />

      {notice && <div className="auth-success-box" role="status">{notice}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Order Summary</h2>
            <div style={{ display: 'flex', gap: 6 }}>
              <StatusBadge status={order.orderStatus} tone={order.orderStatus === 'rejected' ? 'error' : 'green'} />
              <StatusBadge status={`Pay: ${order.paymentStatus}`} tone={order.paymentStatus === 'success' ? 'green' : 'warning'} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
            {order.leadId && <EntityChip id={order.leadId} label="Lead" to={`/seller/leads/${order.leadId}`} />}
            {order.poId && <span className="badge badge-navy">PO {order.poId}</span>}
            {order.quotationId && <span className="badge badge-navy">Quote {order.quotationId}</span>}
            {sale && <EntityChip id={sale.id} label="Sale" to={`/seller/sales/${sale.id}`} />}
          </div>

          <div style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
            <div><strong>Delivery address:</strong> {order.deliveryAddress}</div>
            {order.rejectionReason && (
              <div style={{ color: 'var(--color-error)', marginTop: 6 }}>
                <strong>Rejection reason:</strong> {order.rejectionReason}
              </div>
            )}
          </div>

          <div className="table-scroll" style={{ boxShadow: 'none' }}>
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

          <div style={{ textAlign: 'right', marginTop: 'var(--space-3)', fontWeight: 900, fontSize: 'var(--text-md)' }}>
            Order Total: {formatINR(totalAmount)}
          </div>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)', height: 'fit-content' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Fulfillment Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {order.orderStatus === 'pending' && (
              <>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => { updateOrderStatus(order.id, 'accepted'); setNotice('Order accepted.') }}>
                  Accept order
                </button>
                <div style={{ marginTop: 6 }}>
                  <label htmlFor="rej-reason" className="field-label">Rejection reason (if rejecting)</label>
                  <input
                    id="rej-reason"
                    className="field"
                    style={{ marginBottom: 6 }}
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder="e.g. Stock unavailable"
                  />
                  <button type="button" className="btn btn-danger btn-sm btn-full" onClick={() => setRejectOpen(true)}>
                    Reject order
                  </button>
                </div>
              </>
            )}
            {(order.orderStatus === 'accepted' || order.orderStatus === 'pending') && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { updateOrderStatus(order.id, 'processing'); setNotice('Order moved to processing.') }}>
                Mark processing
              </button>
            )}
            {order.orderStatus === 'processing' && !shipment && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(`/seller/logistics/${order.id}/partner`)}>
                Select delivery partner &amp; dispatch →
              </button>
            )}
            {!sale && order.orderStatus !== 'rejected' && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleConfirmSale}>
                Confirm as completed sale
              </button>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={rejectOpen}
        title={`Reject order ${order.id}?`}
        message={`Reason: "${rejectReason.trim() || 'Rejected by seller (demo)'}". Confirming will mark this order as rejected.`}
        confirmLabel="Confirm reject"
        danger
        onCancel={() => setRejectOpen(false)}
        onConfirm={() => {
          updateOrderStatus(order.id, 'rejected', rejectReason.trim() || 'Rejected by seller (demo)')
          setRejectOpen(false)
          setNotice('Order marked rejected.')
        }}
      />
    </div>
  )
}
