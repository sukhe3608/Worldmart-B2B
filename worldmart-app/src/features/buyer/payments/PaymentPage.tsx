// ============================================================
// Payment Gateway Page — /buyer/payments/:orderId (Phase 4.15, PDF p.26)
// Never collects raw card data; labels mock provider outcomes clearly
// ============================================================
import { useState, type FormEvent } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, EmptyState } from '@/components/PortalUI'

const METHODS = ['UPI Intent (Demo Provider)', 'NEFT / RTGS Virtual Account (Demo)', 'Hosted Card Checkout (Demo)']

export default function PaymentPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const { orders, recordMockPayment } = useMockStore()

  const order = orders.find(o => o.id === orderId)
  const [method, setMethod] = useState(METHODS[0])
  const [billingName, setBillingName] = useState('Sharma Polymers Pvt Ltd')
  const [outcome, setOutcome] = useState<'success' | 'pending' | 'failed'>('success')

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        message={`No order found for payment reference ${orderId}.`}
        action={<Link to="/buyer/orders" className="btn btn-primary btn-sm">Back to Orders</Link>}
      />
    )
  }

  const amountDue = order.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)

  function handlePay(e: FormEvent) {
    e.preventDefault()
    if (!order) return
    const p = recordMockPayment(order.id, amountDue, method, outcome)
    navigate(`/buyer/payments/result?paymentId=${p.id}&orderId=${order.id}`)
  }

  return (
    <div>
      <PageHeader
        title={`Pay for Order ${order.id}`}
        subtitle="Simulated hosted payment provider — no real money or card details are processed."
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Orders', to: '/buyer/orders' },
          { label: `Pay ${order.id}` },
        ]}
      />

      <form onSubmit={handlePay} className="card" style={{ padding: 'var(--space-6)', maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-4)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)' }}>
          <div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Order Reference</div>
            <strong style={{ fontSize: 'var(--text-md)' }}>{order.id}</strong>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Amount Due</div>
            <strong style={{ fontSize: 'var(--text-xl)', color: 'var(--color-green)' }}>{formatINR(amountDue)}</strong>
          </div>
        </div>

        <div>
          <label htmlFor="pg-billing" className="field-label">Billing entity name</label>
          <input id="pg-billing" className="field" value={billingName} onChange={e => setBillingName(e.target.value)} required />
        </div>

        <div>
          <label htmlFor="pg-method" className="field-label">Supported provider methods (Demo)</label>
          <select id="pg-method" className="field" value={method} onChange={e => setMethod(e.target.value)}>
            {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <fieldset style={{ border: 'none', padding: 'var(--space-3)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)' }}>
          <legend className="field-label">Simulate provider callback outcome (Demo testing)</legend>
          <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 4, flexWrap: 'wrap' }}>
            {(['success', 'pending', 'failed'] as const).map(st => (
              <label key={st} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
                <input type="radio" name="pgOutcome" checked={outcome === st} onChange={() => setOutcome(st)} />
                <span>{st.charAt(0).toUpperCase() + st.slice(1)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">Proceed to Demo Checkout →</button>
          <Link to={`/buyer/orders/${order.id}`} className="btn btn-ghost">Return to Order</Link>
        </div>
      </form>
    </div>
  )
}
