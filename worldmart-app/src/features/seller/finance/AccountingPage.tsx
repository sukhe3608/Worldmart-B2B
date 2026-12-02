// ============================================================
// Seller Accounting — /seller/accounting
// Unified Sales, Purchases, Expenses, Receivables & GST (Demo)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EntityChip } from '@/components/PortalUI'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

interface LedgerEntry {
  id: string
  date: string
  type: 'Sale' | 'Purchase' | 'Expense' | 'Wallet'
  party: string
  description: string
  credit: number
  debit: number
  linkTo: string
}

export default function AccountingPage() {
  useDocumentTitle('Accounting')
  const { sales, purchases, expenses, orders, wallet, walletTransactions } = useMockStore()
  const [tab, setTab] = useState<'ledger' | 'gst' | 'receivables'>('ledger')
  const [typeFilter, setTypeFilter] = useState<'all' | 'Sale' | 'Purchase' | 'Expense' | 'Wallet'>('all')

  const totalSales = sales.reduce((sum, s) => sum + s.agreedAmount, 0)
  const totalPurchases = purchases.reduce((sum, p) => sum + p.totalAmount, 0)
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)
  const netBalance = totalSales - totalPurchases - totalExpenses

  const unpaidOrders = orders.filter(o => o.paymentStatus !== 'success')
  const receivables = unpaidOrders.reduce(
    (sum, o) => sum + o.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0),
    0,
  )

  const outputGst = Math.round(totalSales * 0.18)
  const inputGst = purchases.reduce((sum, p) => sum + p.taxAmount, 0)
  const netGstEstimate = outputGst - inputGst

  const ledger: LedgerEntry[] = [
    ...sales.map(s => ({
      id: s.id,
      date: s.createdAt.slice(0, 10),
      type: 'Sale' as const,
      party: s.buyerId,
      description: `Confirmed sale · Order ${s.orderId}`,
      credit: s.agreedAmount,
      debit: 0,
      linkTo: `/seller/sales/${s.id}`,
    })),
    ...purchases.map(p => ({
      id: p.id,
      date: p.purchaseDate,
      type: 'Purchase' as const,
      party: p.supplierName,
      description: `${p.productName} (${p.qty} ${p.unit})`,
      credit: 0,
      debit: p.totalAmount,
      linkTo: `/seller/purchases/${p.id}`,
    })),
    ...expenses.map(e => ({
      id: e.id,
      date: e.date,
      type: 'Expense' as const,
      party: e.vendor,
      description: `${e.category} · ${e.paymentMethod}`,
      credit: 0,
      debit: e.amount,
      linkTo: '/seller/expenses',
    })),
    ...walletTransactions
      .filter(t => t.status === 'success')
      .map(t => ({
        id: t.id,
        date: t.createdAt.slice(0, 10),
        type: 'Wallet' as const,
        party: 'WorldMart Wallet',
        description: t.description,
        credit: t.type === 'add_funds' || t.type === 'credit' || t.type === 'refund' ? t.amount : 0,
        debit: t.type === 'debit' ? t.amount : 0,
        linkTo: '/seller/wallet/transactions',
      })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  const visibleLedger = typeFilter === 'all' ? ledger : ledger.filter(l => l.type === typeFilter)

  return (
    <div>
      <PageHeader
        title="Accounting & Ledger"
        subtitle="Live summary of sales, purchases, business expenses, receivables, and estimated GST (Demo)."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Accounting' }]}
        actions={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              Print Statement
            </button>
            <Link to="/seller/expenses" className="btn btn-primary btn-sm">+ Record Expense</Link>
          </>
        }
      />

      {/* Financial KPIs */}
      <div className="kpi-grid wm-list-enter">
        <div className="kpi-card">
          <div className="kpi-label">Confirmed Sales</div>
          <div className="kpi-value" style={{ color: 'var(--color-green)' }}>{formatINR(totalSales)}</div>
          <div className="kpi-sub">{sales.length} sales recorded</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Purchases &amp; Expenses</div>
          <div className="kpi-value" style={{ color: 'var(--color-brass)' }}>{formatINR(totalPurchases + totalExpenses)}</div>
          <div className="kpi-sub">{purchases.length} purchases · {expenses.length} expenses</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Net Operating Position</div>
          <div className="kpi-value" style={{ color: netBalance >= 0 ? 'var(--color-green)' : 'var(--color-error)' }}>
            {netBalance < 0 ? `-${formatINR(Math.abs(netBalance))}` : formatINR(netBalance)}
          </div>
          <div className="kpi-sub">Sales minus purchases &amp; expenses</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Pending Receivables</div>
          <div className="kpi-value">{formatINR(receivables)}</div>
          <div className="kpi-sub">{unpaidOrders.length} unpaid orders · Wallet {formatINR(wallet.balance)}</div>
        </div>
      </div>

      {/* Section Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 'var(--space-4)', flexWrap: 'wrap' }} role="tablist" aria-label="Accounting views">
        {([
          { key: 'ledger', label: `Unified Ledger (${ledger.length})` },
          { key: 'gst', label: 'GST Summary (Demo)' },
          { key: 'receivables', label: `Receivables (${unpaidOrders.length})` },
        ] as const).map(t => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`btn btn-sm ${tab === t.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'ledger' && (
        <>
          <div className="filter-bar">
            <label htmlFor="acc-type" className="sr-only">Filter ledger entry type</label>
            <select
              id="acc-type"
              className="field"
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as typeof typeFilter)}
            >
              <option value="all">All entry types</option>
              <option value="Sale">Sales</option>
              <option value="Purchase">Purchases</option>
              <option value="Expense">Expenses</option>
              <option value="Wallet">Wallet</option>
            </select>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
              Showing {visibleLedger.length} entries
            </span>
          </div>

          <div className="table-scroll">
            <table className="wm-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Reference</th>
                  <th>Type</th>
                  <th>Party / Account</th>
                  <th>Description</th>
                  <th>Credit (+)</th>
                  <th>Debit (-)</th>
                </tr>
              </thead>
              <tbody className="wm-list-enter">
                {visibleLedger.map(row => (
                  <tr key={`${row.type}-${row.id}`}>
                    <td>{row.date}</td>
                    <td><EntityChip id={row.id} to={row.linkTo} /></td>
                    <td>
                      <StatusBadge
                        status={row.type}
                        tone={row.type === 'Sale' ? 'green' : row.type === 'Expense' ? 'warning' : 'muted'}
                      />
                    </td>
                    <td>{row.party}</td>
                    <td>{row.description}</td>
                    <td style={{ fontWeight: 700, color: row.credit > 0 ? 'var(--color-green)' : 'var(--color-muted)' }}>
                      {row.credit > 0 ? formatINR(row.credit) : '—'}
                    </td>
                    <td style={{ fontWeight: 700, color: row.debit > 0 ? 'var(--color-error)' : 'var(--color-muted)' }}>
                      {row.debit > 0 ? formatINR(row.debit) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'gst' && (
        <section className="card" style={{ padding: 'var(--space-5)', maxWidth: 680 }}>
          <span className="badge badge-warning" style={{ marginBottom: 10 }}>DEMO GST ESTIMATE — ILLUSTRATIVE ONLY</span>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-4)' }}>Estimated Tax / GST Breakdown (18% Demo Rate)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 'var(--text-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--color-border)' }}>
              <span>Output GST on Confirmed Sales ({formatINR(totalSales)})</span>
              <strong style={{ color: 'var(--color-heading)' }}>{formatINR(outputGst)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--color-border)' }}>
              <span>Input Tax Credit from Recorded Purchases</span>
              <strong style={{ color: 'var(--color-green)' }}>- {formatINR(inputGst)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-base)' }}>
              <strong>Estimated Net GST Position</strong>
              <strong style={{ color: netGstEstimate >= 0 ? 'var(--color-brass)' : 'var(--color-green)' }}>
                {netGstEstimate < 0 ? `Credit ${formatINR(Math.abs(netGstEstimate))}` : formatINR(netGstEstimate)}
              </strong>
            </div>
          </div>
        </section>
      )}

      {tab === 'receivables' && (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Buyer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment Status</th>
              </tr>
            </thead>
            <tbody>
              {unpaidOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-muted)', padding: 'var(--space-5)' }}>
                    All orders are currently marked paid.
                  </td>
                </tr>
              ) : (
                unpaidOrders.map(o => {
                  const amt = o.lineItems.reduce((s, li) => s + li.qty * li.unitPrice, 0)
                  return (
                    <tr key={o.id}>
                      <td><EntityChip id={o.id} to={`/seller/orders/${o.id}`} /></td>
                      <td>{o.buyerId}</td>
                      <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                      <td style={{ fontWeight: 700 }}>{formatINR(amt)}</td>
                      <td><StatusBadge status={o.paymentStatus} tone="warning" /></td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
