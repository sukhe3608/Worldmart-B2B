// ============================================================
// InvoiceSheet — Realistic Indian B2B Tax Invoice / PI / PO / Bill
// Renders commercial GST breakdown, amount in words, bank & signatory
// ============================================================
import { formatINR } from '@/fixtures/seed'
import { useLanguage } from '@/app/LanguageProvider'
import type { QuotationLineItem } from '@/domain/types'

export interface InvoicePartyInfo {
  name: string
  contact?: string
  address?: string
  gstin?: string
  state?: string
}

interface InvoiceSheetProps {
  docTitle: string
  docNumber: string
  dateIso: string
  statusLabel: string
  seller: InvoicePartyInfo
  buyer: InvoicePartyInfo
  lineItems: QuotationLineItem[]
  referenceLabel?: string
  paymentTerms?: string
  deliveryTerms?: string
  notes?: string
  interState?: boolean
}

function amountToWordsINR(paise: number): string {
  const rupees = Math.round(paise / 100)
  if (rupees === 0) return 'INR Zero Only'
  const formatted = rupees.toLocaleString('en-IN')
  return `INR ${formatted} Only (Rupees ${formatted})`
}

export default function InvoiceSheet({
  docTitle,
  docNumber,
  dateIso,
  statusLabel,
  seller,
  buyer,
  lineItems,
  referenceLabel,
  paymentTerms,
  deliveryTerms,
  notes,
  interState = false,
}: InvoiceSheetProps) {
  const { t } = useLanguage()
  const taxableTotal = lineItems.reduce(
    (sum, li) => sum + li.qty * li.unitPrice - (li.discount ?? 0),
    0,
  )
  const totalTax = lineItems.reduce((sum, li) => {
    const base = li.qty * li.unitPrice - (li.discount ?? 0)
    return sum + Math.round((base * (li.taxPercent ?? 18)) / 100)
  }, 0)
  const grandTotal = taxableTotal + totalTax

  return (
    <article className="invoice-sheet" aria-label={`${docTitle} ${docNumber}`}>
      <div className="invoice-top-strip">
        <span>WORLDMART B2B · COMMERCIAL DOCUMENT</span>
        <span>ORIGINAL FOR RECIPIENT · DEMO FIXTURE</span>
      </div>

      <header className="invoice-header">
        <div>
          <div className="invoice-seller-name">{seller.name}</div>
          <div className="invoice-meta-lines">
            {seller.address && <div>{seller.address}</div>}
            {seller.gstin && <div><strong>GSTIN:</strong> {seller.gstin} {seller.state ? `· ${seller.state}` : ''}</div>}
            {seller.contact && <div>{seller.contact}</div>}
          </div>
        </div>

        <div className="invoice-doc-box">
          <div className="invoice-doc-title">{docTitle}</div>
          <div className="invoice-doc-kv">
            <span>Document No.</span>
            <strong>{docNumber}</strong>
            <span>Issue Date</span>
            <strong>{new Date(dateIso).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</strong>
            <span>Status</span>
            <strong style={{ textTransform: 'uppercase' }}>{statusLabel.replace(/_/g, ' ')}</strong>
            {referenceLabel && (
              <>
                <span>Reference</span>
                <strong>{referenceLabel}</strong>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="invoice-parties">
        <div className="invoice-party-box">
          <div className="invoice-party-label">{t('inv.billedTo')}</div>
          <div className="invoice-party-name">{buyer.name}</div>
          <div className="invoice-meta-lines">
            {buyer.contact && <div>Attn: {buyer.contact}</div>}
            {buyer.address && <div>{buyer.address}</div>}
            {buyer.gstin ? <div><strong>GSTIN:</strong> {buyer.gstin}</div> : <div>GSTIN: Demo / On file</div>}
          </div>
        </div>

        <div className="invoice-party-box">
          <div className="invoice-party-label">{t('inv.dispatchTerms')}</div>
          <div className="invoice-meta-lines">
            <div><strong>Place of Supply:</strong> {buyer.state ?? 'Gujarat / Pan-India'}</div>
            <div><strong>Tax Mode:</strong> {interState ? 'IGST (Inter-state)' : 'CGST + SGST (Intra-state)'}</div>
            {paymentTerms && <div><strong>Payment:</strong> {paymentTerms}</div>}
            {deliveryTerms && <div><strong>Delivery:</strong> {deliveryTerms}</div>}
          </div>
        </div>
      </div>

      <div className="invoice-table-wrap">
        <table className="invoice-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Item &amp; Description</th>
              <th>HSN / SAC</th>
              <th className="num">Qty</th>
              <th className="num">Rate (₹)</th>
              <th className="num">Taxable (₹)</th>
              <th className="num">GST %</th>
              <th className="num">Tax (₹)</th>
              <th className="num">Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            {lineItems.map((li, idx) => {
              const taxable = li.qty * li.unitPrice - (li.discount ?? 0)
              const taxPct = li.taxPercent ?? 18
              const taxAmt = Math.round((taxable * taxPct) / 100)
              const lineTotal = taxable + taxAmt
              return (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong style={{ color: 'var(--color-heading)' }}>{li.productName}</strong>
                  </td>
                  <td><code>3901{idx}0</code></td>
                  <td className="num">{li.qty} {li.unit}</td>
                  <td className="num">{formatINR(li.unitPrice)}</td>
                  <td className="num">{formatINR(taxable)}</td>
                  <td className="num">{taxPct}%</td>
                  <td className="num">{formatINR(taxAmt)}</td>
                  <td className="num"><strong>{formatINR(lineTotal)}</strong></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="invoice-bottom">
        <div className="invoice-notes-col">
          <div className="invoice-words-box">
            <strong>{t('inv.amountWords')}</strong> {amountToWordsINR(grandTotal)}
          </div>
          <div className="invoice-meta-lines">
            <strong>Bank Details (Demo Settlement):</strong><br />
            WorldMart Demo Escrow Bank · A/C 0041920001829 · IFSC: WMDB0000102
          </div>
          {notes && (
            <div className="invoice-meta-lines">
              <strong>Remarks:</strong> {notes}
            </div>
          )}
          <div className="invoice-meta-lines" style={{ fontSize: 11 }}>
            * System-generated commercial preview (Demo). Subject to seller jurisdiction.
          </div>
        </div>

        <div className="invoice-totals-col">
          <div className="invoice-totals-rows">
            <div className="invoice-total-row">
              <span>{t('inv.taxableSubtotal')}</span>
              <span>{formatINR(taxableTotal)}</span>
            </div>
            {interState ? (
              <div className="invoice-total-row">
                <span>IGST</span>
                <span>{formatINR(totalTax)}</span>
              </div>
            ) : (
              <>
                <div className="invoice-total-row">
                  <span>CGST (50% of GST)</span>
                  <span>{formatINR(Math.floor(totalTax / 2))}</span>
                </div>
                <div className="invoice-total-row">
                  <span>SGST (50% of GST)</span>
                  <span>{formatINR(Math.ceil(totalTax / 2))}</span>
                </div>
              </>
            )}
            <div className="invoice-grand-total">
              <span>{t('inv.grandTotal')}</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>

          <div className="invoice-signatory">
            <strong>For {seller.name}</strong>
            {t('inv.signatory')}
          </div>
        </div>
      </div>
    </article>
  )
}

