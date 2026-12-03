import { useState, useEffect, useRef, type ReactNode } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useLanguage } from '@/app/LanguageProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { MenuIcon, SunIcon, MoonIcon, HomeIcon, CheckCircleIcon, GridIcon, TargetIcon, UserIcon } from '@/components/Icons'
import LanguageToggle from '@/components/LanguageToggle'
import MobileBottomNav from '@/components/MobileBottomNav'
import { PortalFooter } from '@/components/PublicFooter'
import './layouts.css'

const NAV_ITEMS = [
  { to: '/admin', key: 'admin.dashboard' as const, end: true },
  { to: '/admin/verifications', key: 'admin.verifications' as const },
  { to: '/admin/categories', key: 'admin.categories' as const },
  { to: '/admin/leads', key: 'admin.leads' as const },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  const { t } = useLanguage()
  const { currentUser, currentRole, signInOwnerAdmin, signOut } = useDemoAuth()
  const { resetDemoFixtures } = useMockStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [ownerEmail, setOwnerEmail] = useState('')
  const [ownerPasscode, setOwnerPasscode] = useState('')
  const [ownerError, setOwnerError] = useState<string | null>(null)
  const menuBtnRef = useRef<HTMLButtonElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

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

  // Strict Portal-Owner Admin guard: only 'admin' role may view /admin
  const isOwnerAdmin = currentRole === 'admin'

  return (
    <div className="portal-layout">
      <a href="#portal-content" className="skip-link">Skip to content</a>
      <div
        className={`portal-sidebar-backdrop${sidebarOpen ? ' open' : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <nav id="admin-sidebar" className={`portal-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Admin navigation">
        <div className="portal-sidebar-logo" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>World<b>Mart</b><small>ADMIN</small></Link>
          <button ref={closeBtnRef} type="button" className="btn btn-ghost btn-sm portal-sidebar-close" onClick={closeDrawer} aria-label="Close navigation menu">
            ✕
          </button>
        </div>
        <div className="portal-sidebar-role">
          Portal Owner Console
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
              {t(item.key)}
            </NavLink>
          ))}
        </div>
      </nav>
      <div className="portal-main">
        <div className="demo-banner">
          DEMO ADMIN PORTAL — Mock controls only. Real admin access requires backend authorization.{' '}
          <button type="button" onClick={resetDemoFixtures} style={{ textDecoration: 'underline', fontWeight: 700, color: 'inherit', marginLeft: 8 }}>
            Reset demo data
          </button>
        </div>
        <header className="portal-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <button
              ref={menuBtnRef}
              type="button"
              aria-label="Open admin menu"
              aria-expanded={sidebarOpen}
              aria-controls="admin-sidebar"
              onClick={() => setSidebarOpen(true)}
              className="btn btn-secondary btn-sm portal-mobile-menu-btn"
            >
              <MenuIcon size={16} /> Menu
            </button>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              {currentUser ? `${currentUser.name} (${currentUser.id})` : 'Admin Demo (ADM-001)'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
            <LanguageToggle />
            <Link to="/account" className="btn btn-ghost btn-sm">{t('nav.account')}</Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={toggle}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={14} /> : <MoonIcon size={14} />}
              <span>{theme === 'dark' ? t('nav.light') : t('nav.dark')}</span>
            </button>
            <Link to="/" className="btn btn-ghost btn-sm" onClick={signOut}>{t('nav.exit')}</Link>
          </div>
        </header>
        <main id="portal-content" className="portal-content">
          {!isOwnerAdmin ? (
            <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 460, margin: 'var(--space-8) auto' }}>
              <span className="badge badge-warning" style={{ marginBottom: 10 }}>Portal Owner Only</span>
              <h1 style={{ fontSize: 'var(--text-xl)', marginBottom: 6 }}>Portal Owner Sign In</h1>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
                Admin verification &amp; category governance is restricted to the WorldMart Portal Owner.
                {currentRole && <> Currently signed in as <strong>{currentRole}</strong>.</>}
              </p>

              {ownerError && (
                <div className="auth-error-summary" role="alert" style={{ marginBottom: 'var(--space-3)' }}>
                  {ownerError}
                </div>
              )}

              <form
                onSubmit={e => {
                  e.preventDefault()
                  if (signInOwnerAdmin(ownerEmail, ownerPasscode)) {
                    setOwnerError(null)
                    setOwnerEmail('')
                    setOwnerPasscode('')
                  } else {
                    setOwnerError('Invalid owner credentials. Demo owner: admin@worldmart.demo / owner123')
                  }
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
              >
                <div>
                  <label htmlFor="adm-email" className="field-label">Owner Email</label>
                  <input
                    id="adm-email"
                    type="email"
                    className="field"
                    value={ownerEmail}
                    onChange={e => setOwnerEmail(e.target.value)}
                    placeholder="admin@worldmart.demo"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="adm-pass" className="field-label">Owner Passcode</label>
                  <input
                    id="adm-pass"
                    type="password"
                    className="field"
                    value={ownerPasscode}
                    onChange={e => setOwnerPasscode(e.target.value)}
                    placeholder="owner123"
                    required
                  />
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                  Demo Owner Credentials: <code>admin@worldmart.demo</code> / <code>owner123</code>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
                  <button type="submit" className="btn btn-primary btn-sm">Sign in as Portal Owner</button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setOwnerEmail('admin@worldmart.demo')
                      setOwnerPasscode('owner123')
                      setOwnerError(null)
                    }}
                  >
                    Fill Demo Owner
                  </button>
                  <Link to="/" className="btn btn-ghost btn-sm">Back to Marketplace</Link>
                </div>
              </form>
            </div>
          ) : (
            <div key={pathname} className="wm-route-enter">
              {children}
            </div>
          )}
        </main>
        <PortalFooter />
      </div>

      {isOwnerAdmin && (
        <MobileBottomNav
          items={[
            { to: '/admin', label: t('admin.dashboard'), icon: <HomeIcon size={20} />, end: true },
            { to: '/admin/verifications', label: t('admin.verifications'), icon: <CheckCircleIcon size={20} /> },
            { to: '/admin/categories', label: t('admin.categories'), icon: <GridIcon size={20} /> },
            { to: '/admin/leads', label: t('admin.leads'), icon: <TargetIcon size={20} /> },
            { to: '/account', label: t('nav.account'), icon: <UserIcon size={20} /> },
          ]}
        />
      )}
    </div>
  )
}
