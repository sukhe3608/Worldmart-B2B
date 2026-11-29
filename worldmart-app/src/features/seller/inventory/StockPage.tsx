// ============================================================
// Stock Information Page — /seller/stock (Phase 3.9, PDF p.7)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function StockPage() {
  useDocumentTitle('Stock')
  const { products, adjustStock } = useMockStore()
  const [lowOnly, setLowOnly] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [qtyInput, setQtyInput] = useState('')

  const visible = lowOnly ? products.filter(p => p.stockQty <= p.moq * 5) : products

  function saveStock(productId: string) {
    const val = Math.max(0, Number(qtyInput) || 0)
    adjustStock(productId, val, 'adjustment', 'STOCK-PAGE')
    setEditingId(null)
  }

  return (
    <div>
      <PageHeader
        title="Stock Information"
        subtitle="Review available quantities and update stock levels."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Inventory', to: '/seller/inventory' },
          { label: 'Stock' },
        ]}
        actions={
          <Link to="/seller/stock/movements" className="btn btn-secondary btn-sm">Stock movement history</Link>
        }
      />

      <div className="filter-bar">
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
          <input type="checkbox" checked={lowOnly} onChange={e => setLowOnly(e.target.checked)} />
          Show low-stock / out-of-stock products only
        </label>
      </div>

      <div className="table-scroll">
        <table className="wm-table">
          <thead>
            <tr>
              <th>Product / SKU</th>
              <th>Available Qty</th>
              <th>Unit</th>
              <th>Reserved (Demo)</th>
              <th>Stock Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(prod => {
              const isOut = prod.stockQty === 0
              const isLow = !isOut && prod.stockQty <= prod.moq * 5
              return (
                <tr key={prod.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{prod.name}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}><code>{prod.sku}</code></div>
                  </td>
                  <td>
                    {editingId === prod.id ? (
                      <input
                        type="number"
                        min={0}
                        className="field"
                        style={{ width: 90, padding: '6px 8px' }}
                        value={qtyInput}
                        onChange={e => setQtyInput(e.target.value)}
                      />
                    ) : (
                      <strong>{prod.stockQty}</strong>
                    )}
                  </td>
                  <td>{prod.unit}</td>
                  <td>0 {prod.unit}</td>
                  <td>
                    <StatusBadge
                      status={isOut ? 'Out of stock' : isLow ? 'Low stock' : 'In stock'}
                      tone={isOut ? 'error' : isLow ? 'warning' : 'green'}
                    />
                  </td>
                  <td>
                    {editingId === prod.id ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => saveStock(prod.id)}>Save</button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => { setEditingId(prod.id); setQtyInput(String(prod.stockQty)) }}
                      >
                        Update stock
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
