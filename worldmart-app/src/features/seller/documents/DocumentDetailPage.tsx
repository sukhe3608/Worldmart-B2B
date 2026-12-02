// ============================================================
// Document Details — /seller/documents/:id
// Realistic A4 Invoice / Bill Preview + Live Seller Editor & Print
// ============================================================
import { useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import type { DocumentType, QuotationLineItem } from '@/domain/types'
import { PageHeader, StatusBadge, EntityChip, EmptyState, Timeline } from '@/components/PortalUI'
import InvoiceSheet from '@/components/InvoiceSheet'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const DOC_TITLES: Record<DocumentType, string> = {
  bill: 'Tax Invoice / Bill',
  proforma_invoice: 'Proforma Invoice',
  sales_order: 'Sales Order',
  purchase_order: 'Purchase Order',
}

export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { documents, parties, orders, updateDocument, updateDocumentStatus } = useMockStore()
  useDocumentTitle(id ? `Document ${id}` : 'Document')

  const [notice, setNotice] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [interState, setInterState] = useState(false)

  const doc = documents.find(d => d.id === id)

  // Editable draft state (initialized when user clicks Edit)
  const [draftType, setDraftType] = useState<DocumentType>('bill')
  const [draftItems, setDraftItems] = useState<QuotationLineItem[]>([])
  const [draftPaymentTerms, setDraftPaymentTerms] = useState('')
  const [draftDeliveryTerms, setDraftDeliveryTerms] = useState('')
  const [draftNotes, setDraftNotes] = useState('')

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

  function openEditor() {
    if (!doc) return
    setDraftType(doc.type)
    setDraftItems(doc.lineItems.map(li => ({ ...li })))
    setDraftPaymentTerms(doc.paymentTerms ?? '')
    setDraftDeliveryTerms(doc.deliveryTerms ?? '')
    setDraftNotes(doc.notes ?? '')
    setEditing(true)
    setNotice(null)
  }

  function updateItem(idx: number, patch: Partial<QuotationLineItem>) {
    setDraftItems(prev => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
  }

  function addItemRow() {
    setDraftItems(prev => [
      ...prev,
      {
        productId: `ITEM-${prev.length + 1}`,
        productName: 'Additional Industrial Item',
        qty: 1,
        unit: 'Unit',
        unitPrice: 100000, // ₹1,000
        taxPercent: 18,
      },
    ])
  }

  function removeItemRow(idx: number) {
    if (draftItems.length <= 1) return
    setDraftItems(prev => prev.filter((_, i) => i !== idx))
  }

  function saveEdits(andPrint = false) {
    if (!doc) return
    const validItems = draftItems.filter(li => li.productName.trim() && li.qty > 0)
    if (validItems.length === 0) return
    updateDocument(doc.id, {
      type: draftType,
      lineItems: validItems,
      paymentTerms: draftPaymentTerms.trim() || undefined,
      deliveryTerms: draftDeliveryTerms.trim() || undefined,
      notes: draftNotes.trim() || undefined,
    })
    setEditing(false)
    setNotice(`Saved changes to ${doc.id}. Ready to print.`)
    if (andPrint) {
      window.setTimeout(() => window.print(), 120)
    }
  }

  function handleSaveSubmit(e: FormEvent) {
    e.preventDefault()
    saveEdits(false)
  }

  return (
    <div>
      <PageHeader
        title={`Document ${doc.id}`}
        subtitle={`${DOC_TITLES[doc.type]} · Created ${new Date(doc.createdAt).toLocaleDateString('en-IN')}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Documents', to: '/seller/documents' },
          { label: doc.id },
        ]}
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => (editing ? setEditing(false) : openEditor())}
            >
              {editing ? 'Close Editor' : 'Edit Invoice / Bill'}
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
              Print A4 Invoice
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setNotice('Demo PDF download is simulated — use Print A4 Invoice → Save as PDF in your browser.')}
            >
              Download PDF (Demo)
            </button>
            {doc.status !== 'approved' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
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

      {notice && <div className="auth-success-box" role="status" style={{ marginBottom: 'var(--space-4)' }}>{notice}</div>}

      {/* Inline Seller Invoice / Bill Editor (hidden when printing) */}
      {editing && (
        <section className="card screen-only" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-5)', maxWidth: 880 }} aria-label="Edit invoice or bill">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Edit Invoice / Bill Details</h2>
            <span className="badge badge-green">Changes update the A4 preview &amp; printout</span>
          </div>

          <form onSubmit={handleSaveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-3)' }}>
              <div>
                <label htmlFor="ed-type" className="field-label">Document Type</label>
                <select
                  id="ed-type"
                  className="field"
                  value={draftType}
                  onChange={e => setDraftType(e.target.value as DocumentType)}
                >
                  <option value="bill">Tax Invoice / Bill</option>
                  <option value="proforma_invoice">Proforma Invoice (PI)</option>
                  <option value="sales_order">Sales Order (SO)</option>
                  <option value="purchase_order">Purchase Order (PO)</option>
                </select>
              </div>
              <div>
                <label htmlFor="ed-tax-mode" className="field-label">GST Tax Mode</label>
                <select
                  id="ed-tax-mode"
                  className="field"
                  value={interState ? 'igst' : 'cgst'}
                  onChange={e => setInterState(e.target.value === 'igst')}
                >
                  <option value="cgst">Intra-state (CGST + SGST)</option>
                  <option value="igst">Inter-state (IGST)</option>
                </select>
              </div>
            </div>

            {/* Editable Line Items */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="field-label" style={{ margin: 0 }}>Line Items</span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addItemRow}>
                  + Add Line Item
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {draftItems.map((li, idx) => {
                  const rowTotal = Math.round(li.qty * li.unitPrice * (1 + (li.taxPercent ?? 18) / 100))
                  return (
                    <div
                      key={idx}
                      className="invoice-editor-row"
                    >
                      <input
                        className="field"
                        aria-label={`Item ${idx + 1} name`}
                        value={li.productName}
                        onChange={e => updateItem(idx, { productName: e.target.value })}
                        placeholder="Item name"
                        required
                      />
                      <input
                        type="number"
                        min={1}
                        className="field"
                        aria-label={`Item ${idx + 1} quantity`}
                        value={li.qty}
                        onChange={e => updateItem(idx, { qty: Math.max(1, Number(e.target.value) || 1) })}
                      />
                      <input
                        className="field"
                        aria-label={`Item ${idx + 1} unit`}
                        value={li.unit}
                        onChange={e => updateItem(idx, { unit: e.target.value })}
                        placeholder="Unit"
                      />
                      <input
                        type="number"
                        min={0}
                        step="1"
                        className="field"
                        aria-label={`Item ${idx + 1} unit price in rupees`}
                        value={Math.round(li.unitPrice / 100)}
                        onChange={e => updateItem(idx, { unitPrice: Math.max(0, Number(e.target.value) || 0) * 100 })}
                        title="Unit rate in ₹"
                      />
                      <input
                        type="number"
                        min={0}
                        max={28}
                        className="field"
                        aria-label={`Item ${idx + 1} GST percent`}
                        value={li.taxPercent ?? 18}
                        onChange={e => updateItem(idx, { taxPercent: Math.max(0, Number(e.target.value) || 0) })}
                        title="GST %"
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, minWidth: 72, textAlign: 'right' }}>
                          {formatINR(rowTotal)}
                        </span>
                        {draftItems.length > 1 && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => removeItemRow(idx)}
                            aria-label={`Remove item ${idx + 1}`}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-3)' }}>
              <div>
                <label htmlFor="ed-pay" className="field-label">Payment Terms</label>
                <input id="ed-pay" className="field" value={draftPaymentTerms} onChange={e => setDraftPaymentTerms(e.target.value)} placeholder="e.g. 50% advance, balance on dispatch" />
              </div>
              <div>
                <label htmlFor="ed-del" className="field-label">Delivery Terms</label>
                <input id="ed-del" className="field" value={draftDeliveryTerms} onChange={e => setDraftDeliveryTerms(e.target.value)} placeholder="e.g. Ex-works Surat" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="ed-notes" className="field-label">Invoice Notes / Remarks</label>
                <input id="ed-notes" className="field" value={draftNotes} onChange={e => setDraftNotes(e.target.value)} placeholder="Additional notes printed on invoice" />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="submit" className="btn btn-primary btn-sm">Save Changes</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => saveEdits(true)}>
                Save &amp; Print A4
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        </section>
      )}

      {/* Status + Linked Entities Bar (screen-only) */}
      <div className="screen-only" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 'var(--space-3)' }}>
        <StatusBadge status={doc.status} tone={doc.status === 'approved' || doc.status === 'paid' ? 'green' : 'warning'} />
        {doc.source === 'lead' && doc.leadId
          ? <EntityChip id={doc.leadId} label="Lead" to={`/seller/leads/${doc.leadId}`} />
          : <span className="badge badge-muted">Existing Partner (no lead)</span>}
        {relatedOrder && <EntityChip id={relatedOrder.id} label="Order" to={`/seller/orders/${relatedOrder.id}`} />}
      </div>

      {/* Full-Width A4 Invoice Preview (prints cleanly without sidebars) */}
      <InvoiceSheet
        docTitle={DOC_TITLES[doc.type]}
        docNumber={doc.id}
        dateIso={doc.createdAt}
        statusLabel={doc.status}
        seller={{
          name: 'PolyTech Polymers Private Limited',
          address: 'Plot 14, GIDC Industrial Estate, Sachin, Surat, Gujarat – 394230',
          gstin: '24AABCP1234F1Z5',
          state: '24 - Gujarat',
          contact: 'Priya Mehta · +91 91234 56789',
        }}
        buyer={{
          name: party?.businessName ?? doc.partyId,
          contact: party?.contactName ? `${party.contactName}${party.phone ? ` (${party.phone})` : ''}` : undefined,
          address: party?.address,
        }}
        lineItems={doc.lineItems}
        referenceLabel={relatedOrder?.id ?? doc.leadId}
        paymentTerms={doc.paymentTerms}
        deliveryTerms={doc.deliveryTerms}
        notes={doc.notes}
        interState={interState}
      />

      {/* Document History (screen-only, below invoice so invoice has full width) */}
      <section className="card screen-only" style={{ padding: 'var(--space-5)', marginTop: 'var(--space-5)', maxWidth: 880 }}>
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
  )
}
