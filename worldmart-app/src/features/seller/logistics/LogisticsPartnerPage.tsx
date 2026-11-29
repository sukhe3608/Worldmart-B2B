// ============================================================
// Select Delivery Partner — /seller/logistics/:orderId/partner (Phase 3.27, PDF p.15)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, EmptyState } from '@/components/PortalUI'

const DEMO_CARRIERS = [
  { id: 'Delhivery', name: 'Delhivery B2B Freight (Demo)', eta: '2–3 days', pricePaise: 145000 },
  { id: 'BlueDart', name: 'BlueDart Express Cargo (Demo)', eta: '1–2 days', pricePaise: 215000 },
  { id: 'Porter', name: 'Porter Surface Transport (Demo)', eta: '3–4 days', pricePaise: 118000 },
]

export default function LogisticsPartnerPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const { orders, createShipmentForOrder } = useMockStore()

  const order = orders.find(o => o.id === orderId)
  const [pickupAddress, setPickupAddress] = useState('Plot 14, GIDC Sachin, Surat, Gujarat')
  const [weightKg, setWeightKg] = useState('250')
  const [dimensions, setDimensions] = useState('120 × 80 × 60 cm')
  const [selectedCarrier, setSelectedCarrier] = useState(DEMO_CARRIERS[0].id)

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message={`No order found with ID ${orderId}.`}
        action={<Link to="/seller/logistics" className="btn btn-primary btn-sm">Back to Logistics</Link>}
      />
    )
  }

  function handleBook(e: FormEvent) {
    e.preventDefault()
    if (!order) return
    const sh = createShipmentForOrder(order.id, selectedCarrier)
    navigate(`/seller/shipments/${sh.id}`)
  }

  return (
    <div>
      <PageHeader
        title={`Book Shipment for ${order.id}`}
        subtitle="Demo carrier selection — booking does not dispatch an actual physical carrier."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Logistics', to: '/seller/logistics' },
          { label: `Book ${order.id}` },
        ]}
      />

      <form onSubmit={handleBook} className="card" style={{ padding: 'var(--space-6)', maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div className="form-grid-2">
          <div>
            <label htmlFor="lp-pickup" className="field-label">Pickup address</label>
            <input id="lp-pickup" className="field" value={pickupAddress} onChange={e => setPickupAddress(e.target.value)} />
          </div>
          <div>
            <label htmlFor="lp-delivery" className="field-label">Delivery address</label>
            <input id="lp-delivery" className="field" value={order.deliveryAddress} disabled />
          </div>
          <div>
            <label htmlFor="lp-wt" className="field-label">Package weight (kg, optional)</label>
            <input id="lp-wt" type="number" className="field" value={weightKg} onChange={e => setWeightKg(e.target.value)} />
          </div>
          <div>
            <label htmlFor="lp-dim" className="field-label">Dimensions (optional)</label>
            <input id="lp-dim" className="field" value={dimensions} onChange={e => setDimensions(e.target.value)} />
          </div>
        </div>

        <fieldset style={{ border: 'none' }}>
          <legend className="field-label">Available delivery partners (illustrative rates)</legend>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
            {DEMO_CARRIERS.map(c => (
              <label
                key={c.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 14px',
                  border: `1px solid ${selectedCarrier === c.id ? 'var(--color-green)' : 'var(--color-border)'}`,
                  background: selectedCarrier === c.id ? 'var(--color-green-soft)' : 'var(--color-surface)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  gap: 12,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="radio"
                    name="carrier"
                    checked={selectedCarrier === c.id}
                    onChange={() => setSelectedCarrier(c.id)}
                  />
                  <span>
                    <strong style={{ display: 'block', color: 'var(--color-heading)' }}>{c.name}</strong>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>ETA: {c.eta}</span>
                  </span>
                </span>
                <strong style={{ color: 'var(--color-green)' }}>{formatINR(c.pricePaise)}</strong>
              </label>
            ))}
          </div>
        </fieldset>

        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">Confirm Demo Booking &amp; Generate AWB</button>
          <Link to="/seller/logistics" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
