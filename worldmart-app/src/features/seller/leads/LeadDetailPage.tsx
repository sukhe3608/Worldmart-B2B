// ============================================================
// Lead Details & Follow-up — /seller/leads/:id (Phase 3.12 & 3.14, PDF pp.9–10)
// Strict pre-claim vs post-claim boundary
// ============================================================
import { useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import type { LeadFollowUpStatus } from '@/domain/types'
import { PageHeader, StatusBadge, EntityChip, EmptyState, ConfirmDialog } from '@/components/PortalUI'

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const {
    leads, purchasedLeads, categories, wallet, chats,
    documents, orders, sales, claimLead, updateLeadFollowUp,
  } = useMockStore()

  const lead = leads.find(l => l.id === id)
  const purchased = purchasedLeads.find(pl => pl.leadId === id)

  const [followStatus, setFollowStatus] = useState<LeadFollowUpStatus>(purchased?.followUpStatus ?? 'new')
  const [nextDate, setNextDate] = useState(purchased?.nextFollowUpDate ?? '')
  const [notes, setNotes] = useState(purchased?.notes ?? '')
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [reported, setReported] = useState(false)

  if (!lead) {
    return (
      <EmptyState
        title="Lead not found"
        message={`No buying lead found with ID ${id}.`}
        action={<Link to="/seller/leads" className="btn btn-primary btn-sm">Back to Leads</Link>}
      />
    )
  }

  const catName = categories.find(c => c.id === lead.categoryId)?.name ?? lead.categoryId
  const remainingSlots = Math.max(0, lead.totalSlots - lead.claimedSlots)
  const linkedChat = chats.find(c => c.leadId === lead.id)
  const linkedDocs = documents.filter(d => d.leadId === lead.id)
  const linkedOrders = orders.filter(o => o.leadId === lead.id)
  const linkedSales = sales.filter(s => s.leadId === lead.id)

  function handleClaim() {
    if (!lead) return
    const res = claimLead(lead.id)
    setFeedback({ ok: res.ok, msg: res.message })
  }

  function handleSaveFollowUp(e: FormEvent) {
    e.preventDefault()
    if (!lead) return
    updateLeadFollowUp(lead.id, {
      followUpStatus: followStatus,
      lastContactDate: new Date().toISOString().slice(0, 10),
      nextFollowUpDate: nextDate || undefined,
      notes,
    })
    setFeedback({ ok: true, msg: 'Follow-up details updated locally.' })
  }

  return (
    <div>
      <PageHeader
        title={`Lead ${lead.id} — ${lead.productName}`}
        subtitle={`${catName} · Delivery to ${lead.deliveryLocation}`}
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Leads', to: '/seller/leads' },
          { label: lead.id },
        ]}
        actions={
          purchased ? (
            <>
              {linkedChat && (
                <Link to={`/seller/chat/${linkedChat.id}`} className="btn btn-secondary btn-sm">
                  Open Chat
                </Link>
              )}
              <Link to={`/seller/documents/new?source=lead&leadId=${lead.id}`} className="btn btn-primary btn-sm">
                Create Quotation / PI / SO
              </Link>
            </>
          ) : null
        }
      />

      {feedback && (
        <div className={feedback.ok ? 'auth-success-box' : 'auth-error-summary'} role="status" aria-live="polite">
          {feedback.msg}
        </div>
      )}

      {reported && (
        <div className="auth-success-box" role="status">
          Invalid lead report flagged for admin review (demo). Refund rules require backend confirmation.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-5)' }}>
        {/* Requirement Summary (visible pre-claim and post-claim) */}
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Requirement Summary</h2>
            <StatusBadge
              status={purchased ? 'Claimed by you' : remainingSlots > 0 ? `${remainingSlots} slots open` : 'Slots full'}
              tone={purchased ? 'green' : remainingSlots > 0 ? 'brass' : 'error'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
            <div><strong>Lead ID:</strong> <code>{lead.id}</code></div>
            <div><strong>Product searched:</strong> {lead.productName}</div>
            <div><strong>Quantity:</strong> {lead.quantity} {lead.unit}</div>
            <div><strong>Delivery location:</strong> {lead.deliveryLocation}</div>
            <div><strong>Created:</strong> {new Date(lead.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</div>
            <div><strong>Offer expires:</strong> {new Date(lead.expiresAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</div>
            <div><strong>Lead price (illustrative):</strong> {formatINR(lead.price)}</div>
          </div>

          {!purchased && (
            <div style={{ marginTop: 'var(--space-5)', padding: 'var(--space-4)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', margin: '0 0 var(--space-3)' }}>
                Buyer business name, phone and email remain hidden until this lead is claimed. Wallet balance: <strong>{formatINR(wallet.balance)}</strong>.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-full"
                disabled={remainingSlots === 0 || lead.status === 'closed'}
                onClick={handleClaim}
              >
                {remainingSlots === 0 ? 'No remaining slots' : `Claim Lead for ${formatINR(lead.price)} (Demo)`}
              </button>
            </div>
          )}
        </section>

        {/* Post-Claim Buyer Details & Follow-up OR Locked State */}
        {purchased ? (
          <section className="card" style={{ padding: 'var(--space-5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
              <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Buyer Contact &amp; Follow-up</h2>
              <span className="badge badge-green">Ref {purchased.claimRef}</span>
            </div>

            <div style={{ padding: 'var(--space-3)', background: 'var(--color-green-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
              <div><strong>Business:</strong> {purchased.buyerContact.businessName}</div>
              <div><strong>Contact:</strong> {purchased.buyerContact.name}</div>
              <div><strong>Phone:</strong> {purchased.buyerContact.phone}</div>
              {purchased.buyerContact.email && <div><strong>Email:</strong> {purchased.buyerContact.email}</div>}
            </div>

            <form onSubmit={handleSaveFollowUp} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div className="form-grid-2">
                <div>
                  <label htmlFor="fu-status" className="field-label">Follow-up status</label>
                  <select
                    id="fu-status"
                    className="field"
                    value={followStatus}
                    onChange={e => setFollowStatus(e.target.value as LeadFollowUpStatus)}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quotation_sent">Quotation Sent</option>
                    <option value="converted">Converted</option>
                    <option value="not_interested">Not Interested</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="fu-next" className="field-label">Next follow-up date</label>
                  <input id="fu-next" type="date" className="field" value={nextDate} onChange={e => setNextDate(e.target.value)} />
                </div>
              </div>

              <div>
                <label htmlFor="fu-notes" className="field-label">Seller notes</label>
                <textarea id="fu-notes" rows={3} className="field" value={notes} onChange={e => setNotes(e.target.value)} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <button type="submit" className="btn btn-primary btn-sm">Save follow-up</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReportOpen(true)}>
                  Report invalid lead
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="card" style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-2)' }}>Buyer Contact Locked</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', margin: 0 }}>
              Claim this lead to view the buyer&apos;s permitted contact information, message them, and generate quotations or invoices linked to <code>{lead.id}</code>.
            </p>
          </section>
        )}
      </div>

      {/* Linked Records Traceability (PDF p.32) */}
      {purchased && (
        <section className="card" style={{ padding: 'var(--space-5)', marginTop: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>
            Linked Transaction Records for {lead.id}
          </h2>
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            {linkedChat && <EntityChip id={linkedChat.id} label="Chat" to={`/seller/chat/${linkedChat.id}`} />}
            {linkedDocs.map(d => (
              <EntityChip key={d.id} id={d.id} label="Doc" to={`/seller/documents/${d.id}`} />
            ))}
            {linkedOrders.map(o => (
              <EntityChip key={o.id} id={o.id} label="Order" to={`/seller/orders/${o.id}`} />
            ))}
            {linkedSales.map(s => (
              <EntityChip key={s.id} id={s.id} label="Sale" to={`/seller/sales/${s.id}`} />
            ))}
            {linkedDocs.length === 0 && linkedOrders.length === 0 && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                No documents or orders created yet from this lead.
              </span>
            )}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={reportOpen}
        title="Report this lead as invalid?"
        message="This flags the lead for admin investigation in demo mode."
        confirmLabel="Submit report"
        danger
        onCancel={() => setReportOpen(false)}
        onConfirm={() => { setReported(true); setReportOpen(false) }}
      />
    </div>
  )
}
