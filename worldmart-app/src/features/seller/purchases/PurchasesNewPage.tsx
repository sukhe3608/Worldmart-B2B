// ============================================================
// Create Purchase Record — /seller/purchases/new (Phase 3.30, PDF p.17)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader } from '@/components/PortalUI'

export default function PurchasesNewPage() {
  const { addPurchase } = useMockStore()
  const navigate = useNavigate()

  const [supplierName, setSupplierName] = useState('')
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10))
  const [productName, setProductName] = useState('')
  const [qty, setQty] = useState('1')
  const [unit, setUnit] = useState('MT')
  const [unitPriceRupees, setUnitPriceRupees] = useState('')
  const [taxRupees, setTaxRupees] = useState('0')
  const [referenceDoc, setReferenceDoc] = useState<string | undefined>(undefined)

  const totalPaise = Math.round(((Number(qty) || 0) * (Number(unitPriceRupees) || 0) + (Number(taxRupees) || 0)) * 100)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!supplierName.trim() || !productName.trim()) return
    addPurchase({
      supplierName: supplierName.trim(),
      purchaseDate,
      productName: productName.trim(),
      qty: Math.max(1, Number(qty) || 1),
      unit,
      purchasePrice: Math.round((Number(unitPriceRupees) || 0) * 100),
      taxAmount: Math.round((Number(taxRupees) || 0) * 100),
      totalAmount: totalPaise,
      referenceDoc,
      status: 'recorded',
    })
    navigate('/seller/purchases')
  }

  return (
    <div>
      <PageHeader
        title="Record Purchase"
        subtitle="Log goods or raw materials purchased from your own supplier."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Purchases', to: '/seller/purchases' },
          { label: 'New' },
        ]}
      />

      <form onSubmit={handleSubmit} className="card" style={{ padding: 'var(--space-6)', maxWidth: 760, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div className="form-grid-2">
          <div>
            <label htmlFor="pur-sup" className="field-label">Supplier name <span className="required">*</span></label>
            <input id="pur-sup" className="field" value={supplierName} onChange={e => setSupplierName(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="pur-date" className="field-label">Purchase date</label>
            <input id="pur-date" type="date" className="field" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} />
          </div>
          <div>
            <label htmlFor="pur-prod" className="field-label">Product / material <span className="required">*</span></label>
            <input id="pur-prod" className="field" value={productName} onChange={e => setProductName(e.target.value)} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label htmlFor="pur-qty" className="field-label">Quantity</label>
              <input id="pur-qty" type="number" min={1} className="field" value={qty} onChange={e => setQty(e.target.value)} />
            </div>
            <div>
              <label htmlFor="pur-unit" className="field-label">Unit</label>
              <input id="pur-unit" className="field" value={unit} onChange={e => setUnit(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="pur-price" className="field-label">Purchase price per unit (₹)</label>
            <input id="pur-price" type="number" min={0} className="field" value={unitPriceRupees} onChange={e => setUnitPriceRupees(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="pur-tax" className="field-label">Tax / charges (₹)</label>
            <input id="pur-tax" type="number" min={0} className="field" value={taxRupees} onChange={e => setTaxRupees(e.target.value)} />
          </div>
        </div>

        <div>
          <label htmlFor="pur-doc" className="field-label">Attach reference bill (optional demo)</label>
          <input id="pur-doc" type="file" accept=".pdf,.jpg,.jpeg,.png" className="field" onChange={e => setReferenceDoc(e.target.files?.[0]?.name)} />
        </div>

        <div style={{ fontSize: 'var(--text-md)', fontWeight: 800, color: 'var(--color-green)' }}>
          Calculated Total: {formatINR(totalPaise)}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="submit" className="btn btn-primary">Save purchase</button>
          <Link to="/seller/purchases" className="btn btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
