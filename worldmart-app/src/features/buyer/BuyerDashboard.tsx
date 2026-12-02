// ============================================================
// Buyer Storefront & Portal Home — /buyer (E-Commerce Layout)
// Shows all marketplace products first with category pills & cart
// actions, followed by buyer RFQs, quotations, and active orders.
// ============================================================
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useLanguage } from '@/app/LanguageProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { CategoryIcon, ProductArtwork } from '@/components/Icons'
import HeroAdBanner from '@/features/marketplace/HeroAdBanner'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const SELLER_NAMES: Record<string, string> = {
  'S-001': 'PolyTech Polymers India',
  'U-003': 'Packwell Cartons Pvt Ltd',
}

export default function BuyerDashboard() {
  useDocumentTitle('Buyer Storefront')
  const navigate = useNavigate()
  const { t } = useLanguage()
  const { currentUser, notifications } = useDemoAuth()
  const { products, categories, rfqs, quotations, cart, orders, addToCart } = useMockStore()

  const [catFilter, setCatFilter] = useState('all')
  const [priceMode, setPriceMode] = useState<'all' | 'fixed' | 'rfq'>('all')
  const [searchQ, setSearchQ] = useState('')
  const [addedMsg, setAddedMsg] = useState<string | null>(null)

  const firstName = currentUser?.name.split(' ')[0] ?? 'Ravi'
  const unreadNotifs = notifications.filter(n => n.userId === 'B-001' && !n.read).length
  const activeOrders = orders.filter(
    o => o.orderStatus !== 'delivered' && o.orderStatus !== 'cancelled' && o.orderStatus !== 'rejected',
  )

  const published = products.filter(p => p.status === 'published')
  const filtered = published.filter(p => {
    if (catFilter !== 'all' && p.categoryId !== catFilter) return false
    if (priceMode !== 'all' && p.priceType !== priceMode) return false
    if (searchQ.trim()) {
      const q = searchQ.trim().toLowerCase()
      const matches =
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.dispatchLocation.toLowerCase().includes(q)
      if (!matches) return false
    }
    return true
  })

  function handleQuickCart(p: (typeof products)[number]) {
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
    <div>
      <PageHeader
        title={`Shop B2B Products, ${firstName}`}
        subtitle={t('bd.subtitle')}
        actions={
          <>
            <Link to="/buyer/rfqs/new" className="btn btn-secondary btn-sm">{t('bd.postRfq')}</Link>
            <Link to="/buyer/cart" className="btn btn-primary btn-sm">{t('bd.viewCart')} ({cart.length})</Link>
          </>
        }
      />

      {addedMsg && (
        <div className="auth-success-box" role="status" aria-live="polite" style={{ marginBottom: 'var(--space-4)' }}>
          {addedMsg}{' '}
          <Link to="/buyer/cart" style={{ fontWeight: 700, color: 'var(--color-green)' }}>
            Go to Cart →
          </Link>
        </div>
      )}

      {/* Animated E-Commerce Advertisement Banner */}
      <section className="ecom-banner-shell" style={{ marginBottom: 'var(--space-5)' }} aria-label="Featured B2B advertisements">
        <HeroAdBanner
          activeCategoryId={catFilter === 'all' ? null : catFilter}
          onEnquire={productName => navigate(`/buyer/rfqs/new?product=${encodeURIComponent(productName)}`)}
          onSelectCategory={catId => setCatFilter(prev => (prev === catId ? 'all' : catId))}
        />
      </section>

      {/* E-Commerce Category Filter Pills + Inline Filter */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          overflowX: 'auto',
          paddingBottom: 'var(--space-3)',
          marginBottom: 'var(--space-3)',
        }}
        role="tablist"
        aria-label="Filter products by category"
      >
        <button
          type="button"
          role="tab"
          aria-selected={catFilter === 'all'}
          className={`btn btn-sm ${catFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setCatFilter('all')}
        >
          All Products ({published.length})
        </button>
        {categories.filter(c => c.status === 'active').map(c => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={catFilter === c.id}
            className={`btn btn-sm ${catFilter === c.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setCatFilter(c.id)}
          >
            <CategoryIcon categoryId={c.id} size={14} />
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      {/* Search & Pricing Filter Bar */}
      <div className="filter-bar">
        <div style={{ flex: 1, minWidth: 200 }}>
          <label htmlFor="bd-search" className="sr-only">Filter displayed products</label>
          <input
            id="bd-search"
            className="field"
            style={{ width: '100%' }}
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder="Filter products by name, SKU, or dispatch city…"
          />
        </div>
        <div>
          <label htmlFor="bd-price-mode" className="sr-only">Pricing mode</label>
          <select
            id="bd-price-mode"
            className="field"
            value={priceMode}
            onChange={e => setPriceMode(e.target.value as 'all' | 'fixed' | 'rfq')}
          >
            <option value="all">All pricing</option>
            <option value="fixed">Fixed Price</option>
            <option value="rfq">Request Quotation</option>
          </select>
        </div>
        {(catFilter !== 'all' || priceMode !== 'all' || searchQ.trim()) && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setCatFilter('all')
              setPriceMode('all')
              setSearchQ('')
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Primary Section: All Products Grid First */}
      <section aria-label="Marketplace products" style={{ marginBottom: 'var(--space-8)' }}>
        {filtered.length === 0 ? (
          <EmptyState
            title="No matching products"
            message="Try another category, clear your filters, or post a custom buying requirement."
            action={
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setCatFilter('all')
                    setPriceMode('all')
                    setSearchQ('')
                  }}
                >
                  Show all products
                </button>
                <Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">Post RFQ</Link>
              </div>
            }
          />
        ) : (
          <div
            className="wm-list-enter"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(255px, 1fr))',
              gap: 'var(--space-4)',
            }}
          >
            {filtered.map(prod => {
              const sellerName = SELLER_NAMES[prod.sellerId] ?? prod.sellerId
              const catName = categories.find(c => c.id === prod.categoryId)?.name ?? prod.categoryId
              return (
                <article
                  key={prod.id}
                  className="card card-hover wm-card-link"
                  style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  <Link
                    to={`/products/${prod.id}`}
                    style={{
                      height: 145,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-surface-soft)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <ProductArtwork categoryId={prod.categoryId} />
                  </Link>

                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontWeight: 600 }}>
                    {catName}
                  </div>

                  <Link
                    to={`/products/${prod.id}`}
                    style={{ fontWeight: 700, color: 'var(--color-heading)', textDecoration: 'none', lineHeight: 1.3 }}
                  >
                    {prod.name}
                  </Link>

                  <div style={{ fontSize: 'var(--text-base)', fontWeight: 900 }}>
                    {prod.priceType === 'fixed' && prod.price ? (
                      <>
                        {formatINR(prod.price)}{' '}
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 400, color: 'var(--color-muted)' }}>
                          / {prod.unit}
                        </span>
                      </>
                    ) : (
                      <span className="badge badge-brass">Request Quotation</span>
                    )}
                  </div>

                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                    <Link to={`/suppliers/${prod.sellerId}`} style={{ color: 'var(--color-green)', fontWeight: 600 }}>
                      {sellerName}
                    </Link>
                    {' · '}
                    {prod.dispatchLocation}
                  </div>

                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                    MOQ: {prod.moq} {prod.unit} · {prod.stockQty > 0 ? `${prod.stockQty} in stock` : 'Out of stock'}
                  </div>

                  <div style={{ display: 'flex', gap: 6, marginTop: 'auto', paddingTop: 8 }}>
                    <Link to={`/products/${prod.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                      Details
                    </Link>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => handleQuickCart(prod)}
                    >
                      {prod.priceType === 'fixed' ? 'Add to Cart' : 'Add for Quote'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Buyer Activity Summary & Recent Quotations / Orders */}
      <section aria-label="Buyer activity overview">
        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-3)' }}>Your Sourcing Activity</h2>
        <div className="kpi-grid wm-list-enter">
          <Link to="/buyer/rfqs" style={{ textDecoration: 'none' }}>
            <div className="kpi-card card-hover">
              <div className="kpi-label">Open RFQs</div>
              <div className="kpi-value">{rfqs.filter(r => r.status !== 'closed').length}</div>
              <div className="kpi-sub">{rfqs.length} total requirements</div>
            </div>
          </Link>

          <Link to="/buyer/quotations" style={{ textDecoration: 'none' }}>
            <div className="kpi-card card-hover">
              <div className="kpi-label">Quotations Received</div>
              <div className="kpi-value" style={{ color: 'var(--color-green)' }}>{quotations.length}</div>
              <div className="kpi-sub">{quotations.filter(q => q.status === 'sent').length} awaiting response</div>
            </div>
          </Link>

          <Link to="/buyer/cart" style={{ textDecoration: 'none' }}>
            <div className="kpi-card card-hover">
              <div className="kpi-label">Cart Items</div>
              <div className="kpi-value" style={{ color: 'var(--color-brass)' }}>{cart.length}</div>
              <div className="kpi-sub">Fixed &amp; quote-required items</div>
            </div>
          </Link>

          <Link to="/buyer/orders" style={{ textDecoration: 'none' }}>
            <div className="kpi-card card-hover">
              <div className="kpi-label">Orders in Progress</div>
              <div className="kpi-value">{activeOrders.length}</div>
              <div className="kpi-sub">{unreadNotifs} unread notifications</div>
            </div>
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 'var(--space-5)' }}>
          <section className="card" style={{ padding: 'var(--space-5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
              <h3 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Recent Quotations</h3>
              <Link to="/buyer/quotations" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>View all →</Link>
            </div>
            {quotations.map(q => {
              const total = q.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
              return (
                <div key={q.id} style={{ paddingBlock: 'var(--space-3)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <EntityChip id={q.id} to={`/buyer/quotations/${q.id}`} />
                      <strong style={{ fontSize: 'var(--text-sm)' }}>{q.lineItems[0]?.productName}</strong>
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2 }}>
                      Valid until {new Date(q.validUntil).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: 'var(--color-green)' }}>{formatINR(total)}</div>
                    <StatusBadge status={q.status} tone={q.status === 'accepted' ? 'green' : 'brass'} />
                  </div>
                </div>
              )
            })}
          </section>

          <section className="card" style={{ padding: 'var(--space-5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
              <h3 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Recent Orders</h3>
              <Link to="/buyer/orders" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>View all →</Link>
            </div>
            {orders.map(o => {
              const total = o.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
              return (
                <div key={o.id} style={{ paddingBlock: 'var(--space-3)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <EntityChip id={o.id} to={`/buyer/orders/${o.id}`} />
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 3 }}>
                      {o.lineItems[0]?.productName} ({o.lineItems[0]?.qty} {o.lineItems[0]?.unit})
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>{formatINR(total)}</div>
                    <StatusBadge status={o.orderStatus} tone="green" />
                  </div>
                </div>
              )
            })}
          </section>
        </div>
      </section>
    </div>
  )
}
