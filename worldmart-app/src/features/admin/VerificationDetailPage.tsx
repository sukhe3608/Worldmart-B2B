// ============================================================
// Admin Verification Review — /admin/verifications/:id (Phase 5.3, PDF p.29)
// ============================================================
import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, Timeline } from '@/components/PortalUI'

export default function VerificationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { applications, reviewVerification } = useMockStore()

  const app = applications.find(a => a.id === id)
  const [notes, setNotes] = useState(app?.reviewNotes ?? '')
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [rejectConfirm, setRejectConfirm] = useState(false)

  if (!app) {
    return (
      <EmptyState
        title="Application not found"
        message={`No verification application found with ID ${id}.`}
        action={<Link to="/admin/verifications" className="btn btn-primary btn-sm">Back to Queue</Link>}
      />
    )
  }

  function handleDecision(decision: 'verified' | 'more_info_required') {
    if (!app) return
    if (decision === 'more_info_required' && !notes.trim()) {
      setError('Enter review remarks explaining what additional information is needed.')
      return
    }
    setError(null)
    reviewVerification(app.id, decision, notes.trim() || 'Approved in admin demo.')
    setFeedback(`Application ${app.id} marked ${decision.replace(/_/g, ' ')} (demo audit logged).`)
  }

  return (
    <div>
      <PageHeader
        title={`Verification Review — ${app.businessName}`}
        subtitle={`${app.id} · Role: ${app.role} · ${app.city}`}
        breadcrumbs={[
          { label: 'Admin', to: '/admin' },
          { label: 'Verifications', to: '/admin/verifications' },
          { label: app.id },
        ]}
      />

      {feedback && <div className="auth-success-box" role="status">{feedback}</div>}
      {error && <div className="auth-error-summary" role="alert">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Business Details &amp; Documents</h2>
            <StatusBadge
              status={app.status.replace(/_/g, ' ')}
              tone={app.status === 'verified' ? 'green' : app.status === 'rejected' ? 'error' : 'warning'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
            <div><strong>Legal Name:</strong> {app.businessName}</div>
            <div><strong>Trade Name:</strong> {app.tradeName}</div>
            <div><strong>GSTIN:</strong> <code>{app.gstin}</code></div>
            <div><strong>Location:</strong> {app.city}</div>
            <div><strong>Submitted:</strong> {app.submittedAt}</div>
          </div>

          <h3 style={{ fontSize: 'var(--text-sm)', marginBottom: 8 }}>Submitted Documents</h3>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {app.documents.map((doc, i) => (
              <li key={i} style={{ padding: '8px 12px', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)' }}>
                <strong>{doc.type}:</strong> <code>{doc.name}</code>
              </li>
            ))}
          </ul>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Admin Review &amp; Decision</h2>
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <label htmlFor="vr-notes" className="field-label">Review notes / reason</label>
            <textarea
              id="vr-notes"
              rows={3}
              className="field"
              value={notes}
              onChange={e => { setNotes(e.target.value); setError(null) }}
              placeholder="Document remarks, rejection reason, or missing details..."
            />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 'var(--space-5)' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDecision('verified')}>
              Approve (Demo)
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDecision('more_info_required')}>
              Request more info
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                if (!notes.trim()) {
                  setError('Enter a rejection reason in review notes before rejecting.')
                  return
                }
                setError(null)
                setRejectConfirm(true)
              }}
            >
              Reject with reason
            </button>
          </div>

          <h3 style={{ fontSize: 'var(--text-sm)', marginBottom: 10 }}>Audit Trail</h3>
          <Timeline
            steps={app.auditLog.map(entry => ({
              title: entry.decision,
              meta: `${entry.actor} · ${new Date(entry.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`,
              note: entry.note,
              isIssue: entry.decision.includes('rejected'),
            }))}
          />
        </section>
      </div>

      <ConfirmDialog
        open={rejectConfirm}
        title={`Reject ${app.businessName}?`}
        message={`Rejection reason: "${notes}". This will record the rejection in the demo audit log.`}
        confirmLabel="Confirm reject"
        danger
        onCancel={() => setRejectConfirm(false)}
        onConfirm={() => {
          reviewVerification(app.id, 'rejected', notes.trim())
          setRejectConfirm(false)
          setFeedback(`Application ${app.id} rejected in demo audit log.`)
        }}
      />
    </div>
  )
}
