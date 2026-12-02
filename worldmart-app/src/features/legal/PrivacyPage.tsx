// ============================================================
// Privacy Policy — /privacy
// Prototype / Demo legal placeholder (requires legal review for production)
// ============================================================
import { Link } from 'react-router-dom'
import PublicNav from '@/components/PublicNav'
import PublicFooter from '@/components/PublicFooter'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const SECTIONS = [
  {
    title: '1. Prototype & In-Memory Data Notice',
    body: 'This WorldMart B2B frontend runs entirely in your browser with synthetic mock fixtures. Do not enter real personal, banking, GSTIN, or confidential business credentials. All session data, orders, chats, and uploaded verification filenames stay in browser memory only and reset when you refresh.',
  },
  {
    title: '2. Information We Collect (Production Scope)',
    body: 'In a live deployment, WorldMart collects account registration details (mobile number, business email, role), business profile & KYC documents for Seller and Dual-Mode accounts (legal name, GSTIN, PAN, address proof), and trade activity (RFQs, quotations, orders, and dispatch records).',
  },
  {
    title: '3. Buyer Contact Privacy on Leads',
    body: 'To protect buyer privacy, pre-claim buying leads display only product requirements, quantities, and delivery city/state. Buyer contact details (name, phone, email) remain hidden until a Seller claims the lead.',
  },
  {
    title: '4. Local Storage & Preferences',
    body: 'Only your non-sensitive UI theme preference (light or dark mode under the key wm_theme) is stored in browser localStorage. No tracking cookies, third-party analytics, or ad-tech pixels are loaded.',
  },
  {
    title: '5. How Data Is Shared',
    body: 'Buyer and Seller business contact details are shared only between counterparties engaged in a claimed lead, quotation, purchase order, or active fulfillment workflow, and with the Portal Owner Admin for KYC verification.',
  },
  {
    title: '6. Data Retention & Your Rights',
    body: 'In production, businesses may request access, correction, or deletion of their profile and verification records subject to statutory tax and invoicing retention rules. In this demo, click "Reset demo data" in any portal banner or refresh the tab to clear state.',
  },
]

export default function PrivacyPage() {
  useDocumentTitle('Privacy Policy')

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-page)' }}>
      <PublicNav />

      <main className="wrap" style={{ paddingBlock: 'var(--space-8)', maxWidth: 880 }}>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> / <span>Privacy Policy</span>
        </nav>

        <div className="card" style={{ padding: 'var(--space-6)', marginTop: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 'var(--space-3)' }}>
            <span className="badge badge-warning">DEMO PLACEHOLDER — REQUIRES LEGAL APPROVAL</span>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Last updated: November 2026</span>
          </div>

          <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0 0 var(--space-2)' }}>Privacy Policy</h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-6)' }}>
            How WorldMart B2B handles business contact details, verification documents, lead privacy, and browser storage.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {SECTIONS.map(sec => (
              <section key={sec.title}>
                <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 6 }}>{sec.title}</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-body)', lineHeight: 1.65, margin: 0 }}>
                  {sec.body}
                </p>
              </section>
            ))}
          </div>

          <hr className="divider" style={{ marginBlock: 'var(--space-6)' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <Link to="/terms" className="btn btn-secondary btn-sm">Read Terms &amp; Conditions →</Link>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/register" className="btn btn-primary btn-sm">Sign In / Register</Link>
              <Link to="/" className="btn btn-ghost btn-sm">Back to Marketplace</Link>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}

