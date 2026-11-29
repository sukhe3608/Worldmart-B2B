// ============================================================
// Purchase Order Detail — /buyer/purchase-orders/:id (Phase 4.14, PDF p.25)
// ============================================================
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState, ConfirmDialog } from '@/components/PortalUI'

export default function PODetailPage() {
  const { id } = useParams<{ id: string }>()
  const { purchaseOrders, orders } = useMockStore()
  const [cancelled, setCancelled] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)

  const po = purchaseOrders.find(p => p.id === id)
  if (!po) {
    return (
      <EmptyState
        title="Purchase Order not found"
        message={`No PO found with ID ${id}.`}
        action={<Link to="/buyer/purchase-orders" className="btn btn-primary btn-sm">Back to POs</Link>}
      />
    )
  }

  const linkedOrder = orders.find(o => o.poId === po.id)
  const effectiveStatus = cancelled ? 'cancelled' : po.status
  const total = po.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)

  return (
    <div>
      <PageHeader
        title={`Purchase Order ${po.id}`}
        subtitle={`Created ${new Date(po.createdAt).toLocaleDateString('en-IN')} · Seller ${po.sellerId}`}
        breadcrumbs={[
          { label: 'Buyer', to: '/buyer' },
          { label: 'Purchase Orders', to: '/buyer/purchase-orders' },
          { label: po.id },
        ]}
        actions={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>Download / Print</button>
            {linkedOrder && (
              <Link to={`/buyer/orders/${linkedOrder.id}`} className="btn btn-primary btn-sm">
                View resulting order ({linkedOrder.id})
              </Link>
            )}
          </>
        }
      />

      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 820 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <StatusBadge status={effectiveStatus} tone={effectiveStatus === 'acknowledged' ? 'green' : effectiveStatus === 'cancelled' ? 'error' : 'brass'} />
            {po.quotationId && <EntityChip id={po.quotationId} label="Quote" to={`/buyer/quotations/${po.quotationId}`} />}
            {linkedOrder && <EntityChip id={linkedOrder.id} label="Order" to={`/buyer/orders/${linkedOrder.id}`} />}
          </div>
          <strong style={{ fontSize: 'var(--text-lg)', color: 'var(--color-green)' }}>{formatINR(total)}</strong>
        </div>

        <div style={{ fontSize: 'var(--text-sm)', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 'var(--space-4)' }}>
          <div><strong>Delivery Address:</strong> {po.deliveryAddress}</div>
          {po.paymentTerms && <div><strong>Payment Terms:</strong> {po.paymentTerms}</div>}
          {po.notes && <div><strong>Notes:</strong> {po.notes}</div>}
        </div>

        {effectiveStatus === 'sent' && (
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setCancelOpen(true)}>
            Cancel PO (if permitted)
          </button>
        )}
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title={`Cancel PO ${po.id}?`}
        message="This marks the Purchase Order as cancelled in demo mode."
        confirmLabel="Cancel PO"
        danger
        onCancel={() => setCancelOpen(false)}
        onConfirm={() => { setCancelled(true); setCancelOpen(false) }}
      />
    </div>
  )
}
