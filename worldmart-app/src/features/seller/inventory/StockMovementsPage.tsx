// ============================================================
// Stock Movements — /seller/stock/movements (Phase 3.10, PDF p.7)
// ============================================================
import { useState } from 'react'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge } from '@/components/PortalUI'

export default function StockMovementsPage() {
  const { stockMovements, products } = useMockStore()
  const [productFilter, setProductFilter] = useState('all')

  const visible = productFilter === 'all'
    ? stockMovements
    : stockMovements.filter(m => m.productId === productFilter)

  return (
    <div>
      <PageHeader
        title="Stock Movement History"
        subtitle="Track opening stock, purchases, sales, manual adjustments and returns."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Stock', to: '/seller/stock' },
          { label: 'Movements' },
        ]}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="sm-prod" className="sr-only">Filter by product</label>
          <select id="sm-prod" className="field" value={productFilter} onChange={e => setProductFilter(e.target.value)}>
            <option value="all">All products</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <div className="table-scroll">
        <table className="wm-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Date &amp; Time</th>
              <th>Movement Type</th>
              <th>Qty Delta</th>
              <th>Reference</th>
              <th>Updated By</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(m => (
              <tr key={m.id}>
                <td style={{ fontWeight: 600 }}>{m.productName}</td>
                <td>{new Date(m.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                <td><StatusBadge status={m.type} tone={m.qtyDelta >= 0 ? 'green' : 'warning'} /></td>
                <td style={{ fontWeight: 700, color: m.qtyDelta >= 0 ? 'var(--color-green)' : 'var(--color-error)' }}>
                  {m.qtyDelta >= 0 ? `+${m.qtyDelta}` : m.qtyDelta}
                </td>
                <td><code>{m.reference}</code></td>
                <td>{m.updatedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
