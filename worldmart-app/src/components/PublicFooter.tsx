// ============================================================
// PublicFooter — Shared footer for Homepage, Discovery & Legal pages
// Also exports compact PortalFooter for Buyer / Seller / Admin portals
// ============================================================
import { Link } from 'react-router-dom'
import { useLanguage } from '@/app/LanguageProvider'

export function PortalFooter() {
  const { t } = useLanguage()
  return (
    <footer className="wm-portal-footer">
      <span>© 2026 WorldMart B2B · Frontend Demo</span>
      <div className="wm-portal-footer-links">
        <Link to="/terms">Terms &amp; Conditions</Link>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/account">{t('nav.account')}</Link>
      </div>
    </footer>
  )
}

export default function PublicFooter() {
  const { t } = useLanguage()
  return (
    <footer className="wm-public-footer" id="footer">
      <div className="wrap">
        <div className="wm-public-footer-grid">
          <div className="wm-public-footer-brand">
            <div className="wm-public-footer-logo">
              World<b>Mart</b>
              <small>GLOBAL SOURCING NETWORK</small>
            </div>
            <p className="wm-public-footer-desc">
              A business-first B2B marketplace to discover products, connect with verified suppliers, and streamline procurement.
            </p>
          </div>
          <div>
            <h4>Marketplace</h4>
            <Link to="/products">{t('nav.products')}</Link>
            <Link to="/register">{t('nav.signIn')}</Link>
            <Link to="/buyer">{t('nav.buyerPortal')}</Link>
          </div>
          <div>
            <h4>Suppliers</h4>
            <Link to="/seller">{t('nav.sellerPortal')}</Link>
            <Link to="/account/business">Business profile</Link>
            <Link to="/seller/leads">{t('seller.leads')}</Link>
          </div>
          <div>
            <h4>Legal &amp; Admin</h4>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/admin">{t('nav.adminPortal')}</Link>
          </div>
        </div>
        <div className="wm-public-footer-copy">
          <span>© 2026 WorldMart B2B. Frontend prototype demo.</span>
          <span>Listings, verification badges, and transactions are synthetic fixtures.</span>
        </div>
      </div>
    </footer>
  )
}
