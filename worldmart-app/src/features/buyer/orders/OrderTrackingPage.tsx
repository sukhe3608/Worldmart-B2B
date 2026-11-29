// ============================================================
// Buyer Order Tracking — /buyer/orders/:id/tracking (Phase 4.20, PDF p.28)
// ============================================================
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, Timeline } from '@/components/PortalUI'

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>()
  const { orders, shipments } = useMockStore()
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null)
  const [issueOpen, setIssueOpen] = useState(false)
  const [issueLogged, setIssueLogged] = useState(false)

  const order = orders.find(o => o.id === id)
  const shipment = shipments.find(s => s.orderId === id)

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message={`No order found with ID ${id}.`}
        action={<Link to="/buyer/orders" className="btn btn-primary btn-sm">Back to Orders</Link>}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title={`Track Order ${order.id}`}
        subtitle="Shipment tracking details (demo — no live carrier integration)."
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Orders', to: '/buyer/orders' },
          { label: order.id, to: `/buyer/orders/${order.id}` },
          { label: 'Tracking' },
        ]}
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setRefreshedAt(new Date().toLocaleTimeString('en-IN'))}
            >
              Refresh tracking (Demo)
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setIssueOpen(true)}>
              Report delivery issue
            </button>
          </>
        }
      />

      {refreshedAt && (
        <div className="auth-success-box" role="status">
          Demo tracking refreshed at {refreshedAt}.
        </div>
      )}
      {issueLogged && (
        <div className="auth-error-summary" role="status">
          Delivery issue logged in demo mode.
        </div>
      )}

      {!shipment ? (
        <EmptyState
          title="Not dispatched yet"
          message={`Order ${order.id} is currently "${order.orderStatus}". Tracking details will appear once the seller books a carrier.`}
          action={<Link to={`/buyer/orders/${order.id}`} className="btn btn-secondary btn-sm">Back to Order</Link>}
        />
      ) : (
        <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 820 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Delivery Partner</div>
              <strong style={{ fontSize: 'var(--text-lg)' }}>{shipment.carrier}</strong>
            </div>
            <StatusBadge
              status={shipment.status.replace(/_/g, ' ')}
              tone={shipment.status === 'delivered' ? 'green' : shipment.status === 'issue' ? 'error' : 'brass'}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-5)' }}>
            <div><strong>AWB / Tracking No:</strong> <code>{shipment.awb}</code></div>
            <div>
              <strong>Expected Delivery (illustrative):</strong>{' '}
              {shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'Not supplied'}
            </div>
          </div>

          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Shipment Events</h2>
          <Timeline
            steps={shipment.events.map(ev => ({
              title: ev.description,
              meta: `${ev.location} · ${new Date(ev.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`,
              isIssue: ev.description.toLowerCase().includes('issue'),
            }))}
          />
        </div>
      )}

      <ConfirmDialog
        open={issueOpen}
        title="Report a delivery issue?"
        message="Log a delivery issue for this shipment in demo mode."
        confirmLabel="Report issue"
        danger
        onCancel={() => setIssueOpen(false)}
        onConfirm={() => { setIssueLogged(true); setIssueOpen(false) }}
      />
    </div>
  )
}
