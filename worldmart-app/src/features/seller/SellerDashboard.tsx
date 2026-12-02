// ============================================================
// Seller Dashboard — Phase 3.1 (reactive via MockStoreProvider)
// Source: modules.md, PDF p.4, flows.md
// ============================================================
import { Link } from 'react-router-dom'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { useLanguage } from '@/app/LanguageProvider'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, EntityChip, StatusBadge } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function SellerDashboard() {
  useDocumentTitle('Seller Dashboard')
  const { t } = useLanguage()
  const { currentUser, notifications } = useDemoAuth()
  const {
    wallet, products, leads, purchasedLeads,
    quotations, orders, shipments, sales,
  } = useMockStore()

  const firstName = currentUser?.name.split(' ')[0] ?? 'Priya'
  const availableLeads = leads.filter(l => l.status === 'available').length
  const pendingQuotes = quotations.filter(q => q.status === 'sent').length
  const newOrders = orders.filter(o => o.orderStatus === 'pending' || o.orderStatus === 'processing').length
  const awaitingDispatch = orders.filter(o => o.orderStatus === 'accepted' || o.orderStatus === 'processing').length
  const unreadNotifs = notifications.filter(n => n.userId === 'S-001' && !n.read).length

  return (
    <div>
      <PageHeader
        title={`Good day, ${firstName}`}
        subtitle={t('sd.subtitle')}
        actions={
          <>
            <Link to="/seller/inventory/new" className="btn btn-secondary btn-sm">{t('sd.addProduct')}</Link>
            <Link to="/seller/leads" className="btn btn-primary btn-sm">{t('sd.browseLeads')}</Link>
          </>
        }
      />

      {/* KPI Summary Cards */}
      <div className="kpi-grid wm-list-enter">
        <Link to="/seller/wallet" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">{t('sd.walletBalance')}</div>
            <div className="kpi-value" style={{ color: 'var(--color-green)' }}>{formatINR(wallet.balance)}</div>
            <div className="kpi-sub">Min. threshold {formatINR(wallet.thresholdAmount)} (illustrative)</div>
          </div>
        </Link>

        <Link to="/seller/leads" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">New Leads</div>
            <div className="kpi-value" style={{ color: 'var(--color-brass)' }}>{availableLeads}</div>
            <div className="kpi-sub">{purchasedLeads.length} purchased leads</div>
          </div>
        </Link>

        <Link to="/seller/inventory" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">Active Products</div>
            <div className="kpi-value">{products.filter(p => p.status === 'published').length}</div>
            <div className="kpi-sub">{products.length} total listings</div>
          </div>
        </Link>

        <Link to="/seller/documents" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">Quotations Awaiting</div>
            <div className="kpi-value">{pendingQuotes}</div>
            <div className="kpi-sub">Sent to buyers</div>
          </div>
        </Link>

        <Link to="/seller/orders" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">Active Orders</div>
            <div className="kpi-value">{newOrders}</div>
            <div className="kpi-sub">{awaitingDispatch} awaiting dispatch</div>
          </div>
        </Link>

        <Link to="/seller/logistics" style={{ textDecoration: 'none' }}>
          <div className="kpi-card card-hover">
            <div className="kpi-label">Shipments</div>
            <div className="kpi-value">{shipments.length}</div>
            <div className="kpi-sub">{unreadNotifs} unread notifications</div>
          </div>
        </Link>
      </div>

      {/* Lead-to-Sale Funnel Strip */}
      <section className="card" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-5)' }} aria-label="Sourcing conversion funnel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Lead-to-Sale Pipeline (Demo)</h2>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Traceable from claimed lead to confirmed sale</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--space-3)' }}>
          {[
            { label: 'Leads Claimed', count: purchasedLeads.length, color: 'var(--color-brass)', pct: 100 },
            { label: 'Quotations Sent', count: quotations.length, color: 'var(--color-navy)', pct: Math.min(100, Math.max(20, quotations.length * 40)) },
            { label: 'Orders Confirmed', count: orders.length, color: 'var(--color-info)', pct: Math.min(100, Math.max(20, orders.length * 40)) },
            { label: 'Confirmed Sales', count: sales.length, color: 'var(--color-green)', pct: Math.min(100, Math.max(20, sales.length * 40)) },
          ].map(step => (
            <div key={step.label} style={{ padding: 'var(--space-3)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontWeight: 700 }}>{step.label}</div>
              <div style={{ fontSize: 'var(--text-xl)', fontWeight: 900, color: 'var(--color-heading)', margin: '2px 0 6px' }}>{step.count}</div>
              <div style={{ height: 5, borderRadius: 999, background: 'var(--color-border)', overflow: 'hidden' }}>
                <div style={{ width: `${step.pct}%`, height: '100%', background: step.color, borderRadius: 999 }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Shortcuts */}
      <div className="card" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-5)' }}>
        <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Quick actions</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <Link to="/seller/leads" className="btn btn-primary btn-sm">View available leads</Link>
          <Link to="/seller/leads/purchased" className="btn btn-secondary btn-sm">Purchased leads ({purchasedLeads.length})</Link>
          <Link to="/seller/documents/new" className="btn btn-secondary btn-sm">Create PI / SO / Bill</Link>
          <Link to="/seller/wallet/add" className="btn btn-secondary btn-sm">Add wallet funds</Link>
          <Link to="/seller/orders" className="btn btn-secondary btn-sm">Manage orders</Link>
          <Link to="/notifications" className="btn btn-ghost btn-sm">Notifications ({unreadNotifs})</Link>
        </div>
      </div>

      {/* Purchased Leads Summary (LD-1001 trace) + Recent Sales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Purchased Lead Activity</h2>
            <Link to="/seller/leads/purchased" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>
              View all →
            </Link>
          </div>

          {purchasedLeads.map(pl => {
            const lead = leads.find(l => l.id === pl.leadId)
            return (
              <div key={pl.leadId} style={{ paddingBlock: 'var(--space-3)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <EntityChip id={pl.leadId} to={`/seller/leads/${pl.leadId}`} />
                    <strong style={{ fontSize: 'var(--text-sm)' }}>{lead?.productName ?? pl.leadId}</strong>
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 3 }}>
                    {pl.buyerContact.businessName} · {lead?.deliveryLocation}
                  </div>
                </div>
                <StatusBadge
                  status={pl.followUpStatus.replace(/_/g, ' ')}
                  tone={pl.followUpStatus === 'converted' ? 'green' : 'brass'}
                />
              </div>
            )
          })}
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Recent Confirmed Sales</h2>
            <Link to="/seller/sales" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>
              View all →
            </Link>
          </div>

          {sales.map(sale => (
            <div key={sale.id} style={{ paddingBlock: 'var(--space-3)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Link to={`/seller/sales/${sale.id}`} style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-heading)' }}>
                    {sale.id}
                  </Link>
                  {sale.leadId && <EntityChip id={sale.leadId} to={`/seller/leads/${sale.leadId}`} />}
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2 }}>
                  Order {sale.orderId}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800, color: 'var(--color-green)', fontSize: 'var(--text-sm)' }}>
                  {formatINR(sale.agreedAmount)}
                </div>
                <StatusBadge
                  status={sale.source === 'portal_lead' ? 'Portal lead' : 'Own partner'}
                  tone={sale.source === 'portal_lead' ? 'green' : 'muted'}
                />
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
