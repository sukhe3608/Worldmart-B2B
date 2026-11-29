// ============================================================
// Add Funds to Wallet — /seller/wallet/add (Phase 3.3, PDF p.5)
// Mock payment provider — clearly labeled DEMO
// ============================================================
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge } from '@/components/PortalUI'

const PRESET_AMOUNTS = [300, 500, 1000, 2500]
const METHODS = ['UPI (Demo Provider)', 'NetBanking (Demo Provider)', 'Corporate Card (Demo Provider)']

export default function AddFundsPage() {
  const { wallet, addWalletFunds } = useMockStore()
  const [amountRupees, setAmountRupees] = useState('500')
  const [method, setMethod] = useState(METHODS[0])
  const [simulateFail, setSimulateFail] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastAttempt, setLastAttempt] = useState<{ ok: boolean; txId: string; message: string; amount: number } | null>(null)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const val = Number(amountRupees)
    if (!Number.isFinite(val) || val < 100) {
      setError('Enter an amount of at least ₹100.')
      return
    }
    setError(null)
    const paise = Math.round(val * 100)
    const result = addWalletFunds(paise, method, simulateFail)
    setLastAttempt({ ...result, amount: paise })
  }

  return (
    <div>
      <PageHeader
        title="Add Wallet Funds"
        subtitle="Top up your wallet balance for purchasing leads. Demo gateway only — no real money is charged."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Wallet', to: '/seller/wallet' },
          { label: 'Add Funds' },
        ]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'var(--space-5)', maxWidth: 880 }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ marginBottom: 'var(--space-4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge badge-warning">DEMO GATEWAY</span>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              Current balance: <strong style={{ color: 'var(--color-green)' }}>{formatINR(wallet.balance)}</strong>
            </span>
          </div>

          {error && <div className="auth-error-summary" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <label htmlFor="af-amount" className="field-label">Amount to add (INR ₹) <span className="required">*</span></label>
              <input
                id="af-amount"
                type="number"
                min={100}
                step={50}
                className="field"
                value={amountRupees}
                onChange={e => setAmountRupees(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {PRESET_AMOUNTS.map(amt => (
                  <button
                    key={amt}
                    type="button"
                    className={`btn btn-sm ${Number(amountRupees) === amt ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setAmountRupees(String(amt))}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="af-method" className="field-label">Payment method (Demo provider)</label>
              <select id="af-method" className="field" value={method} onChange={e => setMethod(e.target.value)}>
                {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', color: 'var(--color-muted)', cursor: 'pointer' }}>
              <input type="checkbox" checked={simulateFail} onChange={e => setSimulateFail(e.target.checked)} />
              Simulate failed gateway outcome (test retry state)
            </label>

            <button type="submit" className="btn btn-primary">
              Proceed to Demo Payment →
            </button>
          </form>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Payment Status</h2>

          {!lastAttempt ? (
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
              Submit the form to test a mock top-up success or failure outcome. No real card or UPI details are collected.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }} role="status" aria-live="polite">
              <div>
                <StatusBadge
                  status={lastAttempt.ok ? 'Demo Success' : 'Demo Failed'}
                  tone={lastAttempt.ok ? 'green' : 'error'}
                />
              </div>
              <div style={{ fontSize: 'var(--text-sm)' }}>
                <div><strong>Reference:</strong> <code>{lastAttempt.txId}</code></div>
                <div><strong>Amount:</strong> {formatINR(lastAttempt.amount)}</div>
                <p style={{ color: 'var(--color-muted)', marginTop: 6 }}>{lastAttempt.message}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {!lastAttempt.ok && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const retry = addWalletFunds(lastAttempt.amount, method, false)
                      setLastAttempt({ ...retry, amount: lastAttempt.amount })
                    }}
                  >
                    Retry payment (succeed)
                  </button>
                )}
                <Link to="/seller/wallet" className="btn btn-secondary btn-sm">Back to wallet</Link>
                <Link to="/seller/wallet/transactions" className="btn btn-ghost btn-sm">View transactions</Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
