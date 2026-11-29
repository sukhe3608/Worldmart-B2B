// ============================================================
// Purchased Leads — /seller/leads/purchased (Phase 3.13, PDF p.9)
// Purchased lead != converted sale (explicitly distinguished)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import type { LeadFollowUpStatus } from '@/domain/types'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'

const FOLLOW_UP_TONE: Record<LeadFollowUpStatus, 'green' | 'warning' | 'brass' | 'error' | 'muted'> = {
  new: 'brass',
  contacted: 'warning',
  quotation_sent: 'warning',
  converted: 'green',
  not_interested: 'muted',
}

export default function PurchasedLeadsPage() {
  const { purchasedLeads, leads, chats, updateLeadFollowUp } = useMockStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const visible = statusFilter === 'all'
    ? purchasedLeads
    : purchasedLeads.filter(pl => pl.followUpStatus === statusFilter)

  return (
    <div>
      <PageHeader
        title="Purchased Leads"
        subtitle="Leads you have claimed. A purchased lead becomes a sale only after you confirm conversion."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Leads', to: '/seller/leads' },
          { label: 'Purchased' },
        ]}
        actions={<Link to="/seller/leads" className="btn btn-secondary btn-sm">Browse available leads</Link>}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="pl-status" className="sr-only">Filter by follow-up status</label>
          <select id="pl-status" className="field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All follow-up statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="quotation_sent">Quotation Sent</option>
            <option value="converted">Converted</option>
            <option value="not_interested">Not Interested</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No purchased leads"
          message="Claim an available buying lead to unlock buyer details and track follow-ups."
          action={<Link to="/seller/leads" className="btn btn-primary btn-sm">Browse leads</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Lead ID</th>
                <th>Buyer / Business</th>
                <th>Product Requirement</th>
                <th>Purchase Date</th>
                <th>Follow-up Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(pl => {
                const lead = leads.find(l => l.id === pl.leadId)
                const chat = chats.find(c => c.leadId === pl.leadId)
                return (
                  <tr key={pl.leadId}>
                    <td><EntityChip id={pl.leadId} to={`/seller/leads/${pl.leadId}`} /></td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{pl.buyerContact.businessName}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                        {pl.buyerContact.name} · {pl.buyerContact.phone}
                      </div>
                    </td>
                    <td>
                      <div>{lead?.productName ?? 'Requirement'}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                        {lead ? `${lead.quantity} ${lead.unit} · ${lead.deliveryLocation}` : ''}
                      </div>
                    </td>
                    <td>{new Date(pl.purchasedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <StatusBadge
                          status={pl.followUpStatus.replace(/_/g, ' ')}
                          tone={FOLLOW_UP_TONE[pl.followUpStatus]}
                        />
                        <select
                          aria-label={`Update follow-up status for ${pl.leadId}`}
                          className="field"
                          style={{ padding: '4px 8px', fontSize: 'var(--text-xs)', width: 'auto' }}
                          value={pl.followUpStatus}
                          onChange={e => updateLeadFollowUp(pl.leadId, { followUpStatus: e.target.value as LeadFollowUpStatus })}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="quotation_sent">Quotation Sent</option>
                          <option value="converted">Converted</option>
                          <option value="not_interested">Not Interested</option>
                        </select>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <Link to={`/seller/leads/${pl.leadId}`} className="btn btn-primary btn-sm">Open lead</Link>
                        {chat && (
                          <Link to={`/seller/chat/${chat.id}`} className="btn btn-secondary btn-sm">Chat</Link>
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
    </div>
  )
}
