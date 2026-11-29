// ============================================================
// Customer Profile — /seller/parties/:id (Phase 3.16, PDF p.8)
// ============================================================
import { useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'

export default function PartyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { parties, orders, sales, chats, updateParty } = useMockStore()

  const party = parties.find(p => p.id === id)
  const [notes, setNotes] = useState(party?.privateNotes ?? '')
  const [saved, setSaved] = useState(false)

  if (!party) {
    return (
      <EmptyState
        title="Customer not found"
        message={`No customer record found for ${id}.`}
        action={<Link to="/seller/parties" className="btn btn-primary btn-sm">Back to Parties</Link>}
      />
    )
  }

  const relatedOrders = orders.filter(o => party.linkedLeadIds.includes(o.leadId ?? ''))
  const relatedSales = sales.filter(s => party.linkedLeadIds.includes(s.leadId ?? ''))
  const relatedChat = chats.find(c => party.linkedLeadIds.includes(c.leadId ?? ''))

  function handleSaveNote(e: FormEvent) {
    e.preventDefault()
    if (!party) return
    updateParty(party.id, { privateNotes: notes })
    setSaved(true)
  }

  return (
    <div>
      <PageHeader
        title={party.businessName}
        subtitle={`Contact: ${party.contactName} · ${party.address ?? 'Location not set'}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Parties', to: '/seller/parties' },
          { label: party.id },
        ]}
        actions={
          <>
            {relatedChat && (
              <Link to={`/seller/chat/${relatedChat.id}`} className="btn btn-secondary btn-sm">Start chat</Link>
            )}
            <Link to="/seller/documents/new?source=own_partner" className="btn btn-primary btn-sm">
              Create document
            </Link>
          </>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Customer Details</h2>
            <StatusBadge
              status={party.source === 'portal' ? 'Portal Customer' : 'Own Customer'}
              tone={party.source === 'portal' ? 'green' : 'muted'}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--text-sm)' }}>
            <div><strong>Phone:</strong> {party.phone ?? 'Not provided'}</div>
            <div><strong>Email:</strong> {party.email ?? 'Not provided'}</div>
            <div><strong>Address:</strong> {party.address ?? 'Not provided'}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <strong>Linked Leads:</strong>
              {party.linkedLeadIds.length > 0
                ? party.linkedLeadIds.map(lid => <EntityChip key={lid} id={lid} to={`/seller/leads/${lid}`} />)
                : <span className="text-muted">None (own partner)</span>}
            </div>
          </div>

          <hr className="divider" />

          <form onSubmit={handleSaveNote} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label htmlFor="pty-notes" className="field-label">Seller&apos;s private notes</label>
            <textarea
              id="pty-notes"
              rows={3}
              className="field"
              value={notes}
              onChange={e => { setNotes(e.target.value); setSaved(false) }}
              placeholder="Private notes are visible only to you (not shared with buyer)..."
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button type="submit" className="btn btn-primary btn-sm">Save note</button>
              {saved && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)' }}>Saved</span>}
            </div>
          </form>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Orders &amp; Sales History</h2>
          {relatedOrders.length === 0 && relatedSales.length === 0 ? (
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              No linked portal orders or sales recorded yet for this party.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {relatedOrders.map(o => (
                <div key={o.id} style={{ padding: 'var(--space-3)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <EntityChip id={o.id} label="Order" to={`/seller/orders/${o.id}`} />
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 4 }}>
                      Status: {o.orderStatus}
                    </div>
                  </div>
                  <Link to={`/seller/orders/${o.id}`} className="btn btn-ghost btn-sm">View →</Link>
                </div>
              ))}
              {relatedSales.map(s => (
                <div key={s.id} style={{ padding: 'var(--space-3)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <EntityChip id={s.id} label="Sale" to={`/seller/sales/${s.id}`} />
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 4 }}>
                      Agreed: {formatINR(s.agreedAmount)}
                    </div>
                  </div>
                  <Link to={`/seller/sales/${s.id}`} className="btn btn-ghost btn-sm">View →</Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
