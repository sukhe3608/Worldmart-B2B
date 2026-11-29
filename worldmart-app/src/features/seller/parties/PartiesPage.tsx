// ============================================================
// Parties (Phonebook / Customer List) — /seller/parties (Phase 3.15, PDF p.8)
// ============================================================
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function PartiesPage() {
  useDocumentTitle('Parties')
  const { parties, addParty } = useMockStore()
  const [search, setSearch] = useState('')
  const [tagFilter, setTagFilter] = useState<'all' | 'portal' | 'own'>('all')
  const [showAdd, setShowAdd] = useState(false)

  const [bizName, setBizName] = useState('')
  const [contactName, setContactName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')

  const visible = parties.filter(p => {
    if (tagFilter !== 'all' && p.source !== tagFilter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      return p.businessName.toLowerCase().includes(q) || p.contactName.toLowerCase().includes(q)
    }
    return true
  })

  function handleAddOwnCustomer(e: FormEvent) {
    e.preventDefault()
    if (!bizName.trim() || !contactName.trim()) return
    addParty({
      sellerId: 'S-001',
      businessName: bizName.trim(),
      contactName: contactName.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      address: address.trim() || undefined,
      source: 'own',
      linkedLeadIds: [],
    })
    setBizName('')
    setContactName('')
    setPhone('')
    setEmail('')
    setAddress('')
    setShowAdd(false)
  }

  return (
    <div>
      <PageHeader
        title="Parties (Customer Phonebook)"
        subtitle="Manage your own customers alongside customers acquired via portal leads."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Parties' }]}
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAdd(s => !s)}>
            {showAdd ? 'Close form' : '+ Add own customer'}
          </button>
        }
      />

      {showAdd && (
        <form onSubmit={handleAddOwnCustomer} className="card" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-5)', maxWidth: 740, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Add Own Customer (No Portal Lead)</h2>
          <div className="form-grid-2">
            <div>
              <label htmlFor="pt-biz" className="field-label">Business name <span className="required">*</span></label>
              <input id="pt-biz" className="field" value={bizName} onChange={e => setBizName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="pt-contact" className="field-label">Contact person <span className="required">*</span></label>
              <input id="pt-contact" className="field" value={contactName} onChange={e => setContactName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="pt-phone" className="field-label">Phone</label>
              <input id="pt-phone" type="tel" className="field" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <div>
              <label htmlFor="pt-email" className="field-label">Email</label>
              <input id="pt-email" type="email" className="field" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="pt-addr" className="field-label">City / Address</label>
            <input id="pt-addr" className="field" value={address} onChange={e => setAddress(e.target.value)} />
          </div>
          <div>
            <button type="submit" className="btn btn-primary btn-sm">Save customer</button>
          </div>
        </form>
      )}

      <div className="filter-bar">
        <div>
          <label htmlFor="pty-search" className="sr-only">Search customers</label>
          <input id="pty-search" className="field" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search business or contact…" />
        </div>
        <div>
          <label htmlFor="pty-tag" className="sr-only">Filter by customer tag</label>
          <select id="pty-tag" className="field" value={tagFilter} onChange={e => setTagFilter(e.target.value as 'all' | 'portal' | 'own')}>
            <option value="all">All sources</option>
            <option value="portal">Portal Customer</option>
            <option value="own">Own Customer</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No customers found"
          message="Add an existing partner or claim a portal lead to populate your customer phonebook."
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Business / Contact</th>
                <th>Source Tag</th>
                <th>Contact Details</th>
                <th>Linked Leads</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(pty => (
                <tr key={pty.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{pty.businessName}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{pty.contactName}</div>
                  </td>
                  <td>
                    <StatusBadge
                      status={pty.source === 'portal' ? 'Portal Customer' : 'Own Customer'}
                      tone={pty.source === 'portal' ? 'green' : 'muted'}
                    />
                  </td>
                  <td>
                    <div>{pty.phone ?? '—'}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{pty.email ?? ''}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {pty.linkedLeadIds.length > 0
                        ? pty.linkedLeadIds.map(lid => <EntityChip key={lid} id={lid} to={`/seller/leads/${lid}`} />)
                        : <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>None (own partner)</span>}
                    </div>
                  </td>
                  <td>
                    <Link to={`/seller/parties/${pty.id}`} className="btn btn-secondary btn-sm">
                      Open profile
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
