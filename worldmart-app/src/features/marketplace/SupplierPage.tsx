// ============================================================
// Supplier Profile — /suppliers/:id (Phase 4.4, PDF p.21)
// ============================================================
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import PublicNav from '@/components/PublicNav'
import PublicFooter from '@/components/PublicFooter'
import { StatusBadge } from '@/components/PortalUI'

const SUPPLIERS: Record<string, { name: string; city: string; type: string; about: string }> = {
  'S-001': {
    name: 'PolyTech Polymers India',
    city: 'Surat, Gujarat',
    type: 'Manufacturer & Wholesaler',
    about: 'Supplier of industrial polymer granules, ERW mild steel pipes, and commercial monitoring kits.',
  },
  'S-002': {
    name: 'SteelCraft Industries',
    city: 'Mumbai, Maharashtra',
    type: 'Manufacturer',
    about: 'Industrial steel pipes, sheets and structural fabrication materials.',
  },
  'S-003': {
    name: 'Electro Systems Co.',
    city: 'Delhi NCR',
    type: 'Distributor',
    about: 'Control panels, CCTV monitoring and industrial automation equipment.',
  },
  'S-004': {
    name: 'Packwell Cartons Pvt Ltd',
    city: 'Pune, Maharashtra',
    type: 'Manufacturer',
    about: 'Custom multi-ply corrugated packaging boxes and industrial shipping cartons.',
  },
  'U-003': {
    name: 'Packwell Cartons Pvt Ltd',
    city: 'Pune, Maharashtra',
    type: 'Manufacturer',
    about: 'Custom multi-ply corrugated packaging boxes and industrial shipping cartons.',
  },
}

export default function SupplierPage() {
  const { id } = useParams<{ id: string }>()
  const { products } = useMockStore()

  const sup = (id && SUPPLIERS[id]) || {
    name: `Supplier ${id}`,
    city: 'India',
    type: 'Business Supplier (Sample)',
    about: 'Illustrative B2B supplier profile.',
  }
  const supProducts = products.filter(p => p.sellerId === id && p.status === 'published')

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-page)' }}>
      <PublicNav />
      <div className="wrap" style={{ paddingBlock: 'var(--space-6)' }}>
        <div className="card" style={{ padding: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <StatusBadge status="Sample Verified Profile (Illustrative)" tone="green" />
              <h1 style={{ fontSize: 'var(--text-2xl)', margin: '8px 0 4px' }}>{sup.name}</h1>
              <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', margin: 0 }}>
                {sup.type} · {sup.city}
              </p>
            </div>
            <Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">Send Enquiry / RFQ</Link>
          </div>
          <p style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>{sup.about}</p>
        </div>

        <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-4)' }}>Products from {sup.name}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 'var(--space-4)' }}>
          {(supProducts.length > 0 ? supProducts : products.slice(0, 2)).map(p => (
            <div key={p.id} className="card" style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link to={`/products/${p.id}`} style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{p.name}</Link>
              <div style={{ fontWeight: 800 }}>
                {p.priceType === 'fixed' && p.price ? `${formatINR(p.price)} / ${p.unit}` : 'Request Quotation'}
              </div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>MOQ: {p.moq} {p.unit}</div>
              <Link to={`/products/${p.id}`} className="btn btn-secondary btn-sm" style={{ marginTop: 'auto' }}>View product</Link>
            </div>
          ))}
        </div>
      </div>
      <PublicFooter />
    </div>
  )
}
