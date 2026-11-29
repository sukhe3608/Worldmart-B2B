// ============================================================
// Checkout / Confirm Purchase — /buyer/checkout (Phase 4.6, PDF p.22)
// ============================================================
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, EmptyState } from '@/components/PortalUI'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { cart, createOrderFromCart } = useMockStore()

  const fixedItems = cart.filter(c => c.priceType === 'fixed' && c.unitPrice)
  const [address, setAddress] = useState('45, GIDC Estate, Ahmedabad, Gujarat – 382421')
  const [contactPerson, setContactPerson] = useState('Ravi Sharma (+91 98765 43210)')
  const [instructions, setInstructions] = useState('Deliver at Gate 2 between 9 AM – 5 PM.')
  const [confirmed, setConfirmed] = useState(false)

  if (fixedItems.length === 0) {
    return (
      <EmptyState
        title="No fixed-price items ready for checkout"
        message="Items requiring quotation must go through RFQ before checkout."
        action={<Link to="/buyer/cart" className="btn btn-primary btn-sm">Back to Cart</Link>}
      />
    )
  }

  const subtotal = fixedItems.reduce((s, i) => s + i.qty * (i.unitPrice ?? 0), 0)
  const estTax = Math.round(subtotal * 0.18)
  const total = subtotal + estTax

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!address.trim() || !confirmed) return
    const firstSellerId = fixedItems[0].sellerId
    const lineItems = fixedItems.map(i => ({
      productId: i.productId,
      productName: i.productName,
      qty: i.qty,
      unit: i.unit,
      unitPrice: i.unitPrice ?? 0,
      taxPercent: 18,
    }))
    const order = createOrderFromCart(firstSellerId, `${address.trim()} (${contactPerson})`, lineItems)
    navigate(`/buyer/orders/${order.id}`)
  }

  return (
    <div>
      <PageHeader
        title="Checkout & Confirm Purchase"
        subtitle="Review seller-wise items, delivery details and submit your demo order."
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Cart', to: '/buyer/cart' },
          { label: 'Checkout' },
        ]}
      />

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-5)', maxWidth: 960 }}>
        <section className="card" style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Delivery Details</h2>
          <div>
            <label htmlFor="chk-addr" className="field-label">Delivery address <span className="required">*</span></label>
            <textarea id="chk-addr" rows={2} className="field" value={address} onChange={e => setAddress(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="chk-contact" className="field-label">Receiving contact person <span className="required">*</span></label>
            <input id="chk-contact" className="field" value={contactPerson} onChange={e => setContactPerson(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="chk-inst" className="field-label">Delivery instructions</label>
            <input id="chk-inst" className="field" value={instructions} onChange={e => setInstructions(e.target.value)} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
            <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} required />
            I confirm these demo order details (no real transaction occurs).
          </label>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Order Summary</h2>
          {fixedItems.map(i => (
            <div key={i.productId} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
              <span>{i.productName} × {i.qty} {i.unit}</span>
              <strong>{formatINR(i.qty * (i.unitPrice ?? 0))}</strong>
            </div>
          ))}
          <hr className="divider" />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
            <span>Subtotal</span><span>{formatINR(subtotal)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
            <span>Estimated GST (18% illustrative)</span><span>{formatINR(estTax)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-lg)', fontWeight: 900, color: 'var(--color-green)' }}>
            <span>Total</span><span>{formatINR(total)}</span>
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={!confirmed}>
            Submit Demo Order →
          </button>
        </section>
      </form>
    </div>
  )
}
