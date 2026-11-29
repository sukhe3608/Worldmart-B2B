// ============================================================
// Product Details / Edit — /seller/inventory/:id (Phase 3.7, PDF pp.6–7)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, ConfirmDialog, EmptyState } from '@/components/PortalUI'

export default function InventoryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { products, categories, updateProduct, adjustStock, archiveProduct } = useMockStore()

  const product = products.find(p => p.id === id)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [priceRupees, setPriceRupees] = useState(product?.price ? String(product.price / 100) : '')
  const [stockQty, setStockQty] = useState(String(product?.stockQty ?? 0))
  const [confirmArchive, setConfirmArchive] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  if (!product) {
    return (
      <EmptyState
        title="Product not found"
        message={`No product found with ID ${id}.`}
        action={<Link to="/seller/inventory" className="btn btn-primary btn-sm">Back to Inventory</Link>}
      />
    )
  }

  const catName = categories.find(c => c.id === product.categoryId)?.name ?? product.categoryId

  function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!product) return
    const nextStock = Math.max(0, Number(stockQty) || 0)
    if (nextStock !== product.stockQty) {
      adjustStock(product.id, nextStock, 'adjustment', 'DIRECT-EDIT')
    }
    updateProduct(product.id, {
      name: name.trim() || product.name,
      description: description.trim() || product.description,
      price: product.priceType === 'fixed' && priceRupees ? Math.round(Number(priceRupees) * 100) : product.price,
    })
    setEditing(false)
    setSavedMsg('Product details updated in demo store.')
  }

  function togglePublish() {
    if (!product) return
    const next = product.status === 'published' ? 'draft' : 'published'
    updateProduct(product.id, { status: next })
    setSavedMsg(`Product status changed to ${next}.`)
  }

  return (
    <div>
      <PageHeader
        title={product.name}
        subtitle={`SKU ${product.sku} · ${catName}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Inventory', to: '/seller/inventory' },
          { label: product.id },
        ]}
        actions={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={togglePublish}>
              {product.status === 'published' ? 'Unpublish' : 'Publish'}
            </button>
            {product.status !== 'inactive' && (
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmArchive(true)}>
                Archive product
              </button>
            )}
          </>
        }
      />

      {savedMsg && <div className="auth-success-box" role="status">{savedMsg}</div>}

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 820 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <StatusBadge
              status={product.status.replace(/_/g, ' ')}
              tone={product.status === 'published' ? 'green' : product.status === 'out_of_stock' ? 'error' : 'warning'}
            />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
              Created {new Date(product.createdAt).toLocaleDateString('en-IN')}
            </span>
          </div>
          {!editing && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>
              Edit details
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <label htmlFor="ed-name" className="field-label">Product name</label>
              <input id="ed-name" className="field" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="ed-desc" className="field-label">Description</label>
              <textarea id="ed-desc" rows={3} className="field" value={description} onChange={e => setDescription(e.target.value)} />
            </div>
            <div className="form-grid-2">
              {product.priceType === 'fixed' && (
                <div>
                  <label htmlFor="ed-price" className="field-label">Unit price (INR ₹)</label>
                  <input id="ed-price" type="number" className="field" value={priceRupees} onChange={e => setPriceRupees(e.target.value)} />
                </div>
              )}
              <div>
                <label htmlFor="ed-stock" className="field-label">Stock quantity ({product.unit})</label>
                <input id="ed-stock" type="number" min={0} className="field" value={stockQty} onChange={e => setStockQty(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary btn-sm">Save changes</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
            <div><strong>Pricing:</strong> {product.priceType === 'fixed' && product.price ? `${formatINR(product.price)} / ${product.unit}` : 'Request Quotation'}</div>
            <div><strong>MOQ:</strong> {product.moq} {product.unit}</div>
            <div><strong>Available Stock:</strong> {product.stockQty} {product.unit}</div>
            <div><strong>Dispatch:</strong> {product.dispatchLocation} ({product.dispatchDays} days)</div>
            <div style={{ gridColumn: '1 / -1' }}>
              <strong>Description:</strong>
              <p style={{ color: 'var(--color-muted)', marginTop: 4 }}>{product.description}</p>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmArchive}
        title="Archive this product?"
        message="This moves the product to Inactive status in the demo store."
        confirmLabel="Archive"
        danger
        onCancel={() => setConfirmArchive(false)}
        onConfirm={() => {
          archiveProduct(product.id)
          setConfirmArchive(false)
          navigate('/seller/inventory')
        }}
      />
    </div>
  )
}
