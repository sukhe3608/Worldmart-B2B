// ============================================================
// Seller Wallet Overview — /seller/wallet (Phase 3.2, PDF p.5)
// ============================================================
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function WalletPage() {
  useDocumentTitle('Wallet')
  const { wallet, walletTransactions } = useMockStore()
  const belowThreshold = wallet.balance < wallet.thresholdAmount

  return (
    <div>
      <PageHeader
        title="Seller Wallet"
        subtitle="Manage your lead credits balance and track wallet transactions."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Wallet' }]}
        actions={
          <>
            <Link to="/seller/wallet/transactions" className="btn btn-secondary btn-sm">View all transactions</Link>
            <Link to="/seller/wallet/add" className="btn btn-primary btn-sm">+ Add funds</Link>
          </>
        }
      />

      {belowThreshold && (
        <div className="auth-error-summary" role="alert" style={{ marginBottom: 'var(--space-5)' }}>
          Wallet balance is below the illustrative {formatINR(wallet.thresholdAmount)} threshold. Add demo funds before claiming new leads.
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Available Balance</div>
          <div className="kpi-value" style={{ color: 'var(--color-green)' }}>{formatINR(wallet.balance)}</div>
          <div className="kpi-sub">Usable for lead claims (demo)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Pending Amount</div>
          <div className="kpi-value">{formatINR(wallet.pendingDebits)}</div>
          <div className="kpi-sub">In-flight holds (demo)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Minimum Threshold Indicator</div>
          <div className="kpi-value">{formatINR(wallet.thresholdAmount)}</div>
          <div className="kpi-sub">
            <StatusBadge
              status={belowThreshold ? 'Below threshold' : 'Healthy'}
              tone={belowThreshold ? 'warning' : 'green'}
            />{' '}
            · Illustrative rule (unconfirmed)
          </div>
        </div>
      </div>

      <section className="card" style={{ padding: 'var(--space-5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Recent Wallet Movements</h2>
          <Link to="/seller/wallet/transactions" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>
            Full ledger ({walletTransactions.length}) →
          </Link>
        </div>

        <div className="table-scroll" style={{ boxShadow: 'none' }}>
          <table className="wm-table">
            <thead>
              <tr>
                <th>Txn ID</th>
                <th>Date</th>
                <th>Description</th>
                <th>Reference</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Closing Balance</th>
              </tr>
            </thead>
            <tbody>
              {walletTransactions.slice(0, 6).map(tx => {
                const isDebit = tx.type === 'debit'
                return (
                  <tr key={tx.id}>
                    <td><code>{tx.id}</code></td>
                    <td>{new Date(tx.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td>{tx.description}</td>
                    <td>
                      {tx.reference.startsWith('LD-')
                        ? <EntityChip id={tx.reference} to={`/seller/leads/${tx.reference}`} />
                        : <code>{tx.reference}</code>}
                    </td>
                    <td>{isDebit ? 'Debit' : 'Credit'}</td>
                    <td style={{ fontWeight: 700, color: isDebit ? 'var(--color-error)' : 'var(--color-green)' }}>
                      {isDebit ? '−' : '+'}{formatINR(tx.amount)}
                    </td>
                    <td>
                      <StatusBadge
                        status={tx.status}
                        tone={tx.status === 'success' ? 'green' : tx.status === 'failed' ? 'error' : 'warning'}
                      />
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatINR(tx.closingBalance)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
