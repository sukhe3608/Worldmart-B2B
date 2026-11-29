// ============================================================
// Shipment Details — /seller/shipments/:id (Phase 3.28, PDF p.15)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import type { Shipment } from '@/domain/types'
import { PageHeader, StatusBadge, EntityChip, EmptyState, ConfirmDialog, Timeline } from '@/components/PortalUI'

export default function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { shipments, addShipmentEvent } = useMockStore()

  const shipment = shipments.find(s => s.id === id)
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [nextStatus, setNextStatus] = useState<Shipment['status']>('in_transit')
  const [issueOpen, setIssueOpen] = useState(false)

  if (!shipment) {
    return (
      <EmptyState
        title="Shipment not found"
        message={`No shipment found with ID ${id}.`}
        action={<Link to="/seller/logistics" className="btn btn-primary btn-sm">Back to Logistics</Link>}
      />
    )
  }

  function handleUpdateTracking(e: FormEvent) {
    e.preventDefault()
    if (!shipment || !location.trim() || !description.trim()) return
    addShipmentEvent(shipment.id, location.trim(), description.trim(), nextStatus)
    setLocation('')
    setDescription('')
  }

  return (
    <div>
      <PageHeader
        title={`Shipment ${shipment.id}`}
        subtitle={`Carrier: ${shipment.carrier} · AWB: ${shipment.awb} · Demo tracking`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Logistics', to: '/seller/logistics' },
          { label: shipment.id },
        ]}
        actions={
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setIssueOpen(true)}>
            Mark issue / failed dispatch
          </button>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Shipment Overview</h2>
            <StatusBadge
              status={shipment.status.replace(/_/g, ' ')}
              tone={shipment.status === 'delivered' ? 'green' : shipment.status === 'issue' ? 'error' : 'brass'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
            <div><strong>AWB / Tracking:</strong> <code>{shipment.awb}</code></div>
            <div><strong>Order:</strong> <EntityChip id={shipment.orderId} to={`/seller/orders/${shipment.orderId}`} /></div>
            {shipment.leadId && (
              <div><strong>Original Lead ID:</strong> <EntityChip id={shipment.leadId} to={`/seller/leads/${shipment.leadId}`} /></div>
            )}
            {shipment.estimatedDelivery && (
              <div><strong>Estimated delivery (illustrative):</strong> {new Date(shipment.estimatedDelivery).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</div>
            )}
          </div>

          <h3 style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)' }}>Delivery Updates</h3>
          <Timeline
            steps={shipment.events.map(ev => ({
              title: ev.description,
              meta: `${ev.location} · ${new Date(ev.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`,
              isIssue: ev.description.toLowerCase().includes('issue'),
            }))}
          />
        </section>

        <section className="card" style={{ padding: 'var(--space-5)', height: 'fit-content' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Manual Tracking Update (Demo)</h2>
          <form onSubmit={handleUpdateTracking} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div>
              <label htmlFor="sh-stat" className="field-label">Shipment status</label>
              <select id="sh-stat" className="field" value={nextStatus} onChange={e => setNextStatus(e.target.value as Shipment['status'])}>
                <option value="picked_up">Picked up</option>
                <option value="in_transit">In transit</option>
                <option value="out_for_delivery">Out for delivery</option>
                <option value="delivered">Delivered</option>
              </select>
            </div>
            <div>
              <label htmlFor="sh-loc" className="field-label">Location</label>
              <input id="sh-loc" className="field" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Ahmedabad Hub" required />
            </div>
            <div>
              <label htmlFor="sh-desc" className="field-label">Update note</label>
              <input id="sh-desc" className="field" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Arrived at destination hub" required />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Add tracking event</button>
          </form>
        </section>
      </div>

      <ConfirmDialog
        open={issueOpen}
        title="Report dispatch issue?"
        message="This marks the demo shipment as having an issue so buyer and admin views reflect it."
        confirmLabel="Mark issue"
        danger
        onCancel={() => setIssueOpen(false)}
        onConfirm={() => {
          addShipmentEvent(shipment.id, 'Seller Dispatch', 'Seller reported dispatch issue (demo)', 'issue')
          setIssueOpen(false)
        }}
      />
    </div>
  )
}
