// ============================================================
// Add Product Page — /seller/inventory/new (Phase 3.6, PDF p.6)
// ============================================================
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader } from '@/components/PortalUI'

export default function InventoryNewPage() {
  const { categories, addProduct } = useMockStore()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 'CAT-01')
  const [description, setDescription] = useState('')
  const [brand, setBrand] = useState('')
  const [sku, setSku] = useState('')
  const [unit, setUnit] = useState('Piece')
  const [priceType, setPriceType] = useState<'fixed' | 'rfq'>('fixed')
  const [priceRupees, setPriceRupees] = useState('')
  const [moq, setMoq] = useState('1')
  const [stockQty, setStockQty] = useState('10')
  const [dispatchLocation, setDispatchLocation] = useState('Surat, Gujarat')
  const [dispatchDays, setDispatchDays] = useState('3')
  const [imageFileName, setImageFileName] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate(isPublish: boolean) {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Product name is required.'
    if (!sku.trim()) e.sku = 'SKU / product code is required.'
    if (!unit.trim()) e.unit = 'Unit of measure is required.'
    if (isPublish && !description.trim()) e.description = 'Description is required before publishing.'
    if (priceType === 'fixed' && (!priceRupees || Number(priceRupees) <= 0)) {
      e.priceRupees = 'Enter a valid price greater than 0, or switch to Request Quotation.'
    }
    if (Number(moq) < 1) e.moq = 'MOQ must be at least 1.'
    if (Number(stockQty) < 0) e.stockQty = 'Stock cannot be negative.'
    return e
  }

  function save(status: 'draft' | 'published', e?: FormEvent) {
    e?.preventDefault()
    const errs = validate(status === 'published')
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    const created = addProduct({
      name: name.trim(),
      categoryId,
      description: description.trim() || 'Draft product description',
      images: imageFileName ? [imageFileName] : [],
      brand: brand.trim() || undefined,
      sku: sku.trim().toUpperCase(),
      unit: unit.trim(),
      priceType,
      price: priceType === 'fixed' ? Math.round(Number(priceRupees) * 100) : undefined,
      moq: Number(moq),
      stockQty: Number(stockQty),
      dispatchLocation: dispatchLocation.trim(),
      dispatchDays: Number(dispatchDays) || 3,
      status: Number(stockQty) === 0 && status === 'published' ? 'out_of_stock' : status,
      sellerId: 'S-001',
    })
    navigate(`/seller/inventory/${created.id}`)
  }

  return (
    <div>
      <PageHeader
        title="Add New Product"
        subtitle="Capture product specifications, pricing or RFQ mode, MOQ, stock and dispatch details."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Inventory', to: '/seller/inventory' },
          { label: 'Add Product' },
        ]}
      />

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 860 }}>
        {Object.keys(errors).length > 0 && (
          <div className="auth-error-summary" role="alert">
            Please fix the highlighted fields before saving.
          </div>
        )}

        <form onSubmit={e => save('published', e)} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="form-grid-2">
            <div>
              <label htmlFor="np-name" className="field-label">Product name <span className="required">*</span></label>
              <input id="np-name" className={`field${errors.name ? ' field-error' : ''}`} value={name} onChange={e => setName(e.target.value)} />
              {errors.name && <div className="field-error-msg">{errors.name}</div>}
            </div>

            <div>
              <label htmlFor="np-cat" className="field-label">Category <span className="required">*</span></label>
              <select id="np-cat" className="field" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="np-brand" className="field-label">Brand / manufacturer (optional)</label>
              <input id="np-brand" className="field" value={brand} onChange={e => setBrand(e.target.value)} />
            </div>

            <div>
              <label htmlFor="np-sku" className="field-label">SKU / product code <span className="required">*</span></label>
              <input id="np-sku" className={`field${errors.sku ? ' field-error' : ''}`} value={sku} onChange={e => setSku(e.target.value)} placeholder="e.g. HDPE-200" />
              {errors.sku && <div className="field-error-msg">{errors.sku}</div>}
            </div>
          </div>

          <div>
            <label htmlFor="np-desc" className="field-label">Product description</label>
            <textarea
              id="np-desc"
              rows={3}
              className={`field${errors.description ? ' field-error' : ''}`}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Material grade, dimensions, certifications, packaging..."
            />
            {errors.description && <div className="field-error-msg">{errors.description}</div>}
          </div>

          <div className="form-grid-2">
            <div>
              <label htmlFor="np-unit" className="field-label">Unit of measure <span className="required">*</span></label>
              <select id="np-unit" className="field" value={unit} onChange={e => setUnit(e.target.value)}>
                {['Piece', 'kg', 'MT', 'TON', 'Set', 'Box', 'Litre', 'Meter'].map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="np-ptype" className="field-label">Pricing mode</label>
              <select id="np-ptype" className="field" value={priceType} onChange={e => setPriceType(e.target.value as 'fixed' | 'rfq')}>
                <option value="fixed">Fixed Price</option>
                <option value="rfq">Request Quotation (RFQ only)</option>
              </select>
            </div>

            {priceType === 'fixed' && (
              <div>
                <label htmlFor="np-price" className="field-label">Unit price (INR ₹) <span className="required">*</span></label>
                <input id="np-price" type="number" min={1} className={`field${errors.priceRupees ? ' field-error' : ''}`} value={priceRupees} onChange={e => setPriceRupees(e.target.value)} />
                {errors.priceRupees && <div className="field-error-msg">{errors.priceRupees}</div>}
              </div>
            )}

            <div>
              <label htmlFor="np-moq" className="field-label">Minimum Order Quantity (MOQ)</label>
              <input id="np-moq" type="number" min={1} className="field" value={moq} onChange={e => setMoq(e.target.value)} />
            </div>

            <div>
              <label htmlFor="np-stock" className="field-label">Available stock quantity</label>
              <input id="np-stock" type="number" min={0} className="field" value={stockQty} onChange={e => setStockQty(e.target.value)} />
            </div>

            <div>
              <label htmlFor="np-loc" className="field-label">Dispatch location</label>
              <input id="np-loc" className="field" value={dispatchLocation} onChange={e => setDispatchLocation(e.target.value)} />
            </div>

            <div>
              <label htmlFor="np-days" className="field-label">Estimated dispatch time (days)</label>
              <input id="np-days" type="number" min={1} className="field" value={dispatchDays} onChange={e => setDispatchDays(e.target.value)} />
            </div>

            <div>
              <label htmlFor="np-img" className="field-label">Product image (optional demo)</label>
              <input
                id="np-img"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="field"
                onChange={e => setImageFileName(e.target.files?.[0]?.name ?? null)}
              />
              {imageFileName && <div className="field-hint">Selected: {imageFileName}</div>}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', paddingTop: 'var(--space-2)' }}>
            <button type="submit" className="btn btn-primary">Publish product</button>
            <button type="button" className="btn btn-secondary" onClick={() => save('draft')}>Save as draft</button>
            <Link to="/seller/inventory" className="btn btn-ghost">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
