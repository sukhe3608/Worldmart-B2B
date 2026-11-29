// ============================================================
// Document Details — /seller/documents/:id (Phase 3.21, PDF pp.12–13)
// ============================================================
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState, Timeline } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { documents, parties, orders, updateDocumentStatus } = useMockStore()
  useDocumentTitle(id ? `Document ${id}` : 'Document')
  const [notice, setNotice] = useState<string | null>(null)

  const doc = documents.find(d => d.id === id)
  if (!doc) {
    return (
      <EmptyState
        title="Document not found"
        message={`No document found with ID ${id}.`}
        action={<Link to="/seller/documents" className="btn btn-primary btn-sm">Back to Documents</Link>}
      />
    )
  }

  const party = parties.find(p => p.id === doc.partyId || (doc.leadId && p.linkedLeadIds.includes(doc.leadId)))
  const relatedOrder = orders.find(o => doc.leadId && o.leadId === doc.leadId)
  const grandTotal = doc.lineItems.reduce((sum, li) => {
    const base = li.qty * li.unitPrice - (li.discount ?? 0)
    return sum + base + Math.round((base * (li.taxPercent ?? 0)) / 100)
  }, 0)

  return (
    <div>
      {/* Print-only letterhead (hidden on screen, visible in @media print) */}
      <div className="print-letterhead" style={{ display: 'none' }} aria-hidden="true">
        <div className="print-letterhead-brand">World<span>Mart</span></div>
        <div className="print-letterhead-meta">
          <strong>{doc.type.replace(/_/g, ' ').toUpperCase()}</strong><br />
          Document ID: {doc.id}<br />
          Date: {new Date(doc.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}
        </div>
      </div>

      <PageHeader
        title={`Document ${doc.id}`}
        subtitle={`${doc.type.replace(/_/g, ' ').toUpperCase()} · Created ${new Date(doc.createdAt).toLocaleDateString('en-IN')}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Documents', to: '/seller/documents' },
          { label: doc.id },
        ]}
        actions={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              Print
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setNotice('Demo PDF download/share is simulated — real PDF generation requires backend service.')}
            >
              Download PDF (Demo)
            </button>
            {doc.status !== 'approved' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  updateDocumentStatus(doc.id, 'approved', 'Buyer approval recorded (demo)')
                  setNotice('Document marked approved in demo store.')
                }}
              >
                Mark Approved (Demo)
              </button>
            )}
          </>
        }
      />

      {notice && <div className="auth-success-box" role="status">{notice}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <StatusBadge status={doc.status} tone={doc.status === 'approved' || doc.status === 'paid' ? 'green' : 'warning'} />
              {doc.source === 'lead' && doc.leadId
                ? <EntityChip id={doc.leadId} label="Lead" to={`/seller/leads/${doc.leadId}`} />
                : <span className="badge badge-muted">Existing Partner (no lead)</span>}
              {relatedOrder && <EntityChip id={relatedOrder.id} label="Order" to={`/seller/orders/${relatedOrder.id}`} />}
            </div>
            <strong>{party?.businessName ?? doc.partyId}</strong>
          </div>

          <div className="table-scroll" style={{ boxShadow: 'none' }}>
            <table className="wm-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Tax</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {doc.lineItems.map((li, i) => {
                  const base = li.qty * li.unitPrice
                  const total = base + Math.round((base * (li.taxPercent ?? 0)) / 100)
                  return (
                    <tr key={i}>
                      <td>{li.productName}</td>
                      <td>{li.qty} {li.unit}</td>
                      <td>{formatINR(li.unitPrice)}</td>
                      <td>{li.taxPercent ?? 0}%</td>
                      <td style={{ fontWeight: 700 }}>{formatINR(total)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: 'right', marginTop: 'var(--space-4)', fontSize: 'var(--text-lg)', fontWeight: 900, color: 'var(--color-green)' }}>
            Total: {formatINR(grandTotal)}
          </div>

          <div style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
            {doc.paymentTerms && <div><strong>Payment Terms:</strong> {doc.paymentTerms}</div>}
            {doc.deliveryTerms && <div><strong>Delivery Terms:</strong> {doc.deliveryTerms}</div>}
            {doc.notes && <div><strong>Notes:</strong> {doc.notes}</div>}
          </div>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)', height: 'fit-content' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Document History</h2>
          <Timeline
            steps={doc.history.map(ev => ({
              title: ev.action,
              meta: `${ev.actor} · ${new Date(ev.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`,
              note: ev.note,
            }))}
          />
        </section>
      </div>
    </div>
  )
}
