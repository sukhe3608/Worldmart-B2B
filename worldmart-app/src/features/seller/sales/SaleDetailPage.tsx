// ============================================================
// Sale Details — /seller/sales/:id (Phase 3.25, PDF p.14)
// ============================================================
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR, USERS } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'

export default function SaleDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { sales, orders, documents, parties } = useMockStore()

  const sale = sales.find(s => s.id === id)
  if (!sale) {
    return (
      <EmptyState
        title="Sale not found"
        message={`No sale found with ID ${id}.`}
        action={<Link to="/seller/sales" className="btn btn-primary btn-sm">Back to Sales</Link>}
      />
    )
  }

  const buyer = USERS.find(u => u.id === sale.buyerId)
  const order = orders.find(o => o.id === sale.orderId)
  const invoice = documents.find(d => sale.leadId && d.leadId === sale.leadId)
  const party = parties.find(p => sale.leadId && p.linkedLeadIds.includes(sale.leadId))

  return (
    <div>
      <PageHeader
        title={`Sale ${sale.id}`}
        subtitle={`Confirmed on ${new Date(sale.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Sales', to: '/seller/sales' },
          { label: sale.id },
        ]}
        actions={
          <>
            {order && <Link to={`/seller/orders/${order.id}`} className="btn btn-secondary btn-sm">View order ({order.id})</Link>}
            {party && <Link to={`/seller/parties/${party.id}`} className="btn btn-secondary btn-sm">View customer</Link>}
            {invoice && <Link to={`/seller/documents/${invoice.id}`} className="btn btn-primary btn-sm">Open invoice ({invoice.id})</Link>}
          </>
        }
      />

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 780 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 8 }}>
          <StatusBadge
            status={sale.source === 'portal_lead' ? 'Purchased Portal Lead' : 'Own Partner Sale'}
            tone={sale.source === 'portal_lead' ? 'green' : 'muted'}
          />
          <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 900, color: 'var(--color-green)' }}>
            {formatINR(sale.agreedAmount)}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
          <div><strong>Buyer:</strong> {buyer?.name ?? sale.buyerId}</div>
          <div><strong>Order ID:</strong> {order ? <EntityChip id={order.id} to={`/seller/orders/${order.id}`} /> : sale.orderId}</div>
          <div>
            <strong>Linked Lead ID:</strong>{' '}
            {sale.leadId ? <EntityChip id={sale.leadId} to={`/seller/leads/${sale.leadId}`} /> : 'None (own partner)'}
          </div>
          {sale.quotationId && <div><strong>Quotation:</strong> <code>{sale.quotationId}</code></div>}
        </div>
      </div>
    </div>
  )
}
