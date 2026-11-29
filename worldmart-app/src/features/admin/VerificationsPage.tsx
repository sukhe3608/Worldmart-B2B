// ============================================================
// Admin Business Verifications Queue — /admin/verifications (Phase 5.2, PDF p.29)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function VerificationsPage() {
  useDocumentTitle('Business Verifications')
  const { applications } = useMockStore()
  const [statusFilter, setStatusFilter] = useState('all')

  const visible = statusFilter === 'all' ? applications : applications.filter(a => a.status === statusFilter)

  return (
    <div>
      <PageHeader
        title="Business Verifications"
        subtitle="Review buyer and seller business details and submitted KYC documents."
        breadcrumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Verifications' }]}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="av-st" className="sr-only">Filter by verification status</label>
          <select id="av-st" className="field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All applications</option>
            <option value="pending">Pending</option>
            <option value="more_info_required">More Info Required</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No matching applications" message="Adjust filter to inspect other verification records." />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Business Name</th>
                <th>Role</th>
                <th>GSTIN</th>
                <th>Documents</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(app => (
                <tr key={app.id}>
                  <td><EntityChip id={app.id} to={`/admin/verifications/${app.id}`} /></td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{app.businessName}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{app.city}</div>
                  </td>
                  <td>{app.role}</td>
                  <td><code>{app.gstin}</code></td>
                  <td>{app.documents.length} file(s)</td>
                  <td>{app.submittedAt}</td>
                  <td>
                    <StatusBadge
                      status={app.status.replace(/_/g, ' ')}
                      tone={app.status === 'verified' ? 'green' : app.status === 'rejected' ? 'error' : 'warning'}
                    />
                  </td>
                  <td>
                    <Link to={`/admin/verifications/${app.id}`} className="btn btn-primary btn-sm">Review</Link>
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
