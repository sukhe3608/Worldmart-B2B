// ============================================================
// Seller Document List — /seller/documents (Phase 3.19, PDF p.12)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import type { DocumentType } from '@/domain/types'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const TYPE_LABEL: Record<DocumentType, string> = {
  proforma_invoice: 'Proforma Invoice (PI)',
  sales_order: 'Sales Order (SO)',
  purchase_order: 'Purchase Order (PO)',
  bill: 'Tax Invoice / Bill',
}

export default function DocumentsPage() {
  useDocumentTitle('Documents')
  const { documents, parties } = useMockStore()
  const [typeFilter, setTypeFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [search, setSearch] = useState('')

  const visible = documents.filter(doc => {
    if (typeFilter !== 'all' && doc.type !== typeFilter) return false
    if (sourceFilter !== 'all' && doc.source !== sourceFilter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      return doc.id.toLowerCase().includes(q) || (doc.leadId ?? '').toLowerCase().includes(q)
    }
    return true
  })

  return (
    <div>
      <PageHeader
        title="Documents & Invoices"
        subtitle="Create and manage Proforma Invoices, Sales Orders, POs and Bills for portal leads or existing partners."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Documents' }]}
        actions={
          <Link to="/seller/documents/new" className="btn btn-primary btn-sm">+ Create document</Link>
        }
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="doc-search" className="sr-only">Search documents</label>
          <input id="doc-search" className="field" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search Doc ID or Lead ID…" />
        </div>
        <div>
          <label htmlFor="doc-type" className="sr-only">Filter by document type</label>
          <select id="doc-type" className="field" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All document types</option>
            <option value="proforma_invoice">Proforma Invoice</option>
            <option value="sales_order">Sales Order</option>
            <option value="bill">Bill / Invoice</option>
            <option value="purchase_order">Purchase Order</option>
          </select>
        </div>
        <div>
          <label htmlFor="doc-src" className="sr-only">Filter by transaction source</label>
          <select id="doc-src" className="field" value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}>
            <option value="all">All sources</option>
            <option value="lead">Portal Lead</option>
            <option value="own_partner">Existing Partner</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No documents found"
          message="Create a Proforma Invoice, Sales Order or Bill from a claimed lead or existing partner."
          action={<Link to="/seller/documents/new" className="btn btn-primary btn-sm">+ Create document</Link>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Document No.</th>
                <th>Type</th>
                <th>Source / Lead ID</th>
                <th>Party</th>
                <th>Date</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(doc => {
                const party = parties.find(p => p.id === doc.partyId || (doc.leadId && p.linkedLeadIds.includes(doc.leadId)))
                const total = doc.lineItems.reduce((sum, li) => {
                  const sub = li.qty * li.unitPrice - (li.discount ?? 0)
                  const tax = Math.round((sub * (li.taxPercent ?? 0)) / 100)
                  return sum + sub + tax
                }, 0)

                return (
                  <tr key={doc.id}>
                    <td><EntityChip id={doc.id} to={`/seller/documents/${doc.id}`} /></td>
                    <td>{TYPE_LABEL[doc.type]}</td>
                    <td>
                      {doc.source === 'lead' && doc.leadId
                        ? <EntityChip id={doc.leadId} label="Lead" to={`/seller/leads/${doc.leadId}`} />
                        : <StatusBadge status="Existing Partner" tone="muted" />}
                    </td>
                    <td>{party?.businessName ?? doc.partyId}</td>
                    <td>{new Date(doc.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td style={{ fontWeight: 700 }}>{formatINR(total)}</td>
                    <td>
                      <StatusBadge
                        status={doc.status}
                        tone={doc.status === 'approved' || doc.status === 'paid' ? 'green' : doc.status === 'rejected' ? 'error' : 'warning'}
                      />
                    </td>
                    <td>
                      <Link to={`/seller/documents/${doc.id}`} className="btn btn-secondary btn-sm">Open</Link>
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
