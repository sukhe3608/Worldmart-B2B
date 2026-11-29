// ============================================================
// Business Profile Page — /account/business (Phase 2.3, PDF p.2)
// ============================================================
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useDemoAuth, type BusinessProfileData } from '@/app/DemoAuthProvider'
import { CATEGORIES } from '@/fixtures/seed'
import AccountShell from './AccountShell'

const BUSINESS_TYPES = ['Manufacturer', 'Wholesaler', 'Distributor', 'Trader', 'Retailer', 'Other']
const CONSTITUTIONS = ['Proprietorship', 'Partnership', 'LLP', 'Private Limited', 'Other']

type Errors = Partial<Record<keyof BusinessProfileData, string>>

export default function BusinessProfilePage() {
  const { businessProfile, saveBusinessProfile } = useDemoAuth()
  const [form, setForm] = useState<BusinessProfileData>(businessProfile)
  const [editing, setEditing] = useState(businessProfile.status === 'draft')
  const [errors, setErrors] = useState<Errors>({})
  const [feedback, setFeedback] = useState<string | null>(null)

  function update<K extends keyof BusinessProfileData>(key: K, value: BusinessProfileData[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  function toggleCategory(catId: string) {
    const exists = form.categories.includes(catId)
    const next = exists ? form.categories.filter(id => id !== catId) : [...form.categories, catId]
    update('categories', next)
  }

  function validate(): Errors {
    const e: Errors = {}
    if (!form.legalName.trim()) e.legalName = 'Legal business name is required.'
    if (!form.tradeName.trim()) e.tradeName = 'Trade / display name is required.'
    if (form.gstin.trim() && !/^[0-9A-Z]{15}$/.test(form.gstin.trim().toUpperCase())) {
      e.gstin = 'GSTIN should be 15 alphanumeric characters when provided.'
    }
    if (!form.address.trim()) e.address = 'Street address is required.'
    if (!form.city.trim()) e.city = 'City is required.'
    if (!form.state.trim()) e.state = 'State is required.'
    if (!/^\d{6}$/.test(form.pinCode.trim())) e.pinCode = 'Enter a valid 6-digit PIN code.'
    if (!form.contactName.trim()) e.contactName = 'Contact person name is required.'
    if (form.contactPhone.replace(/\D/g, '').length < 10) e.contactPhone = 'Enter a valid 10-digit contact phone.'
    if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      e.contactEmail = 'Enter a valid email address.'
    }
    if (form.categories.length === 0) e.categories = 'Select at least one business category.'
    return e
  }

  function handleSaveDraft() {
    setErrors({})
    saveBusinessProfile({ ...form, status: 'draft' })
    setForm(prev => ({ ...prev, status: 'draft' }))
    setFeedback('Draft saved in memory (demo). Submit when ready.')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFeedback(null)
      return
    }
    const submitted: BusinessProfileData = { ...form, gstin: form.gstin.trim().toUpperCase(), status: 'submitted' }
    saveBusinessProfile(submitted)
    setForm(submitted)
    setEditing(false)
    setFeedback('Business profile submitted in demo mode. Proceed to document verification next.')
  }

  return (
    <AccountShell
      title="Business Profile"
      subtitle="Capture your business identity, address, contact person and categories."
    >
      <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 860 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span className={`badge ${form.status === 'submitted' ? 'badge-green' : 'badge-warning'}`}>
              <span className={`status-dot ${form.status === 'submitted' ? 'status-dot-green' : 'status-dot-warning'}`} />
              {form.status === 'submitted' ? 'Submitted (Demo)' : 'Draft'}
            </span>
            {form.updatedAt && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                Updated {form.updatedAt.slice(0, 10)}
              </span>
            )}
          </div>

          {!editing && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
              Edit profile
            </button>
          )}
        </div>

        {feedback && (
          <div className="auth-success-box" role="status" aria-live="polite">
            {feedback}{' '}
            <Link to="/account/verification" style={{ fontWeight: 700, color: 'var(--color-green)' }}>
              Go to Verification Docs →
            </Link>
          </div>
        )}

        {Object.keys(errors).length > 0 && (
          <div className="auth-error-summary" role="alert">
            <strong>Please review {Object.keys(errors).length} field(s):</strong>
            <ul style={{ marginTop: 6, paddingLeft: 18, listStyle: 'disc' }}>
              {Object.values(errors).map((msg, i) => <li key={i}>{msg}</li>)}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <section>
            <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Business Identity</h2>
            <div className="form-grid-2">
              <div>
                <label htmlFor="bp-legal" className="field-label">
                  Legal business name <span className="required">*</span>
                </label>
                <input
                  id="bp-legal"
                  className={`field${errors.legalName ? ' field-error' : ''}`}
                  value={form.legalName}
                  onChange={e => update('legalName', e.target.value)}
                  disabled={!editing}
                />
                {errors.legalName && <div className="field-error-msg">{errors.legalName}</div>}
              </div>

              <div>
                <label htmlFor="bp-trade" className="field-label">
                  Trade / display name <span className="required">*</span>
                </label>
                <input
                  id="bp-trade"
                  className={`field${errors.tradeName ? ' field-error' : ''}`}
                  value={form.tradeName}
                  onChange={e => update('tradeName', e.target.value)}
                  disabled={!editing}
                />
                {errors.tradeName && <div className="field-error-msg">{errors.tradeName}</div>}
              </div>

              <div>
                <label htmlFor="bp-type" className="field-label">
                  Business type <span className="required">*</span>
                </label>
                <select
                  id="bp-type"
                  className="field"
                  value={form.businessType}
                  onChange={e => update('businessType', e.target.value)}
                  disabled={!editing}
                >
                  {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="bp-const" className="field-label">
                  Business constitution <span className="required">*</span>
                </label>
                <select
                  id="bp-const"
                  className="field"
                  value={form.constitution}
                  onChange={e => update('constitution', e.target.value)}
                  disabled={!editing}
                >
                  {CONSTITUTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="bp-gstin" className="field-label">
                  GSTIN <span className="text-muted font-normal">(where applicable)</span>
                </label>
                <input
                  id="bp-gstin"
                  className={`field${errors.gstin ? ' field-error' : ''}`}
                  value={form.gstin}
                  onChange={e => update('gstin', e.target.value)}
                  placeholder="e.g. 24AABCP1234F1Z5"
                  maxLength={15}
                  disabled={!editing}
                />
                {errors.gstin && <div className="field-error-msg">{errors.gstin}</div>}
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section>
            <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Business Address</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div>
                <label htmlFor="bp-address" className="field-label">
                  Street / industrial estate address <span className="required">*</span>
                </label>
                <input
                  id="bp-address"
                  className={`field${errors.address ? ' field-error' : ''}`}
                  value={form.address}
                  onChange={e => update('address', e.target.value)}
                  disabled={!editing}
                />
                {errors.address && <div className="field-error-msg">{errors.address}</div>}
              </div>

              <div className="form-grid-2">
                <div>
                  <label htmlFor="bp-city" className="field-label">City <span className="required">*</span></label>
                  <input
                    id="bp-city"
                    className={`field${errors.city ? ' field-error' : ''}`}
                    value={form.city}
                    onChange={e => update('city', e.target.value)}
                    disabled={!editing}
                  />
                  {errors.city && <div className="field-error-msg">{errors.city}</div>}
                </div>

                <div>
                  <label htmlFor="bp-state" className="field-label">State <span className="required">*</span></label>
                  <input
                    id="bp-state"
                    className={`field${errors.state ? ' field-error' : ''}`}
                    value={form.state}
                    onChange={e => update('state', e.target.value)}
                    disabled={!editing}
                  />
                  {errors.state && <div className="field-error-msg">{errors.state}</div>}
                </div>

                <div>
                  <label htmlFor="bp-pin" className="field-label">PIN code <span className="required">*</span></label>
                  <input
                    id="bp-pin"
                    inputMode="numeric"
                    maxLength={6}
                    className={`field${errors.pinCode ? ' field-error' : ''}`}
                    value={form.pinCode}
                    onChange={e => update('pinCode', e.target.value.replace(/\D/g, ''))}
                    disabled={!editing}
                  />
                  {errors.pinCode && <div className="field-error-msg">{errors.pinCode}</div>}
                </div>
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section>
            <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Primary Contact Person</h2>
            <div className="form-grid-2">
              <div>
                <label htmlFor="bp-cname" className="field-label">Full name <span className="required">*</span></label>
                <input
                  id="bp-cname"
                  className={`field${errors.contactName ? ' field-error' : ''}`}
                  value={form.contactName}
                  onChange={e => update('contactName', e.target.value)}
                  disabled={!editing}
                />
                {errors.contactName && <div className="field-error-msg">{errors.contactName}</div>}
              </div>

              <div>
                <label htmlFor="bp-cdesig" className="field-label">Designation</label>
                <input
                  id="bp-cdesig"
                  className="field"
                  value={form.contactDesignation}
                  onChange={e => update('contactDesignation', e.target.value)}
                  disabled={!editing}
                />
              </div>

              <div>
                <label htmlFor="bp-cphone" className="field-label">Phone <span className="required">*</span></label>
                <input
                  id="bp-cphone"
                  type="tel"
                  className={`field${errors.contactPhone ? ' field-error' : ''}`}
                  value={form.contactPhone}
                  onChange={e => update('contactPhone', e.target.value)}
                  disabled={!editing}
                />
                {errors.contactPhone && <div className="field-error-msg">{errors.contactPhone}</div>}
              </div>

              <div>
                <label htmlFor="bp-cemail" className="field-label">Email</label>
                <input
                  id="bp-cemail"
                  type="email"
                  className={`field${errors.contactEmail ? ' field-error' : ''}`}
                  value={form.contactEmail}
                  onChange={e => update('contactEmail', e.target.value)}
                  disabled={!editing}
                />
                {errors.contactEmail && <div className="field-error-msg">{errors.contactEmail}</div>}
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section>
            <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 4 }}>
              Business categories <span className="required">*</span>
            </h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginBottom: 'var(--space-3)' }}>
              Select industries your business deals in (subject to taxonomy confirmation).
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8 }}>
              {CATEGORIES.map(cat => (
                <label
                  key={cat.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: form.categories.includes(cat.id) ? 'var(--color-green-soft)' : 'var(--color-surface)',
                    fontSize: 'var(--text-sm)',
                    cursor: editing ? 'pointer' : 'default',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.categories.includes(cat.id)}
                    onChange={() => toggleCategory(cat.id)}
                    disabled={!editing}
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
            </div>
            {errors.categories && <div className="field-error-msg">{errors.categories}</div>}
          </section>

          {editing && (
            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', paddingTop: 'var(--space-2)' }}>
              <button type="submit" className="btn btn-primary">
                Submit profile
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleSaveDraft}>
                Save draft
              </button>
            </div>
          )}
        </form>
      </div>
    </AccountShell>
  )
}
