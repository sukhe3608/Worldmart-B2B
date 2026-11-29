// ============================================================
// Wallet Transactions — /seller/wallet/transactions (Phase 3.4, PDF p.5)
// ============================================================
import { useState } from 'react'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import type { WalletTransaction } from '@/domain/types'
import { PageHeader, StatusBadge, EntityChip, EmptyState } from '@/components/PortalUI'

export default function TransactionsPage() {
  const { walletTransactions } = useMockStore()
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [searchRef, setSearchRef] = useState('')
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null)

  const filtered = walletTransactions.filter(tx => {
    if (typeFilter !== 'all' && tx.type !== typeFilter) return false
    if (searchRef.trim()) {
      const q = searchRef.trim().toLowerCase()
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.description.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <div>
      <PageHeader
        title="Wallet Transactions"
        subtitle="Complete credit and debit history with closing balances."
        breadcrumbs={[
          { label: 'Seller', to: '/seller' },
          { label: 'Wallet', to: '/seller/wallet' },
          { label: 'Transactions' },
        ]}
      />

      <div className="filter-bar">
        <div>
          <label htmlFor="tx-search" className="sr-only">Search transactions</label>
          <input
            id="tx-search"
            className="field"
            value={searchRef}
            onChange={e => setSearchRef(e.target.value)}
            placeholder="Search ID, reference, reason…"
          />
        </div>
        <div>
          <label htmlFor="tx-type" className="sr-only">Filter by type</label>
          <select id="tx-type" className="field" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All types</option>
            <option value="add_funds">Top-ups</option>
            <option value="debit">Lead debits</option>
            <option value="refund">Refunds</option>
          </select>
        </div>
        {(typeFilter !== 'all' || searchRef) && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => { setTypeFilter('all'); setSearchRef('') }}
          >
            Reset filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching transactions"
          message="Try clearing your search or type filter."
          action={
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setTypeFilter('all'); setSearchRef('') }}>
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Date &amp; Time</th>
                <th>Description / Reason</th>
                <th>Credit / Debit</th>
                <th>Amount</th>
                <th>Reference</th>
                <th>Status</th>
                <th>Closing Balance</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(tx => {
                const isDebit = tx.type === 'debit'
                return (
                  <tr key={tx.id}>
                    <td><code>{tx.id}</code></td>
                    <td>{new Date(tx.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                    <td>{tx.description}</td>
                    <td>{isDebit ? 'Debit' : 'Credit'}</td>
                    <td style={{ fontWeight: 700, color: isDebit ? 'var(--color-error)' : 'var(--color-green)' }}>
                      {isDebit ? '−' : '+'}{formatINR(tx.amount)}
                    </td>
                    <td>
                      {tx.reference.startsWith('LD-')
                        ? <EntityChip id={tx.reference} to={`/seller/leads/${tx.reference}`} />
                        : <code>{tx.reference}</code>}
                    </td>
                    <td>
                      <StatusBadge
                        status={tx.status}
                        tone={tx.status === 'success' ? 'green' : tx.status === 'failed' ? 'error' : 'warning'}
                      />
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatINR(tx.closingBalance)}</td>
                    <td>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedTx(tx)}>
                        Inspect
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedTx && (
        <div className="card" style={{ padding: 'var(--space-5)', marginTop: 'var(--space-5)' }} role="region" aria-label="Transaction details">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Transaction {selectedTx.id}</h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedTx(null)}>Close</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
            <div><strong>Type:</strong> {selectedTx.type}</div>
            <div><strong>Amount:</strong> {formatINR(selectedTx.amount)}</div>
            <div><strong>Reference:</strong> <code>{selectedTx.reference}</code></div>
            <div><strong>Closing Balance:</strong> {formatINR(selectedTx.closingBalance)}</div>
          </div>
        </div>
      )}
    </div>
  )
}
