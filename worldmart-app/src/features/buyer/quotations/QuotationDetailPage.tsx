// ============================================================
// Quotation Details & Comparison — /buyer/quotations/:id (Phase 4.11, PDF p.24)
// ============================================================
import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState, ConfirmDialog } from '@/components/PortalUI'

export default function QuotationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { quotations, respondToQuotation } = useMockStore()
  const [rejectOpen, setRejectOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const quote = quotations.find(q => q.id === id)
  if (!quote) {
    return (
      <EmptyState
        title="Quotation not found"
        message={`No quotation found with ID ${id}.`}
        action={<Link to="/buyer/quotations" className="btn btn-primary btn-sm">Back to Quotations</Link>}
      />
    )
  }

  const totals = quote.lineItems.reduce(
    (acc, li) => {
      const sub = li.qty * li.unitPrice - (li.discount ?? 0)
      const tax = Math.round((sub * (li.taxPercent ?? 0)) / 100)
      return { sub: acc.sub + sub, tax: acc.tax + tax, grand: acc.grand + sub + tax }
    },
    { sub: 0, tax: 0, grand: 0 },
  )

  return (
    <div>
      <PageHeader
        title={`Quotation ${quote.id}`}
        subtitle={`From Seller ${quote.sellerId} · Valid until ${new Date(quote.validUntil).toLocaleDateString('en-IN')}`}
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Quotations', to: '/buyer/quotations' },
          { label: quote.id },
        ]}
        actions={
          quote.status === 'accepted' ? (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate(`/buyer/purchase-orders/new?quotationId=${quote.id}`)}
            >
              Generate Purchase Order →
            </button>
          ) : null
        }
      />

      {notice && <div className="auth-success-box" role="status">{notice}</div>}

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 860 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <StatusBadge
              status={quote.status.replace(/_/g, ' ')}
              tone={quote.status === 'accepted' ? 'green' : quote.status === 'rejected' ? 'error' : 'brass'}
            />
            {quote.leadId && <EntityChip id={quote.leadId} label="Ref" to={`/buyer/quotations/${quote.id}`} />}
          </div>
          <Link to={`/suppliers/${quote.sellerId}`} style={{ fontSize: 'var(--text-sm)', color: 'var(--color-green)', fontWeight: 700 }}>
            View seller profile →
          </Link>
        </div>

        <div className="table-scroll" style={{ boxShadow: 'none', marginBottom: 'var(--space-4)' }}>
          <table className="wm-table">
            <thead>
              <tr>
                <th>Product Specifications</th>
                <th>Qty &amp; Unit</th>
                <th>Unit Price</th>
                <th>Tax</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {quote.lineItems.map((li, i) => {
                const sub = li.qty * li.unitPrice
                const tax = Math.round((sub * (li.taxPercent ?? 0)) / 100)
                return (
                  <tr key={i}>
                    <td>{li.productName}</td>
                    <td>{li.qty} {li.unit}</td>
                    <td>{formatINR(li.unitPrice)}</td>
                    <td>{li.taxPercent ?? 0}% ({formatINR(tax)})</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(sub + tax)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-3)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-5)' }}>
          <div><strong>Delivery Terms:</strong> {quote.deliveryTerms ?? 'Standard'}</div>
          <div><strong>Payment Terms:</strong> {quote.paymentTerms ?? 'As agreed'}</div>
          <div><strong>Subtotal:</strong> {formatINR(totals.sub)}</div>
          <div><strong>Grand Total (incl. tax):</strong> <strong style={{ color: 'var(--color-green)' }}>{formatINR(totals.grand)}</strong></div>
          {quote.notes && <div style={{ gridColumn: '1 / -1' }}><strong>Seller Notes:</strong> {quote.notes}</div>}
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          {quote.status !== 'accepted' && quote.status !== 'rejected' && (
            <>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => { respondToQuotation(quote.id, 'accepted'); setNotice('Quotation accepted. You can now generate a Purchase Order.') }}
              >
                Accept quotation
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { respondToQuotation(quote.id, 'changes_requested'); setNotice('Revision request recorded in demo.') }}
              >
                Request change / negotiate
              </button>
              <button type="button" className="btn btn-danger" onClick={() => setRejectOpen(true)}>
                Reject quotation
              </button>
            </>
          )}
          {quote.status === 'accepted' && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/buyer/purchase-orders/new?quotationId=${quote.id}`)}
            >
              Generate Purchase Order →
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={rejectOpen}
        title={`Reject quotation ${quote.id}?`}
        message="This marks the seller's quotation as rejected in demo mode."
        confirmLabel="Reject quotation"
        danger
        onCancel={() => setRejectOpen(false)}
        onConfirm={() => {
          respondToQuotation(quote.id, 'rejected')
          setRejectOpen(false)
          setNotice('Quotation marked rejected.')
        }}
      />
    </div>
  )
}
