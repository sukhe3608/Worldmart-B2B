// ============================================================
// Purchase Detail — /seller/purchases/:id (Phase 3, PDF p.17)
// ============================================================
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EmptyState } from '@/components/PortalUI'

export default function PurchaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { purchases } = useMockStore()
  const purchase = purchases.find(p => p.id === id)

  if (!purchase) {
    return (
      <EmptyState
        title="Purchase record not found"
        message={`No purchase found with ID ${id}.`}
        action={<Link to="/seller/purchases" className="btn btn-primary btn-sm">Back to Purchases</Link>}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title={`Purchase ${purchase.id}`}
        subtitle={`Supplier: ${purchase.supplierName} · Date: ${purchase.purchaseDate}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Purchases', to: '/seller/purchases' },
          { label: purchase.id },
        ]}
      />

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <StatusBadge status={purchase.status} tone="green" />
          <strong style={{ fontSize: 'var(--text-xl)', color: 'var(--color-green)' }}>{formatINR(purchase.totalAmount)}</strong>
        </div>
        <div><strong>Product:</strong> {purchase.productName}</div>
        <div><strong>Quantity:</strong> {purchase.qty} {purchase.unit}</div>
        <div><strong>Unit Price:</strong> {formatINR(purchase.purchasePrice)}</div>
        <div><strong>Tax / Charges:</strong> {formatINR(purchase.taxAmount)}</div>
        <div><strong>Reference Document:</strong> {purchase.referenceDoc ? <code>{purchase.referenceDoc}</code> : 'None attached'}</div>
      </div>
    </div>
  )
}
