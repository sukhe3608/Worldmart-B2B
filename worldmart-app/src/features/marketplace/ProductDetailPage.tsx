// ============================================================
// Product Details — /products/:id (Phase 4.3, PDF p.21)
// ============================================================
import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import PublicNav from '@/components/PublicNav'
import PublicFooter from '@/components/PublicFooter'
import { ProductArtwork } from '@/components/Icons'
import { EmptyState, StatusBadge } from '@/components/PortalUI'

const SELLER_NAMES: Record<string, string> = {
  'S-001': 'PolyTech Polymers India',
  'U-003': 'Packwell Cartons Pvt Ltd',
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentUser } = useDemoAuth()
  const { products, categories, addToCart } = useMockStore()

  const product = products.find(p => p.id === id)
  const [qty, setQty] = useState(product?.moq ?? 1)
  const [added, setAdded] = useState(false)
  const [activeTab, setActiveTab] = useState<'specs' | 'pricing' | 'shipping'>('specs')

  if (!product) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-page)' }}>
        <PublicNav />
        <div className="wrap" style={{ paddingBlock: 'var(--space-8)' }}>
          <EmptyState
            title="Product not found"
            message={`No product found with ID ${id}.`}
            action={<Link to="/products" className="btn btn-primary btn-sm">Browse products</Link>}
          />
        </div>
      </div>
    )
  }

  const catName = categories.find(c => c.id === product.categoryId)?.name ?? product.categoryId
  const sellerName = SELLER_NAMES[product.sellerId] ?? product.sellerId

  function handleAddToCart() {
    if (!product) return
    if (!currentUser) {
      const msg = encodeURIComponent(`Sign in or register as a Buyer to add "${product.name}" to your cart or place an order.`)
      navigate(`/register?redirect=${encodeURIComponent(`/products/${product.id}`)}&notice=${msg}`)
      return
    }
    addToCart({
      productId: product.id,
      sellerId: product.sellerId,
      sellerName,
      productName: product.name,
      qty: Math.max(product.moq, qty),
      unit: product.unit,
      priceType: product.priceType,
      unitPrice: product.price,
      stockQty: product.stockQty,
    })
    setAdded(true)
  }

  function handleRequestQuote() {
    if (!product) return
    const target = `/buyer/rfqs/new?product=${encodeURIComponent(product.name)}&cat=${product.categoryId}`
    if (!currentUser) {
      const msg = encodeURIComponent(`Sign in or register as a Buyer to request a quotation for "${product.name}".`)
      navigate(`/register?redirect=${encodeURIComponent(target)}&notice=${msg}`)
      return
    }
    navigate(target)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-page)' }}>
      <PublicNav />

      <div className="wrap" style={{ paddingBlock: 'var(--space-6)' }}>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> / <Link to="/products">Products</Link> / <span>{product.name}</span>
        </nav>

        {added && (
          <div className="auth-success-box" role="status">
            Added {Math.max(product.moq, qty)} {product.unit} to cart.{' '}
            <Link to="/buyer/cart" style={{ fontWeight: 700, color: 'var(--color-green)' }}>Go to Cart →</Link>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(270px, 100%), 1fr))', gap: 'var(--space-6)', marginTop: 'var(--space-4)' }}>
          {/* Visual */}
          <div className="card" style={{ padding: 'var(--space-6)', display: 'grid', placeItems: 'center', minHeight: 300, background: 'var(--color-surface-soft)' }}>
            <ProductArtwork categoryId={product.categoryId} />
          </div>

          {/* Info & Actions */}
          <div className="card" style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <span className="badge badge-green" style={{ marginBottom: 8 }}>{catName}</span>
              <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0 0 6px' }}>{product.name}</h1>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                SKU: <code>{product.sku}</code> {product.brand && `· Brand: ${product.brand}`}
              </div>
            </div>

            <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 900, color: 'var(--color-heading)' }}>
              {product.priceType === 'fixed' && product.price
                ? <>{formatINR(product.price)} <span style={{ fontSize: 'var(--text-sm)', fontWeight: 400, color: 'var(--color-muted)' }}>/ {product.unit}</span></>
                : <StatusBadge status="Quote Required (RFQ)" tone="brass" />}
            </div>

            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-body)', margin: 0 }}>{product.description}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: 'var(--space-3)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)' }}>
              <div><strong>MOQ:</strong> {product.moq} {product.unit}</div>
              <div><strong>Stock:</strong> {product.stockQty} {product.unit}</div>
              <div><strong>Dispatch From:</strong> {product.dispatchLocation}</div>
              <div><strong>Est. Dispatch:</strong> {product.dispatchDays} days</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <div>
                <label htmlFor="pd-qty" className="field-label">Quantity ({product.unit})</label>
                <input
                  id="pd-qty"
                  type="number"
                  min={product.moq}
                  className="field"
                  style={{ width: 110 }}
                  value={qty}
                  onChange={e => setQty(Math.max(product.moq, Number(e.target.value) || product.moq))}
                />
              </div>
              <button type="button" className="btn btn-primary" onClick={handleAddToCart}>
                Add to Cart
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleRequestQuote}
              >
                Request Quotation
              </button>
            </div>

            <hr className="divider" />

            {/* Seller Business Card */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{sellerName}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)' }}>
                  Sample verified profile (illustrative) · {product.dispatchLocation}
                </div>
              </div>
              <Link to={`/suppliers/${product.sellerId}`} className="btn btn-ghost btn-sm">
                View supplier profile →
              </Link>
            </div>
          </div>
        </div>

        {/* Product Detail Tabs: Specifications / MOQ & Pricing / Shipping */}
        <section className="card" style={{ padding: 'var(--space-5)', marginTop: 'var(--space-5)' }} aria-label="Product specifications and trade terms">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-3)', marginBottom: 'var(--space-4)' }} role="tablist">
            {([
              { key: 'specs', label: 'Specifications' },
              { key: 'pricing', label: 'MOQ & Bulk Pricing' },
              { key: 'shipping', label: 'Shipping & Dispatch' },
            ] as const).map(t => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={activeTab === t.key}
                className={`btn btn-sm ${activeTab === t.key ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'specs' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
              <div><strong>Category:</strong> {catName}</div>
              <div><strong>SKU:</strong> <code>{product.sku}</code></div>
              <div><strong>Brand:</strong> {product.brand ?? 'Standard Industrial'}</div>
              <div><strong>Unit of Measure:</strong> {product.unit}</div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-body)' }}>
              <p style={{ margin: '0 0 8px' }}>
                <strong>Minimum Order Quantity (MOQ):</strong> {product.moq} {product.unit}
              </p>
              <p style={{ margin: 0, color: 'var(--color-muted)' }}>
                {product.priceType === 'fixed' && product.price
                  ? `Listed unit rate is ${formatINR(product.price)} / ${product.unit}. For larger bulk volumes, use Request Quotation to negotiate custom rates.`
                  : 'This item uses custom RFQ pricing. Request a quotation with your required volume and delivery city.'}
              </p>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-body)' }}>
              <p style={{ margin: '0 0 8px' }}>
                <strong>Dispatch Hub:</strong> {product.dispatchLocation} · <strong>Estimated Dispatch:</strong> {product.dispatchDays} business days
              </p>
              <p style={{ margin: 0, color: 'var(--color-muted)' }}>
                Available ready stock: {product.stockQty.toLocaleString('en-IN')} {product.unit}. Pan-India B2B freight and courier partner coordination supported.
              </p>
            </div>
          )}
        </section>
      </div>
      <PublicFooter />
    </div>
  )
}
