// ============================================================
// Create Document Page — /seller/documents/new (Phase 3.20, PDF pp.12, 33)
// Supports Portal Lead (auto-fills from Lead ID) vs Existing Partner
// ============================================================
import { useState, useEffect, type FormEvent } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import type { DocumentSource, DocumentType, QuotationLineItem } from '@/domain/types'
import { PageHeader } from '@/components/PortalUI'

export default function DocumentNewPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { purchasedLeads, leads, parties, products, createDocument } = useMockStore()

  const initialSource = searchParams.get('source') === 'own_partner' ? 'own_partner' : 'lead'
  const initialLeadId = searchParams.get('leadId') || purchasedLeads[0]?.leadId || ''

  const [source, setSource] = useState<DocumentSource>(initialSource)
  const [selectedLeadId, setSelectedLeadId] = useState(initialLeadId)
  const [selectedPartyId, setSelectedPartyId] = useState(parties.find(p => p.source === 'own')?.id || parties[0]?.id || '')
  const [docType, setDocType] = useState<DocumentType>('proforma_invoice')
  const [docDate, setDocDate] = useState(new Date().toISOString().slice(0, 10))
  const [paymentTerms, setPaymentTerms] = useState('50% advance, 50% on delivery')
  const [deliveryTerms, setDeliveryTerms] = useState('Dispatch within 7 days')
  const [notes, setNotes] = useState('')
  const [lineItems, setLineItems] = useState<QuotationLineItem[]>([
    { productId: 'P-001', productName: 'HDPE Granules Grade A', qty: 10, unit: 'MT', unitPrice: 9200000, discount: 0, taxPercent: 18 },
  ])

  // Carry forward buyer and product details automatically when selecting a Portal Lead (PDF p.32)
  useEffect(() => {
    if (source !== 'lead' || !selectedLeadId) return
    const lead = leads.find(l => l.id === selectedLeadId)
    if (!lead) return
    setLineItems([
      {
        productId: 'P-001',
        productName: lead.productName,
        qty: lead.quantity,
        unit: lead.unit,
        unitPrice: 9200000,
        discount: 0,
        taxPercent: 18,
      },
    ])
  }, [source, selectedLeadId, leads])

  const selectedPurchasedLead = purchasedLeads.find(pl => pl.leadId === selectedLeadId)
  const selectedParty = parties.find(p => p.id === selectedPartyId)

  const totals = lineItems.reduce(
    (acc, li) => {
      const base = li.qty * li.unitPrice - (li.discount ?? 0)
      const tax = Math.round((base * (li.taxPercent ?? 0)) / 100)
      return { sub: acc.sub + base, tax: acc.tax + tax, grand: acc.grand + base + tax }
    },
    { sub: 0, tax: 0, grand: 0 },
  )

  function updateItem(idx: number, patch: Partial<QuotationLineItem>) {
    setLineItems(prev => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
  }

  function addItemRow() {
    const p = products[0]
    setLineItems(prev => [
      ...prev,
      { productId: p?.id ?? 'CUSTOM', productName: p?.name ?? 'Product', qty: 1, unit: p?.unit ?? 'Piece', unitPrice: p?.price ?? 100000, discount: 0, taxPercent: 18 },
    ])
  }

  function handleCreate(status: 'draft' | 'sent', e?: FormEvent) {
    e?.preventDefault()
    const partyId = source === 'lead'
      ? (parties.find(p => p.linkedLeadIds.includes(selectedLeadId))?.id ?? 'B-001')
      : selectedPartyId

    const created = createDocument({
      type: docType,
      source,
      leadId: source === 'lead' ? selectedLeadId : undefined,
      partyId,
      lineItems,
      status,
      paymentTerms,
      deliveryTerms,
      notes,
    })
    navigate(`/seller/documents/${created.id}`)
  }

  return (
    <div>
      <PageHeader
        title="Create Trade Document"
        subtitle="Choose Portal Lead (auto-carries Lead ID & buyer details) or Existing Partner."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Documents', to: '/seller/documents' },
          { label: 'Create' },
        ]}
      />

      <form onSubmit={e => handleCreate('sent', e)} className="card" style={{ padding: 'var(--space-6)', maxWidth: 920, display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
        {/* Transaction Source Selector (Handwritten requirement) */}
        <section>
          <div className="field-label">Transaction source <span className="required">*</span></div>
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${source === 'lead' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSource('lead')}
            >
              Portal Lead (links Lead ID)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${source === 'own_partner' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSource('own_partner')}
            >
              Existing Partner (Parties)
            </button>
          </div>
        </section>

        <div className="form-grid-2">
          <div>
            <label htmlFor="dn-type" className="field-label">Document type</label>
            <select id="dn-type" className="field" value={docType} onChange={e => setDocType(e.target.value as DocumentType)}>
              <option value="proforma_invoice">Proforma Invoice (PI)</option>
              <option value="sales_order">Sales Order (SO)</option>
              <option value="bill">Tax Invoice / Bill</option>
              <option value="purchase_order">Purchase Order (PO)</option>
            </select>
          </div>

          <div>
            <label htmlFor="dn-date" className="field-label">Document date</label>
            <input id="dn-date" type="date" className="field" value={docDate} onChange={e => setDocDate(e.target.value)} />
          </div>

          {source === 'lead' ? (
            <div>
              <label htmlFor="dn-lead" className="field-label">Select purchased Lead ID</label>
              <select id="dn-lead" className="field" value={selectedLeadId} onChange={e => setSelectedLeadId(e.target.value)}>
                {purchasedLeads.map(pl => (
                  <option key={pl.leadId} value={pl.leadId}>
                    {pl.leadId} — {pl.buyerContact.businessName}
                  </option>
                ))}
              </select>
              {selectedPurchasedLead && (
                <div className="field-hint">
                  Carried forward: {selectedPurchasedLead.buyerContact.name} · {selectedPurchasedLead.buyerContact.phone}
                </div>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="dn-party" className="field-label">Select Existing Partner (no Lead ID)</label>
              <select id="dn-party" className="field" value={selectedPartyId} onChange={e => setSelectedPartyId(e.target.value)}>
                {parties.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.businessName} ({p.source === 'own' ? 'Own' : 'Portal'})
                  </option>
                ))}
              </select>
              {selectedParty && (
                <div className="field-hint">{selectedParty.contactName} · {selectedParty.address ?? 'No address'}</div>
              )}
            </div>
          )}
        </div>

        {/* Line Items Editor */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Line Items</h2>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addItemRow}>+ Add item</button>
          </div>

          <div className="table-scroll" style={{ boxShadow: 'none' }}>
            <table className="wm-table">
              <thead>
                <tr>
                  <th>Product / Service</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Unit Price (₹)</th>
                  <th>Tax %</th>
                  <th>Line Total</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {lineItems.map((li, idx) => {
                  const base = li.qty * li.unitPrice - (li.discount ?? 0)
                  const total = base + Math.round((base * (li.taxPercent ?? 0)) / 100)
                  return (
                    <tr key={idx}>
                      <td>
                        <input
                          aria-label="Item name"
                          className="field"
                          value={li.productName}
                          onChange={e => updateItem(idx, { productName: e.target.value })}
                        />
                      </td>
                      <td>
                        <input
                          aria-label="Quantity"
                          type="number"
                          min={1}
                          className="field"
                          style={{ width: 80 }}
                          value={li.qty}
                          onChange={e => updateItem(idx, { qty: Math.max(1, Number(e.target.value) || 1) })}
                        />
                      </td>
                      <td>
                        <input
                          aria-label="Unit"
                          className="field"
                          style={{ width: 75 }}
                          value={li.unit}
                          onChange={e => updateItem(idx, { unit: e.target.value })}
                        />
                      </td>
                      <td>
                        <input
                          aria-label="Unit price in rupees"
                          type="number"
                          min={0}
                          className="field"
                          style={{ width: 110 }}
                          value={li.unitPrice / 100}
                          onChange={e => updateItem(idx, { unitPrice: Math.round((Number(e.target.value) || 0) * 100) })}
                        />
                      </td>
                      <td>
                        <input
                          aria-label="Tax percent"
                          type="number"
                          min={0}
                          max={28}
                          className="field"
                          style={{ width: 70 }}
                          value={li.taxPercent ?? 0}
                          onChange={e => updateItem(idx, { taxPercent: Number(e.target.value) || 0 })}
                        />
                      </td>
                      <td style={{ fontWeight: 700 }}>{formatINR(total)}</td>
                      <td>
                        {lineItems.length > 1 && (
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLineItems(prev => prev.filter((_, i) => i !== idx))}>
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-3)', fontSize: 'var(--text-sm)', gap: 'var(--space-5)', flexWrap: 'wrap' }}>
            <span>Subtotal: <strong>{formatINR(totals.sub)}</strong></span>
            <span>Tax: <strong>{formatINR(totals.tax)}</strong></span>
            <span style={{ fontSize: 'var(--text-md)', color: 'var(--color-green)' }}>
              Total: <strong>{formatINR(totals.grand)}</strong>
            </span>
          </div>
        </section>

        <div className="form-grid-2">
          <div>
            <label htmlFor="dn-pay" className="field-label">Payment terms</label>
            <input id="dn-pay" className="field" value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} />
          </div>
          <div>
            <label htmlFor="dn-del" className="field-label">Delivery terms</label>
            <input id="dn-del" className="field" value={deliveryTerms} onChange={e => setDeliveryTerms(e.target.value)} />
          </div>
        </div>

        <div>
          <label htmlFor="dn-notes" className="field-label">Notes</label>
          <textarea id="dn-notes" rows={2} className="field" value={notes} onChange={e => setNotes(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">Generate document</button>
          <button type="button" className="btn btn-secondary" onClick={() => handleCreate('draft')}>Save draft</button>
          <Link to="/seller/documents" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
