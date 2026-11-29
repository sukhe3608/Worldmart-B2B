// ============================================================
// Admin Category Management — /admin/categories (Phase 5.4, PDF p.29)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function CategoriesPage() {
  useDocumentTitle('Category Management')
  const { categories, addCategory, updateCategory, toggleCategoryStatus } = useMockStore()
  const [name, setName] = useState('')
  const [parentId, setParentId] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  function handleAdd(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    addCategory({
      name: name.trim(),
      parentId: parentId || undefined,
      description: description.trim() || undefined,
      status: 'active',
      productCount: 0,
    })
    setName('')
    setParentId('')
    setDescription('')
  }

  function saveEdit(id: string) {
    if (editName.trim()) {
      updateCategory(id, { name: editName.trim() })
    }
    setEditingId(null)
  }

  return (
    <div>
      <PageHeader
        title="Category Management"
        subtitle="Maintain the marketplace category tree used in product uploads and discovery. Initial 20-category target is pending confirmation."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Categories' }]}
      />

      {/* Add Category Form */}
      <form onSubmit={handleAdd} className="card" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-5)', maxWidth: 840 }}>
        <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Add Category</h2>
        <div className="form-grid-2" style={{ marginBottom: 'var(--space-3)' }}>
          <div>
            <label htmlFor="cat-name" className="field-label">Category name <span className="required">*</span></label>
            <input id="cat-name" className="field" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="cat-parent" className="field-label">Parent category (optional)</label>
            <select id="cat-parent" className="field" value={parentId} onChange={e => setParentId(e.target.value)}>
              <option value="">None (top-level category)</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginBottom: 'var(--space-3)' }}>
          <label htmlFor="cat-desc" className="field-label">Description</label>
          <input id="cat-desc" className="field" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary btn-sm">+ Add category</button>
      </form>

      <div className="table-scroll">
        <table className="wm-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Category Name</th>
              <th>Parent</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => {
              const parentName = cat.parentId ? categories.find(c => c.id === cat.parentId)?.name : '—'
              return (
                <tr key={cat.id}>
                  <td><code>{cat.id}</code></td>
                  <td>
                    {editingId === cat.id ? (
                      <input
                        aria-label="Edit category name"
                        className="field"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                      />
                    ) : (
                      <strong>{cat.name}</strong>
                    )}
                  </td>
                  <td>{parentName}</td>
                  <td style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{cat.description ?? '—'}</td>
                  <td>
                    <StatusBadge status={cat.status} tone={cat.status === 'active' ? 'green' : 'muted'} />
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {editingId === cat.id ? (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => saveEdit(cat.id)}>Save</button>
                      ) : (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setEditingId(cat.id); setEditName(cat.name) }}>Edit</button>
                      )}
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleCategoryStatus(cat.id)}>
                        {cat.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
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
