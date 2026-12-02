// ============================================================
// Sign In & Registration Page — /register
// Supports Sign In (credentials) & Create Account (Buyer/Seller/Both)
// Portal Owner Admin is intentionally NOT exposed here.
// ============================================================
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { SunIcon, MoonIcon, ArrowRightIcon } from '@/components/Icons'
import LanguageToggle from '@/components/LanguageToggle'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import './auth.css'

interface FormErrors {
  phone?: string
  email?: string
  password?: string
  terms?: string
  identifier?: string
}

export default function RegisterPage() {
  useDocumentTitle('Sign In & Register')
  const { theme, toggle } = useTheme()
  const { startRegistration, signInWithCredentials, switchRole } = useDemoAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const redirectTo = searchParams.get('redirect') || ''
  const authNotice = searchParams.get('notice') || ''
  const defaultTab = searchParams.get('mode') === 'register' ? 'register' : 'signin'

  const [tab, setTab] = useState<'signin' | 'register'>(defaultTab)

  // Sign-In state
  const [identifier, setIdentifier] = useState('')
  const [signInPwd, setSignInPwd] = useState('')
  const [signInRole, setSignInRole] = useState<'buyer' | 'seller' | 'both'>('buyer')

  // Register state
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [loginMethod, setLoginMethod] = useState<'otp' | 'password'>('otp')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'buyer' | 'seller' | 'both'>('buyer')
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  function getLandingPath(targetRole: 'buyer' | 'seller' | 'both') {
    if (redirectTo && targetRole !== 'seller') return redirectTo
    if (targetRole === 'seller') return '/seller'
    if (targetRole === 'both') return redirectTo || '/buyer'
    return '/buyer'
  }

  function handleSignIn(e: FormEvent) {
    e.preventDefault()
    const nextErrors: FormErrors = {}
    if (!identifier.trim()) {
      nextErrors.identifier = 'Enter your registered mobile number or business email.'
    }
    if (signInPwd.length < 4) {
      nextErrors.password = 'Enter your password (minimum 4 characters for demo).'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})
    signInWithCredentials({ identifier: identifier.trim(), role: signInRole })
    navigate(getLandingPath(signInRole))
  }

  function handleRegister(e: FormEvent) {
    e.preventDefault()
    const nextErrors: FormErrors = {}
    const digits = phone.replace(/\D/g, '')
    if (digits.length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number.'
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (loginMethod === 'password' && password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }
    if (!acceptedTerms) {
      nextErrors.terms = 'Accept the demo terms and privacy notice to continue.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setSubmitting(true)
    window.setTimeout(() => {
      startRegistration({
        phone: phone.trim(),
        email: email.trim(),
        role,
        loginMethod,
      })
      setSubmitting(false)
      const q = redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''
      navigate(`/verify${q}`)
    }, 200)
  }

  function handleQuickDemo(demoRole: 'buyer' | 'seller' | 'both') {
    switchRole(demoRole)
    navigate(getLandingPath(demoRole))
  }

  return (
    <div className="auth-page">
      <a href="#reg-main" className="skip-link">Skip to sign in or registration</a>

      <div className="demo-banner">
        DEMO MODE — Sign-in and registration run locally in browser memory. Do not enter real credentials.
      </div>

      <header className="auth-header">
        <Link to="/" className="auth-logo">World<b>Mart</b></Link>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <LanguageToggle />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={toggle}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunIcon size={14} /> : <MoonIcon size={14} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <Link to="/" className="btn btn-ghost btn-sm">← Marketplace</Link>
        </div>
      </header>

      <main id="reg-main" className="auth-main">
        <div className="auth-card">
          {authNotice && (
            <div className="auth-success-box" role="status" style={{ marginBottom: 'var(--space-4)' }}>
              {authNotice}
            </div>
          )}

          {/* Mode Tabs: Sign In / Create Account */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 'var(--space-4)' }} role="tablist" aria-label="Account access mode">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'signin'}
              className={`btn btn-sm ${tab === 'signin' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1 }}
              onClick={() => { setTab('signin'); setErrors({}) }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              className={`btn btn-sm ${tab === 'register' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1 }}
              onClick={() => { setTab('register'); setErrors({}) }}
            >
              Create Account
            </button>
          </div>

          {tab === 'signin' ? (
            <>
              <h1>Sign in to WorldMart</h1>
              <p className="auth-sub">Enter your Buyer, Seller, or Dual-Role account credentials.</p>

              <form onSubmit={handleSignIn} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div>
                  <label htmlFor="si-id" className="field-label">
                    Mobile number or email <span className="required" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="si-id"
                    className={`field${errors.identifier ? ' field-error' : ''}`}
                    value={identifier}
                    onChange={e => { setIdentifier(e.target.value); setErrors(err => ({ ...err, identifier: undefined })) }}
                    placeholder="ravi.sharma@example.com or +91 98765 43210"
                  />
                  {errors.identifier && <div className="field-error-msg">{errors.identifier}</div>}
                </div>

                <div>
                  <label htmlFor="si-pwd" className="field-label">
                    Password <span className="required" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="si-pwd"
                    type="password"
                    className={`field${errors.password ? ' field-error' : ''}`}
                    value={signInPwd}
                    onChange={e => { setSignInPwd(e.target.value); setErrors(err => ({ ...err, password: undefined })) }}
                    placeholder="Enter password (demo: any 4+ chars)"
                  />
                  {errors.password && <div className="field-error-msg">{errors.password}</div>}
                </div>

                <fieldset style={{ border: 'none' }}>
                  <legend className="field-label">Account type</legend>
                  <div className="role-radio-grid" style={{ marginTop: 4 }}>
                    {([
                      { value: 'buyer', label: 'Buyer', hint: 'Buyer portal only' },
                      { value: 'seller', label: 'Seller', hint: 'Seller portal only' },
                      { value: 'both', label: 'Both', hint: 'Buyer + Seller' },
                    ] as const).map(opt => (
                      <label key={opt.value} className={`role-radio-option${signInRole === opt.value ? ' selected' : ''}`}>
                        <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-heading)' }}>
                          <input
                            type="radio"
                            name="signInRole"
                            value={opt.value}
                            checked={signInRole === opt.value}
                            onChange={() => setSignInRole(opt.value)}
                          />
                          {opt.label}
                        </span>
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', paddingLeft: 20 }}>
                          {opt.hint}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <button type="submit" className="btn btn-primary btn-full">
                  Sign In <ArrowRightIcon size={15} />
                </button>
              </form>
            </>
          ) : (
            <>
              <h1>Create your business account</h1>
              <p className="auth-sub">Register as a Buyer, Seller, or Both. Sellers &amp; Dual-Mode users submit business KYC for Owner Admin verification.</p>

              {Object.keys(errors).length > 0 && (
                <div className="auth-error-summary" role="alert">
                  Please fix the highlighted fields below before continuing.
                </div>
              )}

              <form onSubmit={handleRegister} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div>
                  <label htmlFor="reg-phone" className="field-label">
                    Mobile number <span className="required" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    inputMode="tel"
                    className={`field${errors.phone ? ' field-error' : ''}`}
                    value={phone}
                    onChange={e => { setPhone(e.target.value); setErrors(err => ({ ...err, phone: undefined })) }}
                    placeholder="+91 98765 43210"
                    required
                  />
                  {errors.phone && <div className="field-error-msg">{errors.phone}</div>}
                </div>

                <div>
                  <label htmlFor="reg-email" className="field-label">
                    Business email address <span className="text-muted font-normal">(optional)</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    className={`field${errors.email ? ' field-error' : ''}`}
                    value={email}
                    onChange={e => { setEmail(e.target.value); setErrors(err => ({ ...err, email: undefined })) }}
                    placeholder="name@company.example"
                  />
                  {errors.email && <div className="field-error-msg">{errors.email}</div>}
                </div>

                <fieldset style={{ border: 'none' }}>
                  <legend className="field-label">Preferred sign-in method</legend>
                  <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 4, flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="loginMethod"
                        checked={loginMethod === 'otp'}
                        onChange={() => { setLoginMethod('otp'); setErrors(err => ({ ...err, password: undefined })) }}
                      />
                      Mobile OTP
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'var(--text-sm)', cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="loginMethod"
                        checked={loginMethod === 'password'}
                        onChange={() => setLoginMethod('password')}
                      />
                      Password + OTP
                    </label>
                  </div>
                </fieldset>

                {loginMethod === 'password' && (
                  <div>
                    <label htmlFor="reg-password" className="field-label">
                      Create password <span className="required" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      className={`field${errors.password ? ' field-error' : ''}`}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setErrors(err => ({ ...err, password: undefined })) }}
                      placeholder="Minimum 8 characters"
                      required
                    />
                    {errors.password && <div className="field-error-msg">{errors.password}</div>}
                  </div>
                )}

                <fieldset style={{ border: 'none' }}>
                  <legend className="field-label">
                    Account role <span className="required" aria-hidden="true">*</span>
                  </legend>
                  <div className="role-radio-grid" style={{ marginTop: 4 }}>
                    {([
                      { value: 'buyer', label: 'Buyer', hint: 'Buyer portal only' },
                      { value: 'seller', label: 'Seller', hint: 'Seller + KYC' },
                      { value: 'both', label: 'Both', hint: 'Dual + KYC' },
                    ] as const).map(opt => (
                      <label
                        key={opt.value}
                        className={`role-radio-option${role === opt.value ? ' selected' : ''}`}
                      >
                        <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-heading)' }}>
                          <input
                            type="radio"
                            name="accountRole"
                            value={opt.value}
                            checked={role === opt.value}
                            onChange={() => setRole(opt.value)}
                          />
                          {opt.label}
                        </span>
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', paddingLeft: 20 }}>
                          {opt.hint}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 'var(--text-xs)', color: 'var(--color-body)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={e => { setAcceptedTerms(e.target.checked); setErrors(err => ({ ...err, terms: undefined })) }}
                      style={{ marginTop: 2 }}
                    />
                    <span>
                      I agree to the{' '}
                      <Link to="/terms" style={{ color: 'var(--color-green)', fontWeight: 700 }}>Terms &amp; Conditions</Link>
                      {' '}and{' '}
                      <Link to="/privacy" style={{ color: 'var(--color-green)', fontWeight: 700 }}>Privacy Policy</Link>
                      {' '}(demo placeholder).
                    </span>
                  </label>
                  {errors.terms && <div className="field-error-msg">{errors.terms}</div>}
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? 'Preparing OTP…' : <>Register &amp; Verify Mobile <ArrowRightIcon size={15} /></>}
                </button>
              </form>
            </>
          )}

          <hr className="divider" />

          <div>
            <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 }}>
              Quick sign in with demo user account
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickDemo('buyer')}>
                Buyer
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickDemo('seller')}>
                Seller
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleQuickDemo('both')}>
                Both
              </button>
            </div>

            <div style={{ marginTop: 'var(--space-4)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
              <span>Project / Portal Owner?</span>
              <Link to="/admin" style={{ color: 'var(--color-green)', fontWeight: 700 }}>
                Owner Admin Sign In →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
