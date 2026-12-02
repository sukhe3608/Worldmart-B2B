// ============================================================
// Terms & Conditions — /terms
// Prototype / Demo legal placeholder (requires legal review for production)
// ============================================================
import { Link } from 'react-router-dom'
import PublicNav from '@/components/PublicNav'
import PublicFooter from '@/components/PublicFooter'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const SECTIONS = [
  {
    title: '1. Platform Overview & Prototype Notice',
    body: 'WorldMart B2B is a business-to-business sourcing and trade workflow platform connecting industrial buyers, manufacturers, wholesalers, and distributors. This frontend deployment is a prototype demonstration using synthetic fixtures — no real payments, messages, shipments, or legally binding contracts are executed here.',
  },
  {
    title: '2. Business Accounts & Roles',
    body: 'Users may register as a Buyer, a Seller, or a Dual-Mode (Both) business account. Buyer-only accounts are scoped to product discovery, RFQs, quotations, purchase orders, and order tracking. Seller and Dual-Mode accounts gain access to inventory listing, lead claiming, trade documents, and dispatch workflows.',
  },
  {
    title: '3. Seller KYC & Verification',
    body: 'Sellers and Dual-Mode accounts are required to submit accurate business registration details (such as GSTIN, PAN, and address proof) for review by the WorldMart Portal Owner Admin. Approval badges in this demo are illustrative only.',
  },
  {
    title: '4. Buying Leads, Quotations & Purchase Orders',
    body: 'Buying leads display anonymized requirement details prior to claim. Buyer contact information is unlocked only after a Seller claims a lead slot. Quotations, Proforma Invoices (PI), Purchase Orders (PO), and Tax Invoices generated in this prototype are non-binding mock records.',
  },
  {
    title: '5. Wallet, Pricing & Payments',
    body: 'All monetary values (including illustrative wallet balances, lead fees, and product pricing) are displayed in Indian Rupees (INR). Payment gateways and wallet top-ups in this demo are simulated locally and do not process real funds.',
  },
  {
    title: '6. Acceptable Use & Prohibited Conduct',
    body: 'Users agree not to submit fraudulent business documents, spam buyers or sellers, scrape contact records, or bypass platform role and verification controls.',
  },
  {
    title: '7. Limitation of Liability & Updates',
    body: 'WorldMart acts as a B2B discovery and workflow intermediary. Product quality, fulfillment timelines, and commercial terms are agreed directly between Buyer and Seller. These Terms may be updated prior to production launch following formal legal review.',
  },
]

export default function TermsPage() {
  useDocumentTitle('Terms & Conditions')

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-page)' }}>
      <PublicNav />

      <main className="wrap" style={{ paddingBlock: 'var(--space-8)', maxWidth: 880 }}>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> / <span>Terms &amp; Conditions</span>
        </nav>

        <div className="card" style={{ padding: 'var(--space-6)', marginTop: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 'var(--space-3)' }}>
            <span className="badge badge-warning">DEMO PLACEHOLDER — REQUIRES LEGAL APPROVAL</span>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Last updated: November 2026</span>
          </div>

          <h1 style={{ fontSize: 'var(--text-2xl)', margin: '0 0 var(--space-2)' }}>Terms &amp; Conditions</h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-6)' }}>
            Governing access and usage of the WorldMart B2B Marketplace, Buyer Portal, Seller Portal, and Verification workflows.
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
            <Link to="/privacy" className="btn btn-secondary btn-sm">Read Privacy Policy →</Link>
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

