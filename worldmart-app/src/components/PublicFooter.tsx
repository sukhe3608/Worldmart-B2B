// ============================================================
// PublicFooter — Shared footer for public discovery & legal pages
// ============================================================
import { Link } from 'react-router-dom'

export default function PublicFooter() {
  return (
    <footer className="wm-public-footer">
      <div className="wrap">
        <div className="wm-public-footer-grid">
          <div>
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
            <Link to="/products">Browse products</Link>
            <Link to="/register">Sign in / Register</Link>
            <Link to="/buyer">Buyer Portal</Link>
          </div>
          <div>
            <h4>Suppliers</h4>
            <Link to="/seller">Seller Portal</Link>
            <Link to="/account/business">Business profile</Link>
            <Link to="/seller/leads">Buying leads</Link>
          </div>
          <div>
            <h4>Legal &amp; Admin</h4>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/admin">Portal Owner Admin</Link>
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

