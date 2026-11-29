// ============================================================
// Payment Result — /buyer/payments/result (Phase 4.16, PDF p.26)
// ============================================================
import { useSearchParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip } from '@/components/PortalUI'

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams()
  const { payments } = useMockStore()

  const paymentId = searchParams.get('paymentId')
  const orderId = searchParams.get('orderId')
  const payment = payments.find(p => p.id === paymentId) ?? payments[0]

  const tone = payment?.status === 'success' ? 'green' : payment?.status === 'failed' ? 'error' : 'warning'

  return (
    <div>
      <PageHeader
        title="Payment Result (Demo)"
        subtitle="Provider callback status — simulated locally. Real verification requires server webhook confirmation."
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Payments', to: '/buyer/payments' },
          { label: 'Result' },
        ]}
      />

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 620, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }} role="status">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <StatusBadge status={`Demo ${payment?.status ?? 'pending'}`} tone={tone} />
          <span className="badge badge-warning">DEMO RECEIPT — NOT REAL PAYMENT</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
          <div><strong>Transaction Ref:</strong> <code>{payment?.reference ?? 'N/A'}</code></div>
          <div><strong>Amount:</strong> <strong>{payment ? formatINR(payment.amount) : '—'}</strong></div>
          <div><strong>Order Reference:</strong> {orderId ? <EntityChip id={orderId} to={`/buyer/orders/${orderId}`} /> : '—'}</div>
          <div><strong>Date &amp; Time:</strong> {payment ? new Date(payment.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          {(orderId || payment?.orderId) && (
            <Link to={`/buyer/orders/${orderId || payment?.orderId}`} className="btn btn-primary btn-sm">
              View Order
            </Link>
          )}
          {payment?.status === 'failed' && (orderId || payment?.orderId) && (
            <Link to={`/buyer/payments/${orderId || payment?.orderId}`} className="btn btn-secondary btn-sm">
              Retry Payment
            </Link>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            Download / Print Receipt (Demo)
          </button>
        </div>
      </div>
    </div>
  )
}
