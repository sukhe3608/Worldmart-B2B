// ============================================================
// Purchase Order List — /buyer/purchase-orders (Phase 4.12, PDF p.25)
// ============================================================
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function POListPage() {
  useDocumentTitle('Purchase Orders')
  const { purchaseOrders, orders } = useMockStore()

  return (
    <div>
      <PageHeader
        title="Purchase Orders"
        subtitle="Formal purchase orders generated from accepted quotations."
        breadcrumbs={[{ label: 'Buyer', to: '/buyer' }, { label: 'Purchase Orders' }]}
        actions={<Link to="/buyer/purchase-orders/new" className="btn btn-primary btn-sm">+ Create PO</Link>}
      />

      {purchaseOrders.length === 0 ? (
        <EmptyState
          title="No Purchase Orders yet"
          message="Accept a seller quotation or create a PO directly."
          action={<Link to="/buyer/quotations" className="btn btn-primary btn-sm">Review Quotations</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Seller</th>
                <th>Date</th>
                <th>Total Amount</th>
                <th>PO Status</th>
                <th>Linked Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {purchaseOrders.map(po => {
                const linkedOrder = orders.find(o => o.poId === po.id)
                const total = po.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
                return (
                  <tr key={po.id}>
                    <td><EntityChip id={po.id} to={`/buyer/purchase-orders/${po.id}`} /></td>
                    <td>Seller {po.sellerId}</td>
                    <td>{new Date(po.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(total)}</td>
                    <td>
                      <StatusBadge
                        status={po.status}
                        tone={po.status === 'acknowledged' ? 'green' : po.status === 'cancelled' ? 'error' : 'brass'}
                      />
                    </td>
                    <td>
                      {linkedOrder
                        ? <EntityChip id={linkedOrder.id} to={`/buyer/orders/${linkedOrder.id}`} />
                        : '—'}
                    </td>
                    <td>
                      <Link to={`/buyer/purchase-orders/${po.id}`} className="btn btn-secondary btn-sm">Open PO</Link>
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
