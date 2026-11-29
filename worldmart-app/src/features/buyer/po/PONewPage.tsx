// ============================================================
// Create Purchase Order — /buyer/purchase-orders/new (Phase 4.13, PDF p.25)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader } from '@/components/PortalUI'

export default function PONewPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { quotations, createPOFromQuotation } = useMockStore()

  const initialQ = searchParams.get('quotationId') || quotations[0]?.id || ''
  const [quotationId, setQuotationId] = useState(initialQ)
  const [deliveryAddress, setDeliveryAddress] = useState('45, GIDC Estate, Ahmedabad, Gujarat – 382421')
  const [notes, setNotes] = useState('Please include test certificate with dispatch.')

  const selectedQuote = quotations.find(q => q.id === quotationId)
  const total = selectedQuote?.lineItems.reduce((s, li) => {
    const sub = li.qty * li.unitPrice
    return s + sub + Math.round((sub * (li.taxPercent ?? 0)) / 100)
  }, 0) ?? 0

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!selectedQuote || !deliveryAddress.trim()) return
    const po = createPOFromQuotation(selectedQuote.id, deliveryAddress.trim(), notes.trim())
    navigate(`/buyer/purchase-orders/${po.id}`)
  }

  return (
    <div>
      <PageHeader
        title="Create Purchase Order"
        subtitle="Generate and send a formal PO from a quotation; creates a linked order visible to the seller."
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Purchase Orders', to: '/buyer/purchase-orders' },
          { label: 'New PO' },
        ]}
      />

      <form onSubmit={handleSubmit} className="card" style={{ padding: 'var(--space-6)', maxWidth: 780, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div>
          <label htmlFor="po-quote" className="field-label">Source Quotation <span className="required">*</span></label>
          <select id="po-quote" className="field" value={quotationId} onChange={e => setQuotationId(e.target.value)}>
            {quotations.map(q => (
              <option key={q.id} value={q.id}>
                {q.id} — {q.lineItems[0]?.productName} ({q.lineItems[0]?.qty} {q.lineItems[0]?.unit})
              </option>
            ))}
          </select>
        </div>

        {selectedQuote && (
          <div style={{ padding: 'var(--space-3)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)' }}>
            <div><strong>Seller:</strong> {selectedQuote.sellerId}</div>
            <div><strong>Payment Terms:</strong> {selectedQuote.paymentTerms}</div>
            <div><strong>Total (incl. tax):</strong> <strong style={{ color: 'var(--color-green)' }}>{formatINR(total)}</strong></div>
          </div>
        )}

        <div>
          <label htmlFor="po-addr" className="field-label">Delivery address <span className="required">*</span></label>
          <textarea id="po-addr" rows={2} className="field" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} required />
        </div>

        <div>
          <label htmlFor="po-notes" className="field-label">Buyer notes</label>
          <textarea id="po-notes" rows={2} className="field" value={notes} onChange={e => setNotes(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary" disabled={!selectedQuote}>Generate &amp; Send PO</button>
          <Link to="/buyer/purchase-orders" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
