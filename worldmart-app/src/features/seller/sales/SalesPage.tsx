// ============================================================
// Sales List — /seller/sales (Phase 3.24, PDF p.14)
// Only confirmed sales appear here; purchased lead alone != sale
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR, USERS } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function SalesPage() {
  useDocumentTitle('Sales')
  const { sales, orders } = useMockStore()
  const [sourceFilter, setSourceFilter] = useState<'all' | 'portal_lead' | 'own_partner'>('all')

  const visible = sourceFilter === 'all' ? sales : sales.filter(s => s.source === sourceFilter)

  return (
    <div>
      <PageHeader
        title="Confirmed Sales"
        subtitle="Completed sales converted from purchased portal leads or existing partners."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Sales' }]}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="sl-src" className="sr-only">Filter by lead source</label>
          <select id="sl-src" className="field" value={sourceFilter} onChange={e => setSourceFilter(e.target.value as 'all' | 'portal_lead' | 'own_partner')}>
            <option value="all">All sources</option>
            <option value="portal_lead">Purchased Portal Lead</option>
            <option value="own_partner">Own Lead / Existing Partner</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No sales recorded" message="Confirm an order conversion to record a completed sale." />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Sale ID</th>
                <th>Date</th>
                <th>Buyer</th>
                <th>Order</th>
                <th>Lead Source &amp; ID</th>
                <th>Agreed Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(sale => {
                const buyer = USERS.find(u => u.id === sale.buyerId)
                const order = orders.find(o => o.id === sale.orderId)
                return (
                  <tr key={sale.id}>
                    <td><EntityChip id={sale.id} to={`/seller/sales/${sale.id}`} /></td>
                    <td>{new Date(sale.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>{buyer?.name ?? sale.buyerId}</td>
                    <td>
                      {order
                        ? <EntityChip id={order.id} to={`/seller/orders/${order.id}`} />
                        : <code>{sale.orderId}</code>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                        <StatusBadge
                          status={sale.source === 'portal_lead' ? 'Purchased Lead' : 'Own Lead'}
                          tone={sale.source === 'portal_lead' ? 'green' : 'muted'}
                        />
                        {sale.leadId && <EntityChip id={sale.leadId} to={`/seller/leads/${sale.leadId}`} />}
                      </div>
                    </td>
                    <td style={{ fontWeight: 800, color: 'var(--color-green)' }}>{formatINR(sale.agreedAmount)}</td>
                    <td>
                      <Link to={`/seller/sales/${sale.id}`} className="btn btn-secondary btn-sm">Details</Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
