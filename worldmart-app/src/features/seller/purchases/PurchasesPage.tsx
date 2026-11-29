// ============================================================
// Seller Purchases List — /seller/purchases (Phase 3.29, PDF p.17)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function PurchasesPage() {
  useDocumentTitle('Purchases')
  const { purchases } = useMockStore()
  const [search, setSearch] = useState('')

  const visible = purchases.filter(p => {
    if (!search.trim()) return true
    const q = search.trim().toLowerCase()
    return p.supplierName.toLowerCase().includes(q) || p.productName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
  })

  return (
    <div>
      <PageHeader
        title="Purchase Records"
        subtitle="Basic log of goods and supplies purchased from your own suppliers."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Purchases' }]}
        actions={<Link to="/seller/purchases/new" className="btn btn-primary btn-sm">+ Create purchase record</Link>}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="pur-search" className="sr-only">Search purchases</label>
          <input id="pur-search" className="field" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search supplier or product…" />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No purchase records"
          message="Record supplies bought from your vendors."
          action={<Link to="/seller/purchases/new" className="btn btn-primary btn-sm">+ Add purchase</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Purchase ID</th>
                <th>Supplier</th>
                <th>Date</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Purchase Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(pur => (
                <tr key={pur.id}>
                  <td><EntityChip id={pur.id} to={`/seller/purchases/${pur.id}`} /></td>
                  <td>{pur.supplierName}</td>
                  <td>{pur.purchaseDate}</td>
                  <td>{pur.productName}</td>
                  <td>{pur.qty} {pur.unit}</td>
                  <td style={{ fontWeight: 700 }}>{formatINR(pur.totalAmount)}</td>
                  <td><StatusBadge status={pur.status} tone="green" /></td>
                  <td><Link to={`/seller/purchases/${pur.id}`} className="btn btn-secondary btn-sm">Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
