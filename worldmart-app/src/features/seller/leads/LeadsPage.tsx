// ============================================================
// Available Leads — /seller/leads (Phase 3.11, PDF p.9)
// Pre-claim view NEVER exposes buyer contact details
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip, EmptyState, ConfirmDialog } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function LeadsPage() {
  useDocumentTitle('Buyer Leads')
  const { leads, purchasedLeads, categories, wallet, claimLead } = useMockStore()
  const [catFilter, setCatFilter] = useState('all')
  const [locSearch, setLocSearch] = useState('')
  const [claimTargetId, setClaimTargetId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null)

  const purchasedIds = new Set(purchasedLeads.map(p => p.leadId))

  const visible = leads.filter(l => {
    if (catFilter !== 'all' && l.categoryId !== catFilter) return false
    if (locSearch.trim() && !l.deliveryLocation.toLowerCase().includes(locSearch.trim().toLowerCase()) && !l.productName.toLowerCase().includes(locSearch.trim().toLowerCase())) {
      return false
    }
    return true
  })

  const targetLead = claimTargetId ? leads.find(l => l.id === claimTargetId) : null

  function confirmClaim() {
    if (!claimTargetId) return
    const res = claimLead(claimTargetId)
    setFeedback({ ok: res.ok, msg: res.message })
    setClaimTargetId(null)
  }

  return (
    <div>
      <PageHeader
        title="Available Buying Leads"
        subtitle="Pre-claim summaries generated from buyer sourcing activity. Buyer contact details unlock only after claim."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Available Leads' }]}
        actions={
          <>
            <span className="badge badge-green" style={{ padding: '8px 12px', fontSize: 'var(--text-xs)' }}>
              Wallet: {formatINR(wallet.balance)}
            </span>
            <Link to="/seller/leads/purchased" className="btn btn-primary btn-sm">
              Purchased leads ({purchasedLeads.length})
            </Link>
          </>
        }
      />

      {feedback && (
        <div className={feedback.ok ? 'auth-success-box' : 'auth-error-summary'} role="status" aria-live="polite">
          {feedback.msg}
        </div>
      )}

      <div className="filter-bar">
        <div>
          <label htmlFor="ld-search" className="sr-only">Filter by product or location</label>
          <input
            id="ld-search"
            className="field"
            value={locSearch}
            onChange={e => setLocSearch(e.target.value)}
            placeholder="Search product or city…"
          />
        </div>
        <div>
          <label htmlFor="ld-cat" className="sr-only">Filter by category</label>
          <select id="ld-cat" className="field" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No matching leads"
          message="Try clearing filters to view available buying opportunities."
          action={<button type="button" className="btn btn-secondary btn-sm" onClick={() => { setCatFilter('all'); setLocSearch('') }}>Reset filters</button>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Lead ID</th>
                <th>Product &amp; Category</th>
                <th>Requirement</th>
                <th>Buyer Location</th>
                <th>Slots</th>
                <th>Lead Price (Demo)</th>
                <th>Expires</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="wm-list-enter">
              {visible.map(lead => {
                const catName = categories.find(c => c.id === lead.categoryId)?.name ?? lead.categoryId
                const isClaimedByMe = purchasedIds.has(lead.id)
                const remaining = Math.max(0, lead.totalSlots - lead.claimedSlots)
                const isClosed = lead.status === 'closed' || remaining === 0

                return (
                  <tr key={lead.id}>
                    <td><EntityChip id={lead.id} to={`/seller/leads/${lead.id}`} /></td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{lead.productName}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{catName}</div>
                    </td>
                    <td>{lead.quantity} {lead.unit}</td>
                    <td>{lead.deliveryLocation}</td>
                    <td>
                      <StatusBadge
                        status={remaining === 0 ? 'Slots full' : `${remaining}/${lead.totalSlots} open`}
                        tone={remaining === 0 ? 'error' : 'green'}
                      />
                    </td>
                    <td>
                      <strong>{formatINR(lead.price)}</strong>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>illustrative</div>
                    </td>
                    <td>{new Date(lead.expiresAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Link to={`/seller/leads/${lead.id}`} className="btn btn-secondary btn-sm">
                          View summary
                        </Link>
                        {isClaimedByMe ? (
                          <span className="badge badge-green">Purchased</span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={isClosed}
                            onClick={() => setClaimTargetId(lead.id)}
                          >
                            {isClosed ? 'Unavailable' : `Claim (${formatINR(lead.price)})`}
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
        open={Boolean(targetLead)}
        title={targetLead ? `Claim lead ${targetLead.id}?` : 'Claim lead?'}
        message={
          targetLead
            ? `This will deduct ${formatINR(targetLead.price)} (illustrative mock price) from your demo wallet (${formatINR(wallet.balance)}) and unlock permitted buyer contact details.`
            : ''
        }
        confirmLabel="Confirm claim (Demo)"
        onCancel={() => setClaimTargetId(null)}
        onConfirm={confirmClaim}
      />
    </div>
  )
}
