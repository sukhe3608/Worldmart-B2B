// ============================================================
// Shared Shell for /account/* and /notifications
// ============================================================
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useLanguage } from '@/app/LanguageProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { SunIcon, MoonIcon } from '@/components/Icons'
import LanguageToggle from '@/components/LanguageToggle'
import './auth.css'

interface Props {
  title: string
  subtitle?: string
  children: ReactNode
}

export default function AccountShell({ title, subtitle, children }: Props) {
  const { pathname } = useLocation()
  const { theme, toggle } = useTheme()
  const { t } = useLanguage()
  const { currentUser, currentRole, notifications } = useDemoAuth()
  const unreadCount = notifications.filter(n => !n.read).length
  const needsSellerKyc = currentRole === 'seller' || currentRole === 'both'

  return (
    <div className="auth-page">
      <a href="#account-main" className="skip-link">Skip to main content</a>

      <div className="demo-banner">
        DEMO MODE — Account state is stored in browser memory only. Refresh resets fixtures.
      </div>

      <header className="auth-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <Link to="/" className="auth-logo">
            World<b>Mart</b>
          </Link>
          <span className="badge badge-muted">Account</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <LanguageToggle />
          {!currentUser && (
            <Link to="/register" className="btn btn-primary btn-sm">
              {t('nav.signIn')}
            </Link>
          )}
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
          <Link to="/" className="btn btn-ghost btn-sm">Marketplace</Link>
        </div>
      </header>

      <nav className="account-subnav" aria-label="Account sections">
        <div className="account-subnav-inner">
          <NavLink to="/account" end className={({ isActive }) => `account-tab${isActive ? ' active' : ''}`}>
            Account Overview
          </NavLink>
          {needsSellerKyc && (
            <>
              <NavLink to="/account/business" className={({ isActive }) => `account-tab${isActive ? ' active' : ''}`}>
                Business Profile
              </NavLink>
              <NavLink to="/account/verification" className={({ isActive }) => `account-tab${isActive ? ' active' : ''}`}>
                Verification Docs
              </NavLink>
            </>
          )}
          <NavLink to="/notifications" className={({ isActive }) => `account-tab${isActive ? ' active' : ''}`}>
            Notifications {unreadCount > 0 && <span className="badge badge-green" style={{ marginLeft: 4 }}>{unreadCount}</span>}
          </NavLink>
        </div>
      </nav>

      <main id="account-main" className="account-container">
        <div key={pathname} className="wm-route-enter">
          <div style={{ marginBottom: 'var(--space-5)' }}>
            <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0 0 var(--space-1)' }}>{title}</h1>
            {subtitle && <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', margin: 0 }}>{subtitle}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}

