// ============================================================
// Admin Dashboard — /admin (Phase 5.1, PDF p.29)
// ============================================================
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function AdminDashboard() {
  useDocumentTitle('Admin Dashboard')
  const { applications, categories, leads, orders, products } = useMockStore()

  const pendingVerifications = applications.filter(a => a.status === 'pending' || a.status === 'more_info_required')
  const activeCategories = categories.filter(c => c.status === 'active').length
  const activeLeads = leads.filter(l => l.status === 'available').length

  return (
    <div>
      <PageHeader
        title="Admin Operations Overview"
        subtitle="Monitor registrations, business verifications, categories, lead distribution and alerts."
        actions={
          <>
            <Link to="/admin/verifications" className="btn btn-primary btn-sm">Review Verifications ({pendingVerifications.length})</Link>
            <Link to="/admin/leads" className="btn btn-secondary btn-sm">Monitor Leads</Link>
          </>
        }
      />

      <div className="kpi-grid">
        <Link to="/admin/verifications" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">Awaiting Verification</div>
            <div className="kpi-value" style={{ color: 'var(--color-brass)' }}>{pendingVerifications.length}</div>
            <div className="kpi-sub">{applications.length} total applications</div>
          </div>
        </Link>

        <Link to="/admin/categories" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">Active Categories</div>
            <div className="kpi-value">{activeCategories}</div>
            <div className="kpi-sub">{categories.length} total in taxonomy</div>
          </div>
        </Link>

        <Link to="/admin/leads" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">Active Leads</div>
            <div className="kpi-value" style={{ color: 'var(--color-green)' }}>{activeLeads}</div>
            <div className="kpi-sub">{leads.length} total lead batches</div>
          </div>
        </Link>

        <div className="kpi-card">
          <div className="kpi-label">Orders &amp; Products (Demo)</div>
          <div className="kpi-value">{orders.length} / {products.length}</div>
          <div className="kpi-sub">Orders / listed products</div>
        </div>
      </div>

      {/* Verification Queue Status Bar */}
      <section className="card" style={{ padding: 'var(--space-4) var(--space-5)', marginBottom: 'var(--space-5)' }} aria-label="KYC verification breakdown">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-heading)' }}>Seller KYC Review Queue</strong>
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', fontSize: 'var(--text-xs)' }}>
            <span className="badge badge-warning">Pending: {applications.filter(a => a.status === 'pending').length}</span>
            <span className="badge badge-brass">More Info: {applications.filter(a => a.status === 'more_info_required').length}</span>
            <span className="badge badge-green">Verified: {applications.filter(a => a.status === 'verified').length}</span>
          </div>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 'var(--space-5)' }}>
        {/* Verification Queue Preview */}
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Verification Queue</h2>
            <Link to="/admin/verifications" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>Open queue →</Link>
          </div>
          {applications.map(app => (
            <div key={app.id} style={{ paddingBlock: 'var(--space-3)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <Link to={`/admin/verifications/${app.id}`} style={{ fontWeight: 700, color: 'var(--color-heading)', fontSize: 'var(--text-sm)' }}>
                  {app.businessName}
                </Link>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                  {app.role} · {app.city} · {app.documents.length} doc(s)
                </div>
              </div>
              <StatusBadge
                status={app.status.replace(/_/g, ' ')}
                tone={app.status === 'verified' ? 'green' : app.status === 'rejected' ? 'error' : 'warning'}
              />
            </div>
          ))}
        </section>

        {/* Operational Alerts & Orders */}
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Orders &amp; Operational Alerts</h2>
          {orders.map(o => {
            const total = o.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
            return (
              <div key={o.id} style={{ paddingBlock: 'var(--space-3)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <code>{o.id}</code>
                    {o.leadId && <EntityChip id={o.leadId} to={`/admin/leads/${o.leadId}`} />}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2 }}>
                    Payment: {o.paymentStatus} · Order: {o.orderStatus}
                  </div>
                </div>
                <strong>{formatINR(total)}</strong>
              </div>
            )
          })}
          <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
            Lead distribution rules (max 7 slots, 1-hour initial batch) are illustrative pending business approval.
          </div>
        </section>
      </div>
    </div>
  )
}
