import { useState, useEffect, useRef, type ReactNode } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { MenuIcon, SunIcon, MoonIcon } from '@/components/Icons'
import './layouts.css'

const NAV_ITEMS = [
  { to: '/seller', label: 'Dashboard', end: true },
  { to: '/seller/wallet', label: 'Wallet' },
  { to: '/seller/leads', label: 'Leads' },
  { to: '/seller/inventory', label: 'Inventory' },
  { to: '/seller/catalogues', label: 'Catalogues' },
  { to: '/seller/stock', label: 'Stock' },
  { to: '/seller/parties', label: 'Parties' },
  { to: '/seller/chat', label: 'Chat' },
  { to: '/seller/documents', label: 'Documents' },
  { to: '/seller/orders', label: 'Orders' },
  { to: '/seller/sales', label: 'Sales' },
  { to: '/seller/logistics', label: 'Logistics' },
  { to: '/seller/purchases', label: 'Purchases' },
  { to: '/seller/accounting', label: 'Accounting (Future)' },
  { to: '/seller/expenses', label: 'Expenses (Future)' },
]

export default function SellerLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  const { currentUser, currentRole, signOut } = useDemoAuth()
  const { resetDemoFixtures } = useMockStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const menuBtnRef = useRef<HTMLButtonElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

  const canAccessSeller = currentRole === 'seller' || currentRole === 'both'

  useEffect(() => {
    if (!sidebarOpen) return
    closeBtnRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sidebarOpen])

  function closeDrawer() {
    setSidebarOpen(false)
    menuBtnRef.current?.focus()
  }

  return (
    <div className="portal-layout">
      <a href="#portal-content" className="skip-link">Skip to content</a>

      <div
        className={`portal-sidebar-backdrop${sidebarOpen ? ' open' : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <nav
        id="seller-sidebar"
        className={`portal-sidebar${sidebarOpen ? ' open' : ''}`}
        aria-label="Seller navigation"
      >
        <div className="portal-sidebar-logo" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            World<b>Mart</b><small>SELLER PORTAL</small>
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn btn-ghost btn-sm portal-sidebar-close"
            onClick={closeDrawer}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>
        <div className="portal-sidebar-role">
          Seller workspace{currentRole === 'both' ? (
            <> · <Link to="/buyer" style={{ color: 'var(--color-green)', textTransform: 'none', letterSpacing: 0 }}>Switch to Buyer</Link></>
          ) : null}
        </div>
        <div className="portal-nav">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `portal-nav-link${isActive ? ' active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="portal-main">
        <div className="demo-banner">
          DEMO SELLER PORTAL — Synthetic fixtures only.{' '}
          <button
            type="button"
            onClick={resetDemoFixtures}
            style={{ textDecoration: 'underline', fontWeight: 700, color: 'inherit', marginLeft: 8 }}
          >
            Reset demo data
          </button>
        </div>
        <header className="portal-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <button
              ref={menuBtnRef}
              type="button"
              aria-label="Open seller menu"
              aria-expanded={sidebarOpen}
              aria-controls="seller-sidebar"
              onClick={() => setSidebarOpen(true)}
              className="btn btn-secondary btn-sm portal-mobile-menu-btn"
            >
              <MenuIcon size={16} /> Menu
            </button>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              {currentUser ? `${currentUser.name} (${currentUser.id})` : 'Demo Seller (S-001)'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
            <Link to="/account" className="btn btn-ghost btn-sm">Account</Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={toggle}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={14} /> : <MoonIcon size={14} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <Link to="/" className="btn btn-ghost btn-sm" onClick={signOut}>Exit</Link>
          </div>
        </header>
        <main id="portal-content" className="portal-content">
          {!currentUser ? (
            <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 520, margin: 'var(--space-8) auto', textAlign: 'center' }}>
              <span className="badge badge-warning" style={{ marginBottom: 10 }}>Sign In Required</span>
              <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 8 }}>Sign in to access the Seller Portal</h1>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
                Sign in or register with a Seller or Dual-Mode account to manage inventory, leads, and orders.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to={`/register?redirect=${encodeURIComponent(pathname)}`} className="btn btn-primary btn-sm">
                  Sign In / Register
                </Link>
                <Link to="/" className="btn btn-secondary btn-sm">Back to Marketplace</Link>
              </div>
            </div>
          ) : !canAccessSeller ? (
            <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 520, margin: 'var(--space-8) auto', textAlign: 'center' }}>
              <span className="badge badge-error" style={{ marginBottom: 10 }}>Seller Role Required</span>
              <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 8 }}>Seller Portal unavailable for {currentRole} accounts</h1>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
                Your account is registered as <strong>{currentRole}</strong> only. Only Seller or Dual-Mode (Both) accounts can access the Seller Portal.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to={currentRole === 'admin' ? '/admin' : '/buyer'} className="btn btn-primary btn-sm">
                  Go to {currentRole === 'admin' ? 'Admin' : 'Buyer'} Portal
                </Link>
                <Link to="/account" className="btn btn-secondary btn-sm">My Account</Link>
              </div>
            </div>
          ) : (
            <div key={pathname} className="wm-route-enter">
              {children}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
