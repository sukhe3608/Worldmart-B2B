// ============================================================
// Create RFQ — /buyer/rfqs/new (Phase 4.8, PDF p.23)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader } from '@/components/PortalUI'

export default function RFQNewPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { categories, submitRFQ } = useMockStore()

  const [productName, setProductName] = useState(searchParams.get('product') ?? '')
  const [categoryId, setCategoryId] = useState(searchParams.get('cat') ?? categories[0]?.id ?? 'CAT-01')
  const [description, setDescription] = useState('')
  const [quantity, setQuantity] = useState('10')
  const [unit, setUnit] = useState('MT')
  const [deliveryLocation, setDeliveryLocation] = useState('Ahmedabad, Gujarat')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [attachment, setAttachment] = useState<string | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)

  function handleSave(status: 'draft' | 'submitted', e?: FormEvent) {
    e?.preventDefault()
    if (!productName.trim() || !deliveryLocation.trim()) {
      setError('Product name and delivery location are required.')
      return
    }
    const created = submitRFQ({
      buyerId: 'B-001',
      productName: productName.trim(),
      categoryId,
      description: description.trim() || undefined,
      quantity: Math.max(1, Number(quantity) || 1),
      unit,
      deliveryLocation: deliveryLocation.trim(),
      deliveryDate: deliveryDate || undefined,
      attachments: attachment ? [attachment] : undefined,
      status,
    })
    navigate(`/buyer/rfqs/${created.id}`)
  }

  return (
    <div>
      <PageHeader
        title="Post a Buying Requirement (RFQ)"
        subtitle="Describe your product specs, quantity and delivery location to invite seller quotes."
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'RFQs', to: '/buyer/rfqs' },
          { label: 'New RFQ' },
        ]}
      />

      <form onSubmit={e => handleSave('submitted', e)} className="card" style={{ padding: 'var(--space-6)', maxWidth: 780, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {error && <div className="auth-error-summary" role="alert">{error}</div>}

        <div className="form-grid-2">
          <div>
            <label htmlFor="rfq-prod" className="field-label">Product / service required <span className="required">*</span></label>
            <input id="rfq-prod" className="field" value={productName} onChange={e => setProductName(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="rfq-cat" className="field-label">Category <span className="required">*</span></label>
            <select id="rfq-cat" className="field" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="rfq-qty" className="field-label">Quantity <span className="required">*</span></label>
            <input id="rfq-qty" type="number" min={1} className="field" value={quantity} onChange={e => setQuantity(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="rfq-unit" className="field-label">Unit</label>
            <input id="rfq-unit" className="field" value={unit} onChange={e => setUnit(e.target.value)} />
          </div>
          <div>
            <label htmlFor="rfq-loc" className="field-label">Delivery city / location <span className="required">*</span></label>
            <input id="rfq-loc" className="field" value={deliveryLocation} onChange={e => setDeliveryLocation(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="rfq-date" className="field-label">Required delivery date (optional)</label>
            <input id="rfq-date" type="date" className="field" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
          </div>
        </div>

        <div>
          <label htmlFor="rfq-desc" className="field-label">Specifications &amp; requirement description</label>
          <textarea id="rfq-desc" rows={3} className="field" value={description} onChange={e => setDescription(e.target.value)} placeholder="Grade, thickness, standards, packaging preferences..." />
        </div>

        <div>
          <label htmlFor="rfq-file" className="field-label">Reference specification file (optional demo)</label>
          <input id="rfq-file" type="file" accept=".pdf,.jpg,.jpeg,.png" className="field" onChange={e => setAttachment(e.target.files?.[0]?.name)} />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary">Submit RFQ (Demo)</button>
          <button type="button" className="btn btn-secondary" onClick={() => handleSave('draft')}>Save draft</button>
          <Link to="/buyer/rfqs" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
