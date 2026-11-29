// ============================================================
// Quotations Received — /buyer/quotations (Phase 4.10, PDF p.23)
// ============================================================
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function QuotationsPage() {
  useDocumentTitle('Quotations')
  const { quotations, respondToQuotation } = useMockStore()

  return (
    <div>
      <PageHeader
        title="Quotations Received"
        subtitle="Compare commercial offers from sellers, request revisions, or accept to generate a PO."
        breadcrumbs={[{ label: 'Buyer', to: '/buyer' }, { label: 'Quotations' }]}
      />

      {quotations.length === 0 ? (
        <EmptyState
          title="No quotations received"
          message="Post an RFQ to receive quotes from verified marketplace suppliers."
          action={<Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">+ Post RFQ</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Quote ID</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Quoted Price</th>
                <th>Tax / Terms</th>
                <th>Validity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotations.map(q => {
                const li = q.lineItems[0]
                const subtotal = q.lineItems.reduce((s, item) => s + item.qty * item.unitPrice, 0)
                return (
                  <tr key={q.id}>
                    <td><EntityChip id={q.id} to={`/buyer/quotations/${q.id}`} /></td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{li?.productName}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Seller {q.sellerId}</div>
                    </td>
                    <td>{li?.qty} {li?.unit}</td>
                    <td style={{ fontWeight: 800, color: 'var(--color-green)' }}>{formatINR(subtotal)}</td>
                    <td style={{ fontSize: 'var(--text-xs)' }}>
                      +{li?.taxPercent ?? 0}% tax · {q.deliveryTerms}
                    </td>
                    <td>{new Date(q.validUntil).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>
                      <StatusBadge
                        status={q.status.replace(/_/g, ' ')}
                        tone={q.status === 'accepted' ? 'green' : q.status === 'rejected' ? 'error' : 'brass'}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Link to={`/buyer/quotations/${q.id}`} className="btn btn-primary btn-sm">Open &amp; Compare</Link>
                        {q.status === 'sent' && (
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => respondToQuotation(q.id, 'accepted')}>
                            Accept
                          </button>
                        )}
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
