// ============================================================
// Shared Compact Top Navigation for /products and /suppliers
// ============================================================
import { Link } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useLanguage } from '@/app/LanguageProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { SunIcon, MoonIcon } from '@/components/Icons'
import LanguageToggle from '@/components/LanguageToggle'

export default function PublicNav() {
  const { theme, toggle } = useTheme()
  const { t } = useLanguage()
  const { currentUser, currentRole } = useDemoAuth()
  const { cart } = useMockStore()

  return (
    <>
      <div className="demo-banner">
        DEMO MODE — Product listings, supplier verification badges and prices are illustrative synthetic fixtures.
      </div>
      <header style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="wrap" style={{ minHeight: 64, paddingBlock: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
            <Link to="/" style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.9px', color: 'var(--color-heading)', textDecoration: 'none' }}>
              World<b style={{ color: 'var(--color-green)' }}>Mart</b>
            </Link>
            <nav aria-label="Marketplace navigation" style={{ display: 'flex', gap: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
              <Link to="/products" style={{ fontWeight: 700, color: 'var(--color-green)' }}>{t('nav.products')}</Link>
              {(currentRole === 'buyer' || currentRole === 'both') && (
                <Link to="/buyer" style={{ color: 'var(--color-muted)' }}>{t('nav.buyerPortal')}</Link>
              )}
              {(currentRole === 'seller' || currentRole === 'both') && (
                <Link to="/seller" style={{ color: 'var(--color-muted)' }}>{t('nav.sellerPortal')}</Link>
              )}
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <LanguageToggle />
            {currentUser ? (
              <>
                <Link to="/buyer/cart" className="btn btn-secondary btn-sm">
                  {t('nav.cart')} ({cart.length})
                </Link>
                <Link to="/account" className="btn btn-ghost btn-sm">
                  {currentUser.name}
                </Link>
              </>
            ) : (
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
            </button>
          </div>
        </div>
      </header>
    </>
  )
}

