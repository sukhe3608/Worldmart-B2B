// ============================================================
// Business Verification Documents — /account/verification (Phase 2.4, PDF p.2)
// Upload constraints & states per ui.md + security.md
// ============================================================
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import type { VerificationStatus } from '@/domain/types'
import AccountShell from './AccountShell'

const DOC_TYPES = [
  'GST Registration Certificate',
  'Business PAN Card',
  'Certificate of Incorporation / LLP Deed',
  'Udyam / MSME Registration',
  'Business Address Proof',
]

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png']
const MAX_BYTES = 5 * 1024 * 1024

function StatusBadge({ status }: { status: VerificationStatus }) {
  const map: Record<VerificationStatus, { cls: string; dot: string; label: string }> = {
    pending: { cls: 'badge-warning', dot: 'status-dot-warning', label: 'Pending review' },
    verified: { cls: 'badge-green', dot: 'status-dot-green', label: 'Verified (Demo)' },
    rejected: { cls: 'badge-error', dot: 'status-dot-error', label: 'Rejected' },
    more_info_required: { cls: 'badge-brass', dot: 'status-dot-warning', label: 'More info required' },
  }
  const s = map[status]
  return (
    <span className={`badge ${s.cls}`}>
      <span className={`status-dot ${s.dot}`} />
      {s.label}
    </span>
  )
}

export default function VerificationDocsPage() {
  const { currentRole, verificationDocs, addOrReplaceVerificationDoc, setDocStatusDemo } = useDemoAuth()

  const [docType, setDocType] = useState(DOC_TYPES[0])
  const [selectedFile, setSelectedFile] = useState<{ name: string; sizeLabel: string } | null>(null)
  const [replacingId, setReplacingId] = useState<string | null>(null)
  const [simulateFailure, setSimulateFailure] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setUploadError(null)
    setUploadSuccess(null)
    const file = e.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }
    const lower = file.name.toLowerCase()
    if (!ALLOWED_EXTENSIONS.some(ext => lower.endsWith(ext))) {
      setUploadError('Unsupported file type. Allowed formats: PDF, JPG, PNG.')
      setSelectedFile(null)
      return
    }
    if (file.size > MAX_BYTES) {
      setUploadError('File exceeds 5 MB limit (actual limits & scanning are server-owned).')
      setSelectedFile(null)
      return
    }
    const kb = Math.max(1, Math.round(file.size / 1024))
    setSelectedFile({
      name: file.name,
      sizeLabel: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
    })
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setUploadError(null)
    setUploadSuccess(null)

    if (!selectedFile) {
      setUploadError('Select a PDF, JPG, or PNG file first.')
      return
    }
    if (simulateFailure) {
      setUploadError('Simulated upload failure: server rejected file scan or timed out. Your selection is preserved — retry or pick another file.')
      return
    }

    addOrReplaceVerificationDoc(
      {
        docType,
        fileName: selectedFile.name,
        fileSizeLabel: selectedFile.sizeLabel,
        status: 'pending',
        adminRemarks: replacingId ? 'Resubmitted after correction (demo).' : 'Queued for admin review (demo).',
      },
      replacingId ?? undefined,
    )
    setUploadSuccess(replacingId ? 'Document replaced and resubmitted (demo).' : 'Document uploaded for demo review.')
    setSelectedFile(null)
    setReplacingId(null)
  }

  function startReplace(id: string, currentDocType: string) {
    setReplacingId(id)
    setDocType(currentDocType)
    setUploadError(null)
    setUploadSuccess(null)
  }

  if (currentRole === 'buyer') {
    return (
      <AccountShell
        title="Business Documents & Verification"
        subtitle="Seller KYC verification is only required for Seller and Dual-Mode accounts."
      >
        <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 540 }}>
          <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 8 }}>No verification documents needed for Buyer accounts</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
            Only Seller and Dual-Mode (Both) accounts submit business KYC documents for Portal Owner verification.
          </p>
          <Link to="/buyer" className="btn btn-primary btn-sm">Back to Buyer Portal</Link>
        </div>
      </AccountShell>
    )
  }

  return (
    <AccountShell
      title="Business Documents & Verification"
      subtitle="Upload verification documents and track admin review status. Demo only — files stay in browser memory."
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--space-5)', maxWidth: 920 }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>
              {replacingId ? `Replace & Resubmit Document (${replacingId})` : 'Upload Verification Document'}
            </h2>
            {replacingId && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setReplacingId(null)}>
                Cancel replace
              </button>
            )}
          </div>

          {uploadError && (
            <div className="auth-error-summary" role="alert">{uploadError}</div>
          )}
          {uploadSuccess && (
            <div className="auth-success-box" role="status" aria-live="polite">{uploadSuccess}</div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div className="form-grid-2">
              <div>
                <label htmlFor="vd-type" className="field-label">Document type <span className="required">*</span></label>
                <select
                  id="vd-type"
                  className="field"
                  value={docType}
                  onChange={e => setDocType(e.target.value)}
                  disabled={Boolean(replacingId)}
                >
                  {DOC_TYPES.map(dt => <option key={dt} value={dt}>{dt}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="vd-file" className="field-label">
                  Select file <span className="required">*</span>
                </label>
                <input
                  id="vd-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="field"
                  onChange={handleFileChange}
                />
                <div className="field-hint">
                  Allowed: PDF, JPG, PNG · Max 5 MB (server-side checks apply in production)
                </div>
              </div>
            </div>

            {selectedFile && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)' }}>
                <span>
                  Selected: <strong>{selectedFile.name}</strong> ({selectedFile.sizeLabel})
                </span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedFile(null)}>
                  Remove
                </button>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-xs)', color: 'var(--color-muted)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={e => setSimulateFailure(e.target.checked)}
                />
                Simulate upload failure (test error recovery)
              </label>

              <button type="submit" className="btn btn-primary">
                {replacingId ? 'Resubmit document' : 'Upload document'}
              </button>
            </div>
          </form>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-4)' }}>Submitted Documents</h2>

          {verificationDocs.length === 0 ? (
            <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)' }}>No documents uploaded yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {verificationDocs.map(doc => (
                <div
                  key={doc.id}
                  style={{
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-4)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-2)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{doc.docType}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2 }}>
                        File: <code>{doc.fileName}</code> ({doc.fileSizeLabel}) · Submitted {doc.submittedAt}
                      </div>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>

                  {doc.adminRemarks && (
                    <div style={{ fontSize: 'var(--text-xs)', padding: '8px 10px', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-sm)' }}>
                      <strong>Admin remarks:</strong> {doc.adminRemarks}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Demo status test:</span>
                      {(['pending', 'verified', 'more_info_required', 'rejected'] as const).map(st => (
                        <button
                          key={st}
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ padding: '4px 8px', fontSize: 'var(--text-xs)' }}
                          onClick={() =>
                            setDocStatusDemo(
                              doc.id,
                              st,
                              st === 'rejected'
                                ? 'Document unreadable (demo rejection).'
                                : st === 'more_info_required'
                                  ? 'Please upload a clearer full-page copy (demo).'
                                  : st === 'verified'
                                    ? 'Approved in demo.'
                                    : 'Pending review (demo).'
                            )
                          }
                        >
                          {st.replace(/_/g, ' ')}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => startReplace(doc.id, doc.docType)}
                    >
                      {doc.status === 'rejected' || doc.status === 'more_info_required'
                        ? 'Replace & resubmit'
                        : 'Replace document'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AccountShell>
  )
}
