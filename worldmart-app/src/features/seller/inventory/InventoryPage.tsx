// ============================================================
// Seller Product Listing — /seller/inventory (Phase 3.5, PDF p.6)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import type { ProductStatus } from '@/domain/types'
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const STATUS_TONE: Record<ProductStatus, 'green' | 'warning' | 'error' | 'muted'> = {
  published: 'green',
  draft: 'warning',
  out_of_stock: 'error',
  inactive: 'muted',
}

export default function InventoryPage() {
  useDocumentTitle('Inventory')
  const { products, categories, archiveProduct } = useMockStore()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [archiveId, setArchiveId] = useState<string | null>(null)

  const filtered = products.filter(p => {
    if (catFilter !== 'all' && p.categoryId !== catFilter) return false
    if (statusFilter !== 'all' && p.status !== statusFilter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    }
    return true
  })

  return (
    <div>
      <PageHeader
        title="Product Inventory"
        subtitle="Manage your listed products, pricing, MOQ, stock and publish status."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Inventory' }]}
        actions={
          <>
            <Link to="/seller/stock" className="btn btn-secondary btn-sm">Stock overview</Link>
            <Link to="/seller/catalogues" className="btn btn-secondary btn-sm">Catalogues</Link>
            <Link to="/seller/inventory/new" className="btn btn-primary btn-sm">+ Add product</Link>
          </>
        }
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="inv-search" className="sr-only">Search products</label>
          <input
            id="inv-search"
            className="field"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name or SKU…"
          />
        </div>
        <div>
          <label htmlFor="inv-cat" className="sr-only">Category</label>
          <select id="inv-cat" className="field" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="inv-status" className="sr-only">Status</label>
          <select id="inv-status" className="field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="inactive">Inactive / Archived</option>
          </select>
        </div>
        {(search || catFilter !== 'all' || statusFilter !== 'all') && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setCatFilter('all'); setStatusFilter('all') }}>
            Reset
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No products match your filters"
          message="Adjust your search/filters or add a new product to your inventory."
          action={<Link to="/seller/inventory/new" className="btn btn-primary btn-sm">+ Add product</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>SKU</th>
                <th>Price / Mode</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="wm-list-enter">
              {filtered.map(prod => {
                const catName = categories.find(c => c.id === prod.categoryId)?.name ?? prod.categoryId
                return (
                  <tr key={prod.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{prod.name}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                        {prod.id} · MOQ {prod.moq} {prod.unit}
                      </div>
                    </td>
                    <td>{catName}</td>
                    <td><code>{prod.sku}</code></td>
                    <td>
                      {prod.priceType === 'fixed' && prod.price
                        ? <strong>{formatINR(prod.price)} / {prod.unit}</strong>
                        : <span className="badge badge-brass">Request Quotation</span>}
                    </td>
                    <td>{prod.stockQty} {prod.unit}</td>
                    <td>
                      <StatusBadge
                        status={prod.status.replace(/_/g, ' ')}
                        tone={STATUS_TONE[prod.status]}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/seller/inventory/${prod.id}`} className="btn btn-secondary btn-sm">View / Edit</Link>
                        {prod.status !== 'inactive' && (
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setArchiveId(prod.id)}>
                            Archive
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveId)}
        title="Archive this product?"
        message="Archived products move to Inactive status and are hidden from buyer search in this demo."
        confirmLabel="Archive product"
        danger
        onCancel={() => setArchiveId(null)}
        onConfirm={() => {
          if (archiveId) archiveProduct(archiveId)
          setArchiveId(null)
        }}
      />
    </div>
  )
}
