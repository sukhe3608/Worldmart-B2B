import { useState, useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useLanguage } from '@/app/LanguageProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { MenuIcon, SunIcon, MoonIcon, SearchIcon, CartIcon, HomeIcon, ChatBubbleIcon, PackageIcon, SlidersIcon, UserIcon } from '@/components/Icons'
import LanguageToggle from '@/components/LanguageToggle'
import MobileBottomNav from '@/components/MobileBottomNav'
import { PortalFooter } from '@/components/PublicFooter'
import './layouts.css'

const NAV_ITEMS = [
  { to: '/buyer', key: 'buyer.shop' as const, end: true },
  { to: '/products', key: 'buyer.categories' as const },
  { to: '/buyer/rfqs', key: 'buyer.rfqs' as const },
  { to: '/buyer/quotations', key: 'buyer.quotations' as const },
  { to: '/buyer/purchase-orders', key: 'buyer.po' as const },
  { to: '/buyer/orders', key: 'buyer.orders' as const },
  { to: '/buyer/payments', key: 'buyer.payments' as const },
  { to: '/buyer/chat', key: 'buyer.messages' as const },
]

export default function BuyerLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { theme, toggle } = useTheme()
  const { t } = useLanguage()
  const { currentUser, currentRole, signOut } = useDemoAuth()
  const { resetDemoFixtures, cart } = useMockStore()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const menuBtnRef = useRef<HTMLButtonElement | null>(null)

  const canAccessBuyer = currentRole === 'buyer' || currentRole === 'both'

  useEffect(() => {
    setMobileNavOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileNavOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileNavOpen])

  function handleSearch(e: FormEvent) {
    e.preventDefault()
    const q = searchQ.trim()
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
  }

  return (
    <div className="buyer-shell">
      <a href="#portal-content" className="skip-link">Skip to content</a>

      <div className="demo-banner">
        DEMO BUYER PORTAL — Synthetic fixtures only.{' '}
        <button
          type="button"
          onClick={resetDemoFixtures}
          style={{ textDecoration: 'underline', fontWeight: 700, color: 'inherit', marginLeft: 8 }}
        >
          Reset demo data
        </button>
      </div>

      {/* E-Commerce Top Header */}
      <header className="buyer-header">
        <div className="buyer-header-inner">
          <div className="buyer-brand-group">
            <button
              ref={menuBtnRef}
              type="button"
              className="btn btn-secondary btn-sm buyer-mobile-menu-btn"
              aria-label="Toggle buyer navigation"
              aria-expanded={mobileNavOpen}
              aria-controls="buyer-topnav"
              onClick={() => setMobileNavOpen(o => !o)}
            >
              <MenuIcon size={16} />
            </button>
            <Link to="/buyer" className="buyer-logo">
              World<b>Mart</b>
              <span className="buyer-logo-tag">BUYER</span>
            </Link>
          </div>

          <form className="buyer-search" onSubmit={handleSearch} role="search" aria-label="Search marketplace products">
            <label htmlFor="buyer-top-search" className="sr-only">Search products, SKUs or categories</label>
            <input
              id="buyer-top-search"
              type="search"
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              placeholder="Search industrial products, SKUs, suppliers…"
            />
            <button type="submit" className="btn btn-primary btn-sm" aria-label="Search products">
              <SearchIcon size={14} />
              <span className="buyer-search-label">Search</span>
            </button>
          </form>

          <div className="buyer-header-actions">
            <LanguageToggle />
            <Link to="/buyer/cart" className="btn btn-secondary btn-sm buyer-cart-btn" aria-label={`Shopping cart (${cart.length} items)`}>
              <CartIcon size={15} />
              <span className="buyer-action-label">{t('nav.cart')}</span>
              <span className="buyer-cart-count">{cart.length}</span>
            </Link>

            <Link to="/account" className="btn btn-ghost btn-sm buyer-account-link">
              {t('nav.account')}
            </Link>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={toggle}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={14} /> : <MoonIcon size={14} />}
              <span className="buyer-action-label">{theme === 'dark' ? t('nav.light') : t('nav.dark')}</span>
            </button>

            <Link to="/" className="btn btn-ghost btn-sm" onClick={signOut}>
              {t('nav.exit')}
            </Link>
          </div>
        </div>

        {/* Horizontal E-Commerce Navigation Bar */}
        <nav
          id="buyer-topnav"
          className={`buyer-subnav${mobileNavOpen ? ' open' : ''}`}
          aria-label="Buyer navigation"
        >
          <div className="buyer-subnav-inner">
            <div className="buyer-subnav-links">
              {NAV_ITEMS.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `buyer-nav-link${isActive ? ' active' : ''}`}
                  onClick={() => setMobileNavOpen(false)}
                >
                  {t(item.key)}
                </NavLink>
              ))}
            </div>
            <div className="buyer-subnav-user">
              <span>{currentUser ? `${currentUser.name} (${currentUser.id})` : 'Guest'}</span>
              {currentRole === 'both' && (
                <Link to="/seller" className="buyer-switch-role">Switch to Seller</Link>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main id="portal-content" className="buyer-content">
        <div className="buyer-content-inner">
          {!currentUser ? (
            <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 520, margin: 'var(--space-8) auto', textAlign: 'center' }}>
              <span className="badge badge-warning" style={{ marginBottom: 10 }}>Sign In Required</span>
              <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 8 }}>Sign in to access the Buyer Portal</h1>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
                You can browse products freely as a guest, or sign in / register with a Buyer account to manage your cart, RFQs, and orders.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to={`/register?redirect=${encodeURIComponent(pathname)}`} className="btn btn-primary btn-sm">
                  Sign In / Register
                </Link>
                <Link to="/products" className="btn btn-secondary btn-sm">Browse Products</Link>
              </div>
            </div>
          ) : !canAccessBuyer ? (
            <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 520, margin: 'var(--space-8) auto', textAlign: 'center' }}>
              <span className="badge badge-error" style={{ marginBottom: 10 }}>Buyer Role Required</span>
              <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 8 }}>Buyer Portal unavailable for {currentRole} accounts</h1>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
                Your account is registered as <strong>{currentRole}</strong> only. Only Buyer or Dual-Mode (Both) accounts can access the Buyer Portal.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to={currentRole === 'admin' ? '/admin' : '/seller'} className="btn btn-primary btn-sm">
                  Go to {currentRole === 'admin' ? 'Admin' : 'Seller'} Portal
                </Link>
                <Link to="/account" className="btn btn-secondary btn-sm">My Account</Link>
              </div>
            </div>
          ) : (
            <div key={pathname} className="wm-route-enter">
              {children}
            </div>
          )}
        </div>
      </main>

      <PortalFooter />

      {canAccessBuyer && (
        <MobileBottomNav
          items={[
            { to: '/buyer', label: t('buyer.shop'), icon: <HomeIcon size={20} />, end: true },
            { to: '/buyer/rfqs', label: 'RFQs', icon: <SlidersIcon size={20} /> },
            { to: '/buyer/chat', label: t('buyer.messages'), icon: <ChatBubbleIcon size={20} /> },
            { to: '/buyer/orders', label: t('buyer.orders'), icon: <PackageIcon size={20} /> },
            { to: '/account', label: t('nav.account'), icon: <UserIcon size={20} /> },
          ]}
        />
      )}
    </div>
  )
}
