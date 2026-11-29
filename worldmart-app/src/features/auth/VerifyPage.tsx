// ============================================================
// OTP Verification Page — /verify (Phase 2.2, PDF p.2)
// Includes valid, invalid, expired OTP & resend states
// ============================================================
import { useState, useEffect, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTheme } from '@/app/ThemeProvider'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import { SunIcon, MoonIcon, CheckCircleIcon } from '@/components/Icons'
import './auth.css'

export default function VerifyPage() {
  const { theme, toggle } = useTheme()
  const { pendingReg, completeVerification } = useDemoAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectTo = searchParams.get('redirect') || ''

  const phone = pendingReg?.phone || '+91 98765 43210'
  const email = pendingReg?.email || ''

  const [otp, setOtp] = useState('')
  const [otpError, setOtpError] = useState<string | null>(null)
  const [otpExpired, setOtpExpired] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [mobileVerified, setMobileVerified] = useState(Boolean(pendingReg?.mobileVerified))

  const [emailCode, setEmailCode] = useState('')
  const [emailVerified, setEmailVerified] = useState(Boolean(pendingReg?.emailVerified))
  const [emailError, setEmailError] = useState<string | null>(null)

  useEffect(() => {
    if (resendCooldown <= 0) return
    const t = window.setTimeout(() => setResendCooldown(c => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [resendCooldown])

  function handleVerifyMobile(e: FormEvent) {
    e.preventDefault()
    const code = otp.trim()
    setStatusMessage(null)

    if (!/^\d{6}$/.test(code)) {
      setOtpError('Enter the 6-digit numeric OTP.')
      return
    }
    if (code === '999999' || otpExpired) {
      setOtpExpired(true)
      setOtpError('This OTP has expired. Request a new OTP using Resend.')
      return
    }
    if (code === '000000') {
      setOtpError('Invalid OTP. Please check the code and try again.')
      return
    }

    setOtpError(null)
    setMobileVerified(true)
    completeVerification({ mobileVerified: true })
    setStatusMessage('Mobile number verified (demo). You can now complete your business profile.')
  }

  function handleResend() {
    setOtpExpired(false)
    setOtpError(null)
    setOtp('')
    setResendCooldown(30)
    setStatusMessage(`Demo OTP resent to ${phone}. Use 123456 to verify, 000000 for invalid, 999999 for expired.`)
  }

  function handleVerifyEmail(e: FormEvent) {
    e.preventDefault()
    if (emailCode.trim().length < 4) {
      setEmailError('Enter the demo email code (e.g. 1234).')
      return
    }
    setEmailError(null)
    setEmailVerified(true)
    completeVerification({ emailVerified: true })
    setStatusMessage('Email marked verified (demo).')
  }

  return (
    <div className="auth-page">
      <a href="#verify-main" className="skip-link">Skip to verification</a>

      <div className="demo-banner">
        DEMO OTP — Use <strong>123456</strong> (success), <strong>000000</strong> (invalid), or <strong>999999</strong> (expired).
      </div>

      <header className="auth-header">
        <Link to="/" className="auth-logo">World<b>Mart</b></Link>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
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
          <Link to="/register" className="btn btn-ghost btn-sm">← Back</Link>
        </div>
      </header>

      <main id="verify-main" className="auth-main">
        <div className="auth-card">
          <h1>Verify your contact details</h1>
          <p className="auth-sub">
            Enter the 6-digit demo OTP sent to <strong>{phone}</strong>.
          </p>

          {statusMessage && (
            <div className="auth-success-box" role="status" aria-live="polite">
              {statusMessage}
            </div>
          )}

          {mobileVerified ? (
            <div style={{ padding: 'var(--space-4)', background: 'var(--color-green-soft)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-5)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-green)', fontWeight: 700, marginBottom: 6 }}>
                <CheckCircleIcon size={18} /> Mobile verified (demo)
              </div>
              <p style={{ fontSize: 'var(--text-sm)', margin: '0 0 var(--space-3)' }}>
                {pendingReg?.role === 'buyer'
                  ? 'Your Buyer account is active. Continue shopping or head to your Buyer Portal.'
                  : 'Sellers & Dual-Mode accounts must complete Business Profile & KYC documents for Portal Owner verification.'}
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                {pendingReg?.role === 'buyer' ? (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate(redirectTo || '/buyer')}>
                    {redirectTo ? 'Continue to Shopping →' : 'Open Buyer Portal →'}
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/account/business')}>
                    Complete Business Profile &amp; KYC →
                  </button>
                )}
                <Link to="/account" className="btn btn-secondary btn-sm">Open Account Hub</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleVerifyMobile} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <label htmlFor="otp-input" className="field-label">
                  6-digit Mobile OTP <span className="required" aria-hidden="true">*</span>
                </label>
                <input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className={`field${otpError ? ' field-error' : ''}`}
                  value={otp}
                  onChange={e => { setOtp(e.target.value.replace(/\D/g, '')); setOtpError(null) }}
                  placeholder="Enter 123456"
                  aria-invalid={Boolean(otpError)}
                  aria-describedby={otpError ? 'otp-err' : 'otp-hint'}
                  style={{ letterSpacing: '4px', fontWeight: 700, fontSize: 'var(--text-lg)' }}
                />
                <div id="otp-hint" className="field-hint">
                  Test codes: <code>123456</code> valid · <code>000000</code> invalid · <code>999999</code> expired
                </div>
                {otpError && <div id="otp-err" className="field-error-msg" role="alert">{otpError}</div>}
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Verify mobile by OTP
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={resendCooldown > 0}
                  onClick={handleResend}
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          {email && (
            <>
              <hr className="divider" />
              <section aria-label="Optional email verification">
                <h2 style={{ fontSize: 'var(--text-md)', margin: '0 0 4px' }}>Email verification (optional)</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', margin: '0 0 var(--space-3)' }}>
                  Verify <strong>{email}</strong> if email verification is enabled.
                </p>

                {emailVerified ? (
                  <div className="badge badge-green">Email verified (demo)</div>
                ) : (
                  <form onSubmit={handleVerifyEmail} style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <label htmlFor="email-code" className="sr-only">Email verification code</label>
                      <input
                        id="email-code"
                        className={`field${emailError ? ' field-error' : ''}`}
                        value={emailCode}
                        onChange={e => { setEmailCode(e.target.value); setEmailError(null) }}
                        placeholder="Demo code (e.g. 1234)"
                      />
                      {emailError && <div className="field-error-msg">{emailError}</div>}
                    </div>
                    <button type="submit" className="btn btn-secondary">Verify email</button>
                  </form>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
