// ============================================================
// WorldMart Public Homepage — Phase 1
// Sources: design.md, ui.md, modules.md, WorldMart HTML prototype
// ============================================================
import { useState, useRef, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useLanguage } from '@/app/LanguageProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import LanguageToggle from '@/components/LanguageToggle'
import { CATEGORIES, PRODUCTS, LEADS, formatINR } from '@/fixtures/seed'
import type { Role } from '@/domain/types'
import {
  SearchIcon, CheckCircleIcon, ChevronRightIcon,
  GridIcon, ArrowRightIcon, ShieldLockIcon, SendIcon,
  TargetIcon, SunIcon, MoonIcon, MenuIcon,
  CategoryIcon, ProductArtwork,
} from '@/components/Icons'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import HeroAdBanner from './HeroAdBanner'
import './homepage.css'

// Illustrative supplier directory cards (marked illustrative — not live verified claims)
const FEATURED_SUPPLIERS = [
  { id: 'S-001', initials: 'PT', name: 'PolyTech Polymers India', specialty: 'Chemicals & polymers · Surat', badge: 'Sample verified' },
  { id: 'S-002', initials: 'SC', name: 'SteelCraft Industries', specialty: 'ERW pipes & steel · Mumbai', badge: 'Sample verified' },
  { id: 'S-003', initials: 'ES', name: 'Electro Systems Co.', specialty: 'Security & electronics · Delhi NCR', badge: 'Sample verified' },
  { id: 'S-004', initials: 'PW', name: 'Packwell Cartons Pvt Ltd', specialty: 'Corrugated packaging · Pune', badge: 'Sample verified' },
]

export default function HomePage() {
  useDocumentTitle('B2B Marketplace — Buy & Sell in Bulk')
  const { theme, toggle } = useTheme()
  const { t } = useLanguage()
  const { switchRole } = useDemoAuth()
  const navigate = useNavigate()

  // Search & category filter state
  const [navSearchQuery, setNavSearchQuery] = useState('')
  const [navSearchCat, setNavSearchCat] = useState('all')
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false)

  // Quick RFQ form state
  const [rfqProduct, setRfqProduct] = useState('')
  const [rfqQty, setRfqQty] = useState('')
  const [rfqCity, setRfqCity] = useState('')
  const [rfqName, setRfqName] = useState('')
  const [rfqPhone, setRfqPhone] = useState('')
  const [rfqErrors, setRfqErrors] = useState<{ product?: string; phone?: string }>({})
  const [rfqSubmitted, setRfqSubmitted] = useState(false)

  // Live toast announcement
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)
  const rfqQtyInputRef = useRef<HTMLInputElement | null>(null)
  const productsSectionRef = useRef<HTMLElement | null>(null)
  const rfqSectionRef = useRef<HTMLElement | null>(null)

  function showToast(msg: string) {
    setToastMsg(msg)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 4000)
  }

  function handleNavSearch(e: FormEvent) {
    e.preventDefault()
    const q = navSearchQuery.trim()
    if (!q && navSearchCat === 'all') {
      showToast('Enter a product, supplier or category to search.')
      return
    }
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (navSearchCat !== 'all') params.set('cat', navSearchCat)
    navigate(`/products?${params.toString()}`)
  }

  function handleSelectCategory(catId: string) {
    setActiveCategoryId(prev => (prev === catId ? null : catId))
    setMobileCatsOpen(false)
    productsSectionRef.current?.scrollIntoView({ behavior: 'auto' })
  }

  function handleEnquireProduct(productName: string) {
    setRfqProduct(productName)
    setRfqSubmitted(false)
    setRfqErrors({})
    rfqSectionRef.current?.scrollIntoView({ behavior: 'auto' })
    rfqQtyInputRef.current?.focus()
    showToast(`Requirement pre-filled for ${productName}.`)
  }

  function handleRfqSubmit(e: FormEvent) {
    e.preventDefault()
    const errors: { product?: string; phone?: string } = {}
    if (!rfqProduct.trim()) {
      errors.product = 'Enter the product or service you need.'
    }
    const digits = rfqPhone.replace(/\D/g, '')
    if (digits.length < 10) {
      errors.phone = 'Enter a valid 10-digit mobile number.'
    }
    if (Object.keys(errors).length > 0) {
      setRfqErrors(errors)
      return
    }
    setRfqErrors({})
    setRfqSubmitted(true)
    showToast('Demo requirement captured locally — no live enquiry sent.')
  }

  function handleEnterRole(role: Role, to: string) {
    switchRole(role)
    navigate(to)
  }

  const visibleProducts = activeCategoryId
    ? PRODUCTS.filter(p => p.categoryId === activeCategoryId)
    : PRODUCTS

  const activeCategoryName = activeCategoryId
    ? CATEGORIES.find(c => c.id === activeCategoryId)?.name
    : null

  return (
    <div style={{ background: 'var(--color-page)' }}>
      {/* 1. Utility Bar */}
      <div className="topbar">
        <div className="wrap topbar-inner">
          <span>India&apos;s B2B sourcing destination · Built for businesses (Demo)</span>
          <div className="topbar-links">
            <a href="#buyers">Buyer help</a>
            <a href="#suppliers">Supplier centre</a>
            <a href="#footer">Contact</a>
            <Link to="/admin">Portal Owner</Link>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation & 3. Horizontal Category Nav */}
      <div className="navshell">
        <header className="wrap mainnav">
          <Link className="logo" to="/" aria-label="WorldMart home">
            World<b>Mart</b>
            <small>GLOBAL SOURCING NETWORK</small>
          </Link>

          <form className="navsearch" onSubmit={handleNavSearch} role="search" aria-label="Search marketplace">
            <label htmlFor="nav-cat-select" className="sr-only">Filter by category</label>
            <select
              id="nav-cat-select"
              value={navSearchCat}
              onChange={e => setNavSearchCat(e.target.value)}
            >
              <option value="all">All categories</option>
              {CATEGORIES.slice(0, 6).map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <label htmlFor="nav-search-input" className="sr-only">Search products, suppliers or brands</label>
            <input
              id="nav-search-input"
              type="search"
              value={navSearchQuery}
              onChange={e => setNavSearchQuery(e.target.value)}
              placeholder="Search products, suppliers or brands..."
            />
            <button type="submit" className="search-btn">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <SearchIcon size={15} /> Search
              </span>
            </button>
          </form>

          <div className="navactions">
            <LanguageToggle />
            <Link to="/register" className="btn btn-ghost btn-sm">{t('nav.signIn')}</Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={toggle}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
              <span>{theme === 'dark' ? t('nav.light') : t('nav.dark')}</span>
            </button>
            <Link className="btn btn-primary btn-sm" to="/seller">
              {t('home.sellOn')}
            </Link>
          </div>
        </header>

        <nav className="wrap subnav" aria-label="Marketplace sections">
          <a href="#categories">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <GridIcon size={14} /> {t('home.browseCats')}
            </span>
          </a>
          <a href="#products">{t('home.featuredProducts')}</a>
          <a href="#leads">{t('home.buyLeads')}</a>
          <a href="#suppliers">{t('home.verifiedSuppliers')}</a>
          <a href="#buyers">{t('home.postReq')}</a>
          <a href="#footer">{t('home.helpSupport')}</a>
        </nav>
      </div>

      {/* 4. Three-column Hero + 5. Trust Strip */}
      <section className="heroarea">
        <div className="wrap">
          <div className="hero-grid">
            {/* Mobile accessible category collapse trigger */}
            <button
              type="button"
              className="mobile-cat-toggle"
              aria-expanded={mobileCatsOpen}
              aria-controls="hero-category-panel"
              onClick={() => setMobileCatsOpen(o => !o)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <MenuIcon size={16} /> Explore Categories
              </span>
              <ChevronRightIcon
                size={16}
                style={{ transform: mobileCatsOpen ? 'rotate(90deg)' : 'none', transition: 'transform 120ms' }}
              />
            </button>

            {/* Left Column: Category Panel */}
            <aside
              id="hero-category-panel"
              className={`catpanel${mobileCatsOpen ? ' mobile-open' : ''}`}
              aria-label="Category directory"
            >
              <div className="panel-title">Explore Categories</div>
              <div>
                {CATEGORIES.slice(0, 9).map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`catlist-item${activeCategoryId === cat.id ? ' active' : ''}`}
                    style={{ width: '100%', textAlign: 'left' }}
                    onClick={() => handleSelectCategory(cat.id)}
                  >
                    <span className="cat-icon">
                      <CategoryIcon categoryId={cat.id} size={16} />
                    </span>
                    <span>{cat.name}</span>
                    <span className="cat-chev"><ChevronRightIcon size={14} /></span>
                  </button>
                ))}
                <Link to="/products" className="catlist-item">
                  <span className="cat-icon"><GridIcon size={15} /></span>
                  <span>View all categories</span>
                  <span className="cat-chev"><ChevronRightIcon size={14} /></span>
                </Link>
              </div>
            </aside>

            {/* Center Column: Full-bleed E-Commerce Animated Ad Banner */}
            <section className="hero-center hero-center-banner" aria-label="Featured marketplace advertisements">
              <HeroAdBanner
                activeCategoryId={activeCategoryId}
                onEnquire={handleEnquireProduct}
                onSelectCategory={handleSelectCategory}
              />
            </section>

            {/* Right Column: RFQ Requirement Card */}
            <aside className="rfq-panel" id="buyers" ref={rfqSectionRef} aria-label="Post buying requirement">
              <div>
                <h3>Post your buying requirement</h3>
                <p>Tell suppliers what you need. Get responses directly.</p>
              </div>

              {rfqSubmitted ? (
                <div role="status" style={{ padding: 'var(--space-4)', background: 'var(--color-green-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)' }}>
                  <strong style={{ color: 'var(--color-green)', display: 'block', marginBottom: 4 }}>
                    Demo requirement saved
                  </strong>
                  <p style={{ margin: '0 0 var(--space-3)', color: 'var(--color-body)' }}>
                    <strong>{rfqProduct}</strong>{rfqQty ? ` (${rfqQty})` : ''}{rfqCity ? ` · ${rfqCity}` : ''}.
                    In production, submitting requires consent and backend verification.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">Open full RFQ form</Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => { setRfqSubmitted(false); setRfqProduct(''); setRfqQty(''); }}
                    >
                      Post another demo request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRfqSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div>
                    <label htmlFor="rfq-product" className="sr-only">Product or service required *</label>
                    <input
                      id="rfq-product"
                      className={`field${rfqErrors.product ? ' field-error' : ''}`}
                      value={rfqProduct}
                      onChange={e => { setRfqProduct(e.target.value); setRfqErrors(err => ({ ...err, product: undefined })) }}
                      placeholder="Product or service required *"
                      aria-invalid={Boolean(rfqErrors.product)}
                      aria-describedby={rfqErrors.product ? 'rfq-product-err' : undefined}
                      required
                    />
                    {rfqErrors.product && (
                      <div id="rfq-product-err" className="field-error-msg" role="alert">{rfqErrors.product}</div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="rfq-qty" className="sr-only">Quantity</label>
                    <input
                      id="rfq-qty"
                      ref={rfqQtyInputRef}
                      className="field"
                      value={rfqQty}
                      onChange={e => setRfqQty(e.target.value)}
                      placeholder="Quantity (e.g. 500 pieces)"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-city" className="sr-only">Your city</label>
                    <input
                      id="rfq-city"
                      className="field"
                      value={rfqCity}
                      onChange={e => setRfqCity(e.target.value)}
                      placeholder="Your city"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-name" className="sr-only">Your name</label>
                    <input
                      id="rfq-name"
                      className="field"
                      value={rfqName}
                      onChange={e => setRfqName(e.target.value)}
                      placeholder="Your name"
                    />
                  </div>

                  <div>
                    <label htmlFor="rfq-phone" className="sr-only">Mobile number *</label>
                    <input
                      id="rfq-phone"
                      type="tel"
                      inputMode="tel"
                      className={`field${rfqErrors.phone ? ' field-error' : ''}`}
                      value={rfqPhone}
                      onChange={e => { setRfqPhone(e.target.value); setRfqErrors(err => ({ ...err, phone: undefined })) }}
                      placeholder="Mobile number *"
                      aria-invalid={Boolean(rfqErrors.phone)}
                      aria-describedby={rfqErrors.phone ? 'rfq-phone-err' : undefined}
                      required
                    />
                    {rfqErrors.phone && (
                      <div id="rfq-phone-err" className="field-error-msg" role="alert">{rfqErrors.phone}</div>
                    )}
                  </div>

                  <button type="submit" className="btn btn-primary btn-full">
                    Submit requirement <ArrowRightIcon size={15} />
                  </button>
                </form>
              )}

              <div className="rfq-secure" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                <ShieldLockIcon size={12} /> Demo preview · details are not transmitted.
              </div>
            </aside>
          </div>

          {/* 5. Trust Strip */}
          <div className="truststrip" aria-label="Platform capabilities overview">
            <div className="trust-item">
              <span className="trust-icon"><CheckCircleIcon size={17} /></span>
              <span><b>Business profiles</b>Discover suppliers (illustrative)</span>
            </div>
            <div className="trust-item">
              <span className="trust-icon"><SearchIcon size={17} /></span>
              <span><b>Smarter product discovery</b>Find what your business needs</span>
            </div>
            <div className="trust-item">
              <span className="trust-icon"><SendIcon size={17} /></span>
              <span><b>Direct supplier enquiries</b>Connect without the noise</span>
            </div>
            <div className="trust-item">
              <span className="trust-icon"><TargetIcon size={17} /></span>
              <span><b>Made for business buyers</b>Source with confidence</span>
            </div>
          </div>

          {/* Quick Demo Role Switcher Strip */}
          <div className="demo-portal-bar" aria-label="Demo portal shortcuts">
            <div className="demo-portal-label">
              <span className="badge badge-warning">DEMO MODE</span>
              <span>Explore portals directly with synthetic fixtures:</span>
            </div>
            <div className="demo-portal-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEnterRole('buyer', '/buyer')}>
                Buyer Portal
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEnterRole('seller', '/seller')}>
                Seller Portal
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleEnterRole('both', '/account')}>
                Dual Role
              </button>
              <Link to="/admin" className="btn btn-ghost btn-sm" title="Separate Portal Owner Console">
                Owner Admin →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Explore Products by Category */}
      <section className="section wrap" id="categories">
        <div className="section-head">
          <div>
            <h2>Explore products by category</h2>
            <p>Start with an industry, then discover the products and suppliers within it.</p>
          </div>
          <Link className="view-all" to="/products">View all categories →</Link>
        </div>

        <div className="category-grid">
          {CATEGORIES.slice(0, 6).map(cat => (
            <button
              key={cat.id}
              type="button"
              className="category-card"
              style={{ textAlign: 'left' }}
              onClick={() => handleSelectCategory(cat.id)}
            >
              <div className="cat-visual">
                <CategoryIcon categoryId={cat.id} size={34} />
              </div>
              <b>{cat.name}</b>
              <span>{cat.description}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 7. Product Grid + Buying Leads Sidebar */}
      <section className="section wrap" id="products" ref={productsSectionRef}>
        <div className="section-head">
          <div>
            <h2>
              Featured products
              {activeCategoryName && (
                <span className="badge badge-green" style={{ marginLeft: 10, verticalAlign: 'middle' }}>
                  {activeCategoryName}
                </span>
              )}
            </h2>
            <p>Illustrative sample products from marketplace demo fixtures.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {activeCategoryId && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setActiveCategoryId(null)}
              >
                Clear filter
              </button>
            )}
            <Link className="view-all" to="/products">Explore more products →</Link>
          </div>
        </div>

        <div className="content-grid">
          {visibleProducts.length === 0 ? (
            <div className="card" style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
              <p style={{ color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
                No sample products in <strong>{activeCategoryName}</strong> yet in this demo dataset.
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setActiveCategoryId(null)}>
                Show all featured products
              </button>
            </div>
          ) : (
            <div key={activeCategoryId ?? 'all'} className="products-grid wm-route-enter">
              {visibleProducts.map(product => {
                const seller = FEATURED_SUPPLIERS.find(s => s.id === product.sellerId) ?? FEATURED_SUPPLIERS[0]
                return (
                  <article key={product.id} className="product-card">
                    <Link to={`/products/${product.id}`} className="product-visual" aria-label={`View ${product.name}`}>
                      <span className="product-tag">SAMPLE</span>
                      <ProductArtwork categoryId={product.categoryId} />
                    </Link>

                    <Link to={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
                      <h3 className="product-name" title={product.name}>{product.name}</h3>
                    </Link>

                    <div className="product-price">
                      {product.priceType === 'fixed' && product.price
                        ? <>
                            {formatINR(product.price)}{' '}
                            <span className="product-unit">/ {product.unit}</span>
                          </>
                        : <span style={{ color: 'var(--color-green)', fontSize: 'var(--text-sm)' }}>Request Quotation</span>
                      }
                    </div>

                    <div className="product-seller">
                      <span>{seller.name}</span>
                      <span className="seller-verified">· MOQ {product.moq} {product.unit}</span>
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleEnquireProduct(product.name)}
                    >
                      Get Best Price
                    </button>
                  </article>
                )
              })}
            </div>
          )}

          {/* Buying Leads Sidebar (Pre-claim summary only: NO contact info) */}
          <aside className="leads-sidebar" id="leads" aria-label="Latest buying requirements">
            <h3>Latest buying requirements</h3>
            <p>Sample buyer requests. Sign in as seller to claim leads.</p>

            {LEADS.map(lead => (
              <div key={lead.id} className="lead-item">
                <b>{lead.productName}</b>
                <small>Buyer in {lead.deliveryLocation}</small>
                <div className="lead-foot">
                  <span>Qty: {lead.quantity} {lead.unit}</span>
                  <Link
                    to={`/seller/leads/${lead.id}`}
                    onClick={() => switchRole('seller')}
                  >
                    View lead →
                  </Link>
                </div>
              </div>
            ))}

            <Link
              className="view-all"
              to="/seller/leads"
              style={{ display: 'inline-block', marginTop: 'var(--space-3)' }}
              onClick={() => switchRole('seller')}
            >
              Explore buying leads →
            </Link>
          </aside>
        </div>
      </section>

      {/* 8. Featured Suppliers */}
      <section className="section wrap" id="suppliers">
        <div className="section-head">
          <div>
            <h2>Discover featured suppliers</h2>
            <p>Explore sample business profiles by capability, location and product expertise.</p>
          </div>
          <Link className="view-all" to="/products">Find more suppliers →</Link>
        </div>

        <div className="supplier-grid">
          {FEATURED_SUPPLIERS.map(sup => (
            <div key={sup.id} className="supplier-card">
              <div className="supplier-logo" aria-hidden="true">{sup.initials}</div>
              <div>
                <h3>{sup.name}</h3>
                <p>{sup.specialty}</p>
                <div className="supplier-verified">{sup.badge}</div>
                <Link
                  to={`/suppliers/${sup.id}`}
                  style={{ display: 'inline-block', color: 'var(--color-green)', fontWeight: 700, fontSize: 'var(--text-xs)', marginTop: 6 }}
                >
                  View company profile →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Seller CTA Promo Banner */}
      <section className="wrap" style={{ paddingBottom: 'var(--space-6)' }}>
        <div className="promo-banner">
          <div>
            <h2>Grow your business with WorldMart</h2>
            <p>Showcase your products, connect with buyers and build new business relationships.</p>
          </div>
          <Link className="btn btn-primary" to="/register">
            Start selling on WorldMart <ArrowRightIcon size={15} />
          </Link>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="footer" id="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <div className="logo">
                World<b>Mart</b>
                <small>GLOBAL SOURCING NETWORK</small>
              </div>
              <p className="footer-desc">
                A business-first marketplace to discover products, connect with suppliers and make sourcing simpler.
              </p>
            </div>
            <div>
              <h4>Buyers</h4>
              <a href="#categories">Browse categories</a>
              <Link to="/products">Featured products</Link>
              <a href="#buyers">Post a requirement</a>
              <Link to="/buyer">Buyer portal</Link>
            </div>
            <div>
              <h4>Suppliers</h4>
              <Link to="/products">Supplier directory</Link>
              <Link to="/seller">Sell on WorldMart</Link>
              <Link to="/account/business">Business profile</Link>
              <Link to="/seller/leads">Buying leads</Link>
            </div>
            <div>
              <h4>WorldMart</h4>
              <Link to="/account">My Account</Link>
              <Link to="/notifications">Notifications</Link>
              <Link to="/register">Register / Sign in</Link>
              <Link to="/terms">Terms &amp; Conditions</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/admin">Portal Owner Admin</Link>
            </div>
          </div>
          <div className="copyright">
            <span>© 2026 WorldMart. Frontend prototype demo.</span>
            <span>Product listings, supplier profiles, verification badges and buying leads shown are illustrative synthetic fixtures.</span>
          </div>
        </div>
      </footer>

      {/* Accessible Toast Live Region */}
      {toastMsg && (
        <div className="wm-toast" role="status" aria-live="polite">
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            aria-label="Dismiss notification"
            style={{ color: 'inherit', fontWeight: 700, padding: '2px 6px' }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
