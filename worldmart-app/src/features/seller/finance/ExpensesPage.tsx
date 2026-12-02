// ============================================================
// Seller Expenses — /seller/expenses
// Operational business expense recording & reporting (Demo)
// ============================================================
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore, type ExpenseRecord } from '@/app/MockStoreProvider'
import { formatINR } from '@/fixtures/seed'
import { PageHeader, StatusBadge, EmptyState } from '@/components/PortalUI'
import InvoiceSheet from '@/components/InvoiceSheet'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const EXPENSE_CATEGORIES = [
  'Freight & Logistics',
  'Packaging & Supplies',
  'Raw Materials',
  'Warehouse & Utilities',
  'Marketing & Leads',
  'Other',
]

const PAYMENT_METHODS = ['UPI', 'NEFT / Bank Transfer', 'Corporate Card', 'Cash']

export default function ExpensesPage() {
  useDocumentTitle('Expenses')
  const { expenses, addExpense, deleteExpense } = useMockStore()

  const [showForm, setShowForm] = useState(false)
  const [voucherExp, setVoucherExp] = useState<ExpenseRecord | null>(null)
  const [catFilter, setCatFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  // New expense form state
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [amountRs, setAmountRs] = useState('')
  const [vendor, setVendor] = useState('')
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0])
  const [receiptName, setReceiptName] = useState('')
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const totalPaise = expenses.reduce((sum, e) => sum + e.amount, 0)
  const visible = expenses.filter(e => {
    if (catFilter !== 'all' && e.category !== catFilter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      return (
        e.vendor.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        (e.notes ?? '').toLowerCase().includes(q)
      )
    }
    return true
  })

  function handleAddExpense(e: FormEvent) {
    e.preventDefault()
    const rupees = Number(amountRs)
    if (!vendor.trim()) {
      setFormError('Enter the vendor or payee name.')
      return
    }
    if (!Number.isFinite(rupees) || rupees <= 0) {
      setFormError('Enter a valid amount greater than ₹0.')
      return
    }
    setFormError(null)
    const created = addExpense({
      category,
      date,
      amount: Math.round(rupees * 100),
      vendor: vendor.trim(),
      paymentMethod,
      receiptName: receiptName || undefined,
      notes: notes.trim() || undefined,
    })
    setNotice(`Recorded expense ${created.id} (${formatINR(created.amount)}) for ${created.vendor}.`)
    setAmountRs('')
    setVendor('')
    setReceiptName('')
    setNotes('')
    setShowForm(false)
  }

  return (
    <div>
      <PageHeader
        title="Business Expenses"
        subtitle="Record freight, packaging, utility, and operational expenses (synced with Accounting)."
        breadcrumbs={[{ label: 'Seller', to: '/seller' }, { label: 'Expenses' }]}
        actions={
          <>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              Print Register
            </button>
            <Link to="/seller/accounting" className="btn btn-secondary btn-sm">View Accounting →</Link>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => { setShowForm(s => !s); setFormError(null) }}
            >
              {showForm ? 'Close Form' : '+ Record Expense'}
            </button>
          </>
        }
      />

      {notice && (
        <div className="auth-success-box" role="status" style={{ marginBottom: 'var(--space-4)' }}>
          {notice}
        </div>
      )}

      {/* Summary KPIs */}
      <div className="kpi-grid wm-list-enter">
        <div className="kpi-card">
          <div className="kpi-label">Total Recorded Expenses</div>
          <div className="kpi-value" style={{ color: 'var(--color-brass)' }}>{formatINR(totalPaise)}</div>
          <div className="kpi-sub">{expenses.length} entries in demo store</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Freight &amp; Logistics</div>
          <div className="kpi-value">
            {formatINR(expenses.filter(e => e.category === 'Freight & Logistics').reduce((s, e) => s + e.amount, 0))}
          </div>
          <div className="kpi-sub">Dispatch &amp; transport costs</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Packaging &amp; Supplies</div>
          <div className="kpi-value">
            {formatINR(expenses.filter(e => e.category === 'Packaging & Supplies').reduce((s, e) => s + e.amount, 0))}
          </div>
          <div className="kpi-sub">Cartons, bags &amp; materials</div>
        </div>
      </div>

      {/* Add Expense Form */}
      {showForm && (
        <section className="card" style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-5)' }} aria-label="Record new expense">
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-3)' }}>Record New Business Expense</h2>
          {formError && <div className="auth-error-summary" role="alert" style={{ marginBottom: 'var(--space-3)' }}>{formError}</div>}

          <form onSubmit={handleAddExpense} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 'var(--space-3)' }}>
            <div>
              <label htmlFor="exp-cat" className="field-label">Category</label>
              <select id="exp-cat" className="field" value={category} onChange={e => setCategory(e.target.value)}>
                {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="exp-date" className="field-label">Date</label>
              <input id="exp-date" type="date" className="field" value={date} onChange={e => setDate(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="exp-amt" className="field-label">Amount (₹ INR)</label>
              <input id="exp-amt" type="number" min={1} step="0.01" className="field" value={amountRs} onChange={e => setAmountRs(e.target.value)} placeholder="e.g. 2500" required />
            </div>
            <div>
              <label htmlFor="exp-vendor" className="field-label">Vendor / Paid to</label>
              <input id="exp-vendor" className="field" value={vendor} onChange={e => setVendor(e.target.value)} placeholder="e.g. BlueDart Freight" required />
            </div>
            <div>
              <label htmlFor="exp-method" className="field-label">Payment Method</label>
              <select id="exp-method" className="field" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="exp-receipt" className="field-label">Receipt Attachment (Demo)</label>
              <input
                id="exp-receipt"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="field"
                onChange={e => setReceiptName(e.target.files?.[0]?.name ?? '')}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="exp-notes" className="field-label">Notes (optional)</label>
              <input id="exp-notes" className="field" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Invoice reference, order ID, or remarks" />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary btn-sm">Save Expense (Demo)</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </section>
      )}

      {/* Filter Bar */}
      <div className="filter-bar">
        <div style={{ flex: 1, minWidth: 180 }}>
          <label htmlFor="exp-search" className="sr-only">Search expenses</label>
          <input id="exp-search" className="field" style={{ width: '100%' }} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search vendor, category, or notes…" />
        </div>
        <div>
          <label htmlFor="exp-cat-filter" className="sr-only">Filter by category</label>
          <select id="exp-cat-filter" className="field" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="all">All categories</option>
            {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Expenses Table */}
      {visible.length === 0 ? (
        <EmptyState
          title="No matching expenses"
          message="Record a new business expense or clear your filters."
          action={<button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Record Expense</button>}
        />
      ) : (
        <div className="table-scroll">
          <table className="wm-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Category</th>
                <th>Vendor</th>
                <th>Payment</th>
                <th>Receipt</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="wm-list-enter">
              {visible.map(exp => (
                <tr key={exp.id}>
                  <td><code>{exp.id}</code></td>
                  <td>{exp.date}</td>
                  <td><StatusBadge status={exp.category} tone="muted" /></td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>{exp.vendor}</div>
                    {exp.notes && <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{exp.notes}</div>}
                  </td>
                  <td>{exp.paymentMethod}</td>
                  <td>{exp.receiptName ? <code>{exp.receiptName}</code> : '—'}</td>
                  <td style={{ fontWeight: 800, color: 'var(--color-error)' }}>{formatINR(exp.amount)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setVoucherExp(exp)}
                      >
                        Voucher
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          deleteExpense(exp.id)
                          if (voucherExp?.id === exp.id) setVoucherExp(null)
                          setNotice(`Removed expense ${exp.id}.`)
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Realistic Printable Expense Payment Voucher */}
      {voucherExp && (
        <section style={{ marginTop: 'var(--space-6)' }} aria-label="Expense voucher preview">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Expense Payment Voucher · {voucherExp.id}</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
                Print Voucher
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setVoucherExp(null)}>
                Close Preview
              </button>
            </div>
          </div>

          <InvoiceSheet
            docTitle="Expense Voucher"
            docNumber={voucherExp.id}
            dateIso={voucherExp.date}
            statusLabel="paid"
            seller={{
              name: voucherExp.vendor,
              contact: `Payment via ${voucherExp.paymentMethod}`,
            }}
            buyer={{
              name: 'PolyTech Polymers Private Limited',
              address: 'Plot 14, GIDC Industrial Estate, Sachin, Surat, Gujarat – 394230',
              gstin: '24AABCP1234F1Z5',
              state: '24 - Gujarat',
            }}
            lineItems={[
              {
                productId: voucherExp.id,
                productName: `${voucherExp.category}${voucherExp.notes ? ` — ${voucherExp.notes}` : ''}`,
                qty: 1,
                unit: 'Voucher',
                unitPrice: voucherExp.amount,
                taxPercent: 0,
              },
            ]}
            referenceLabel={voucherExp.receiptName ?? voucherExp.id}
            paymentTerms={voucherExp.paymentMethod}
            notes={voucherExp.notes}
          />
        </section>
      )}
    </div>
  )
}

