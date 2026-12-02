// ============================================================
// Product Search & Discovery — /products (Phase 4.2, PDF p.21)
// Syncs query/category filters with URL search params
// ============================================================
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import PublicNav from '@/components/PublicNav'
import PublicFooter from '@/components/PublicFooter'
import { ProductArtwork } from '@/components/Icons'
import { EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const SELLER_NAMES: Record<string, string> = {
  'S-001': 'PolyTech Polymers India',
  'U-003': 'Packwell Cartons Pvt Ltd',
}

export default function ProductsPage() {
  useDocumentTitle('Products')
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { currentUser } = useDemoAuth()
  const { products, categories, addToCart } = useMockStore()

  const qParam = searchParams.get('q') ?? ''
  const catParam = searchParams.get('cat') ?? 'all'
  const [locFilter, setLocFilter] = useState('')
  const [priceMode, setPriceMode] = useState<'all' | 'fixed' | 'rfq'>('all')
  const [addedMsg, setAddedMsg] = useState<string | null>(null)

  const published = products.filter(p => p.status === 'published' || p.status === 'out_of_stock')

  const filtered = published.filter(p => {
    if (catParam !== 'all' && p.categoryId !== catParam) return false
    if (priceMode !== 'all' && p.priceType !== priceMode) return false
    if (qParam.trim()) {
      const q = qParam.trim().toLowerCase()
      if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false
      }
    }
    if (locFilter.trim() && !p.dispatchLocation.toLowerCase().includes(locFilter.trim().toLowerCase())) {
      return false
    }
    return true
  })

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setSearchParams(next)
  }

  function handleClear() {
    setSearchParams({})
    setLocFilter('')
    setPriceMode('all')
  }

  function handleQuickCart(p: (typeof products)[number]) {
    if (!currentUser) {
      const msg = encodeURIComponent(`Sign in or register as a Buyer to add "${p.name}" to your cart or place an order.`)
      navigate(`/register?redirect=${encodeURIComponent('/products')}&notice=${msg}`)
      return
    }
    addToCart({
      productId: p.id,
      sellerId: p.sellerId,
      sellerName: SELLER_NAMES[p.sellerId] ?? p.sellerId,
      productName: p.name,
      qty: p.moq,
      unit: p.unit,
      priceType: p.priceType,
      unitPrice: p.price,
      stockQty: p.stockQty,
    })
    setAddedMsg(`Added ${p.moq} ${p.unit} of "${p.name}" to your cart.`)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-page)' }}>
      <PublicNav />

      <div className="wrap" style={{ paddingBlock: 'var(--space-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 'var(--space-4)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-2xl)', margin: 0 }}>Product Discovery</h1>
            <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', margin: '4px 0 0' }}>
              Showing {filtered.length} of {published.length} illustrative marketplace products.
            </p>
          </div>
          <Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">Can&apos;t find it? Post RFQ</Link>
        </div>

        {addedMsg && (
          <div className="auth-success-box" role="status" aria-live="polite">
            {addedMsg} <Link to="/buyer/cart" style={{ fontWeight: 700, color: 'var(--color-green)' }}>View Cart →</Link>
          </div>
        )}

        {/* Filter Bar */}
        <div className="filter-bar">
          <div style={{ flex: 1, minWidth: 200 }}>
            <label htmlFor="prod-q" className="sr-only">Search products</label>
            <input
              id="prod-q"
              type="search"
              className="field"
              style={{ width: '100%' }}
              value={qParam}
              onChange={e => updateParam('q', e.target.value)}
              placeholder="Search product name, SKU or keyword…"
            />
          </div>
          <div>
            <label htmlFor="prod-cat" className="sr-only">Category</label>
            <select id="prod-cat" className="field" value={catParam} onChange={e => updateParam('cat', e.target.value)}>
              <option value="all">All categories</option>
              {categories.filter(c => c.status === 'active').map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prod-loc" className="sr-only">Location</label>
            <input
              id="prod-loc"
              className="field"
              value={locFilter}
              onChange={e => setLocFilter(e.target.value)}
              placeholder="Location (e.g. Surat)…"
            />
          </div>
          <div>
            <label htmlFor="prod-mode" className="sr-only">Pricing mode</label>
            <select id="prod-mode" className="field" value={priceMode} onChange={e => setPriceMode(e.target.value as 'all' | 'fixed' | 'rfq')}>
              <option value="all">All pricing</option>
              <option value="fixed">Fixed Price</option>
              <option value="rfq">Request Quotation</option>
            </select>
          </div>
          {(qParam || catParam !== 'all' || locFilter || priceMode !== 'all') && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleClear}>Clear all</button>
          )}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching products"
            message="Try broadening your search terms, clearing filters, or posting a custom buying requirement."
            action={
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleClear}>Reset filters</button>
                <Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">Post RFQ</Link>
              </div>
            }
          />
        ) : (
          <div className="wm-list-enter" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 'var(--space-4)' }}>
            {filtered.map(prod => {
              const sellerName = SELLER_NAMES[prod.sellerId] ?? prod.sellerId
              return (
                <article key={prod.id} className="card card-hover wm-card-link" style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <Link to={`/products/${prod.id}`} style={{ height: 140, borderRadius: 'var(--radius-md)', background: 'var(--color-surface-soft)', display: 'grid', placeItems: 'center' }}>
                    <ProductArtwork categoryId={prod.categoryId} />
                  </Link>
                  <Link to={`/products/${prod.id}`} style={{ fontWeight: 700, color: 'var(--color-heading)', textDecoration: 'none' }}>
                    {prod.name}
                  </Link>
                  <div style={{ fontSize: 'var(--text-base)', fontWeight: 900 }}>
                    {prod.priceType === 'fixed' && prod.price
                      ? <>{formatINR(prod.price)} <span style={{ fontSize: 'var(--text-xs)', fontWeight: 400, color: 'var(--color-muted)' }}>/ {prod.unit}</span></>
                      : <span className="badge badge-brass">Request Quotation</span>}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                    <Link to={`/suppliers/${prod.sellerId}`} style={{ color: 'var(--color-green)', fontWeight: 600 }}>{sellerName}</Link>
                    {' · '}{prod.dispatchLocation}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                    MOQ: {prod.moq} {prod.unit} · {prod.stockQty > 0 ? `${prod.stockQty} in stock` : 'Out of stock'}
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 'auto', paddingTop: 8 }}>
                    <Link to={`/products/${prod.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>Details</Link>
                    <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleQuickCart(prod)}>
                      Add to cart
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
      <PublicFooter />
    </div>
  )
}
