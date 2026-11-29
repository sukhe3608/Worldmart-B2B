// ============================================================
// Buyer Cart — /buyer/cart (Phase 4.5, PDF p.22)
// Handles seller-grouped items + fixed price vs quote-required items
// ============================================================
import { Link, useNavigate } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EmptyState } from '@/components/PortalUI'

export default function CartPage() {
  const navigate = useNavigate()
  const { cart, updateCartQty, removeFromCart } = useMockStore()

  // Group cart items by seller
  const grouped = cart.reduce<Record<string, typeof cart>>((acc, item) => {
    if (!acc[item.sellerId]) acc[item.sellerId] = []
    acc[item.sellerId].push(item)
    return acc
  }, {})

  const fixedItems = cart.filter(c => c.priceType === 'fixed' && c.unitPrice)
  const rfqItems = cart.filter(c => c.priceType === 'rfq')
  const fixedSubtotal = fixedItems.reduce((sum, i) => sum + i.qty * (i.unitPrice ?? 0), 0)

  return (
    <div>
      <PageHeader
        title="My Sourcing Cart"
        subtitle="Items are grouped by seller. Fixed-price items can proceed to checkout; quote-required items route to RFQ."
        breadcrumbs={[{ label: 'Buyer', to: '/buyer' }, { label: 'Cart' }]}
        actions={<Link to="/products" className="btn btn-secondary btn-sm">Continue shopping</Link>}
      />

      {cart.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          message="Browse products and add items for direct order or quotation request."
          action={<Link to="/products" className="btn btn-primary btn-sm">Find products</Link>}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-5)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {Object.entries(grouped).map(([sellerId, items]) => (
              <section key={sellerId} className="card" style={{ padding: 'var(--space-5)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
                  <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>{items[0].sellerName}</h2>
                  <Link to={`/suppliers/${sellerId}`} style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>
                    Supplier profile →
                  </Link>
                </div>

                <div className="table-scroll" style={{ boxShadow: 'none' }}>
                  <table className="wm-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Pricing</th>
                        <th>Line Total</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {items.map(item => (
                        <tr key={item.productId}>
                          <td>
                            <Link to={`/products/${item.productId}`} style={{ fontWeight: 700, color: 'var(--color-heading)' }}>
                              {item.productName}
                            </Link>
                            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                              Stock: {item.stockQty} {item.unit}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <input
                                aria-label={`Quantity for ${item.productName}`}
                                type="number"
                                min={1}
                                className="field"
                                style={{ width: 75, padding: '6px 8px' }}
                                value={item.qty}
                                onChange={e => updateCartQty(item.productId, Number(e.target.value) || 1)}
                              />
                              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{item.unit}</span>
                            </div>
                          </td>
                          <td>
                            {item.priceType === 'fixed' && item.unitPrice
                              ? `${formatINR(item.unitPrice)} / ${item.unit}`
                              : <StatusBadge status="Quote required" tone="brass" />}
                          </td>
                          <td style={{ fontWeight: 700 }}>
                            {item.priceType === 'fixed' && item.unitPrice
                              ? formatINR(item.qty * item.unitPrice)
                              : 'Pending quote'}
                          </td>
                          <td>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => removeFromCart(item.productId)}>
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>

          <aside className="card" style={{ padding: 'var(--space-5)', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Cart Summary</h2>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
              <span>Fixed-price items ({fixedItems.length})</span>
              <strong>{formatINR(fixedSubtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
              <span>Quote-required items</span>
              <strong>{rfqItems.length}</strong>
            </div>
            <hr className="divider" />
            {fixedItems.length > 0 && (
              <button type="button" className="btn btn-primary btn-full" onClick={() => navigate('/buyer/checkout')}>
                Proceed to Checkout ({formatINR(fixedSubtotal)})
              </button>
            )}
            {rfqItems.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => navigate(`/buyer/rfqs/new?product=${encodeURIComponent(rfqItems[0].productName)}`)}
              >
                Request Quotation for RFQ items
              </button>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
