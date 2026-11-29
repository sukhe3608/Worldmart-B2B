// ============================================================
// RFQ Detail — /buyer/rfqs/:id (Phase 4.9, PDF p.23)
// ============================================================
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'

export default function RFQDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { rfqs, categories, quotations } = useMockStore()
  const [closedDemo, setClosedDemo] = useState(false)

  const rfq = rfqs.find(r => r.id === id)
  if (!rfq) {
    return (
      <EmptyState
        title="RFQ not found"
        message={`No RFQ found with ID ${id}.`}
        action={<Link to="/buyer/rfqs" className="btn btn-primary btn-sm">Back to RFQs</Link>}
      />
    )
  }

  const catName = categories.find(c => c.id === rfq.categoryId)?.name ?? rfq.categoryId
  const effectiveStatus = closedDemo ? 'closed' : rfq.status

  return (
    <div>
      <PageHeader
        title={`RFQ ${rfq.id} — ${rfq.productName}`}
        subtitle={`${catName} · Delivery: ${rfq.deliveryLocation}`}
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'RFQs', to: '/buyer/rfqs' },
          { label: rfq.id },
        ]}
        actions={
          effectiveStatus !== 'closed' ? (
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setClosedDemo(true)}>
              Close / cancel RFQ
            </button>
          ) : null
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Requirement Details</h2>
            <StatusBadge status={effectiveStatus} tone={effectiveStatus === 'submitted' ? 'green' : 'muted'} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--text-sm)' }}>
            <div><strong>Quantity:</strong> {rfq.quantity} {rfq.unit}</div>
            <div><strong>Delivery Location:</strong> {rfq.deliveryLocation}</div>
            {rfq.deliveryDate && <div><strong>Target Delivery Date:</strong> {rfq.deliveryDate}</div>}
            <div><strong>Specifications:</strong> {rfq.description ?? 'None provided'}</div>
            {rfq.attachments && rfq.attachments.length > 0 && (
              <div><strong>Attachments:</strong> <code>{rfq.attachments.join(', ')}</code></div>
            )}
          </div>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Quotations Received ({quotations.length})</h2>
          {quotations.map(q => {
            const total = q.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
            return (
              <div key={q.id} style={{ padding: 'var(--space-3)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div>
                  <EntityChip id={q.id} to={`/buyer/quotations/${q.id}`} />
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 4 }}>
                    Quoted: {formatINR(total)}
                  </div>
                </div>
                <Link to={`/buyer/quotations/${q.id}`} className="btn btn-primary btn-sm">Compare / Review</Link>
              </div>
            )
          })}
        </section>
      </div>
    </div>
  )
}
