// ============================================================
// Catalogue Management — /seller/catalogues (Phase 3.8, PDF p.7)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, ConfirmDialog } from '@/components/PortalUI'

export default function CataloguesPage() {
  const { catalogues, products, createCatalogue, updateCatalogue, deleteCatalogue } = useMockStore()
  const [showNew, setShowNew] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function toggleProduct(id: string) {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    createCatalogue({
      name: name.trim(),
      description: description.trim() || 'Product catalogue',
      productIds: selectedIds,
      status: 'draft',
    })
    setName('')
    setDescription('')
    setSelectedIds([])
    setShowNew(false)
  }

  return (
    <div>
      <PageHeader
        title="Catalogue Management"
        subtitle="Group products into named catalogues and publish them to buyers."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Inventory', to: '/seller/inventory' },
          { label: 'Catalogues' },
        ]}
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowNew(s => !s)}>
            {showNew ? 'Close form' : '+ Create catalogue'}
          </button>
        }
      />

      {showNew && (
        <form onSubmit={handleCreate} className="card" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-5)', maxWidth: 700, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>New Catalogue</h2>
          <div>
            <label htmlFor="catl-name" className="field-label">Catalogue name <span className="required">*</span></label>
            <input id="catl-name" className="field" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="catl-desc" className="field-label">Description</label>
            <textarea id="catl-desc" rows={2} className="field" value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div>
            <div className="field-label">Include products</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 6 }}>
              {products.map(p => (
                <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', padding: '6px 8px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                  <input type="checkbox" checked={selectedIds.includes(p.id)} onChange={() => toggleProduct(p.id)} />
                  <span>{p.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary btn-sm">Save catalogue</button>
          </div>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'var(--space-4)' }}>
        {catalogues.map(cat => (
          <div key={cat.id} className="card" style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>{cat.name}</h2>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{cat.id} · {cat.productIds.length} product(s)</div>
              </div>
              <StatusBadge status={cat.status} tone={cat.status === 'published' ? 'green' : 'warning'} />
            </div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', margin: 0 }}>{cat.description}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => updateCatalogue(cat.id, { status: cat.status === 'published' ? 'draft' : 'published' })}
              >
                {cat.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDeleteId(cat.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete catalogue?"
        message="Deleting a catalogue removes the grouping only; products stay in your inventory."
        confirmLabel="Delete catalogue"
        danger
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteCatalogue(deleteId)
          setDeleteId(null)
        }}
      />
    </div>
  )
}
