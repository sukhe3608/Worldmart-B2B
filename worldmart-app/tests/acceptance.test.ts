// ============================================================
// Acceptance & Domain Integrity Tests (acceptance.md)
// Run with: node --test tests/acceptance.test.ts
// ============================================================
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  LEADS, QUOTATIONS, PURCHASE_ORDERS, ORDERS,
  DOCUMENTS, SHIPMENTS, SALES, PARTIES,
  SELLER_WALLET, WALLET_TRANSACTIONS, PRODUCTS, formatINR,
} from '../src/fixtures/seed.ts'

test('Pre-claim LEADS never expose buyerContact details', () => {
  for (const lead of LEADS) {
    assert.equal(lead.buyerContact, undefined, `Lead ${lead.id} must not expose buyerContact before claim`)
  }
})

test('LD-1001 propagates across Quotation, PO, Order, Document, Shipment, Party and Sale with distinct IDs', () => {
  const quote = QUOTATIONS.find(q => q.leadId === 'LD-1001')
  const po = PURCHASE_ORDERS.find(p => p.leadId === 'LD-1001')
  const order = ORDERS.find(o => o.leadId === 'LD-1001')
  const doc = DOCUMENTS.find(d => d.leadId === 'LD-1001')
  const shipment = SHIPMENTS.find(s => s.leadId === 'LD-1001')
  const party = PARTIES.find(p => p.linkedLeadIds.includes('LD-1001'))
  const sale = SALES.find(s => s.leadId === 'LD-1001')

  if (!quote || !po || !order || !doc || !shipment || !party || !sale) {
    assert.fail('Expected LD-1001 to link across all 7 related entity collections')
  }

  assert.equal(quote.id, 'Q-1001')
  assert.equal(po.id, 'PO-1001')
  assert.equal(order.id, 'O-1001')
  assert.equal(doc.id, 'INV-1001')
  assert.equal(shipment.id, 'SH-1001')
  assert.equal(party.id, 'PTY-001')
  assert.equal(sale.id, 'SALE-1001')

  const distinctIds = new Set(['LD-1001', quote.id, po.id, order.id, doc.id, shipment.id, party.id, sale.id])
  assert.equal(distinctIds.size, 8, 'Every entity must keep its own unique identifier')
})

test('Own-partner sale (SALE-1002) has no fabricated Lead ID', () => {
  const ownSale = SALES.find(s => s.id === 'SALE-1002')
  if (!ownSale) assert.fail('Expected SALE-1002 in SALES')
  assert.equal(ownSale.source, 'own_partner')
  assert.equal(ownSale.leadId, undefined)
})

test('Wallet ledger reconciles chronologically with SELLER_WALLET.balance', () => {
  const chronological = [...WALLET_TRANSACTIONS].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
  let running = 0
  for (const tx of chronological) {
    if (tx.status === 'success') {
      running += tx.type === 'debit' ? -tx.amount : tx.amount
    }
    assert.equal(tx.closingBalance, running, `Transaction ${tx.id} closingBalance must match running sum`)
  }
  assert.equal(SELLER_WALLET.balance, running, 'Displayed wallet balance must match final ledger closing balance')
})

test('Products support both fixed-price and RFQ-only pricing modes', () => {
  const fixed = PRODUCTS.filter(p => p.priceType === 'fixed')
  const rfq = PRODUCTS.filter(p => p.priceType === 'rfq')
  assert.ok(fixed.length > 0 && fixed.every(p => typeof p.price === 'number' && p.price > 0))
  assert.ok(rfq.length > 0 && rfq.every(p => p.price === undefined))
})

test('formatINR formats paise cleanly into Indian rupee notation', () => {
  assert.equal(formatINR(158000), '₹1,580')
  assert.equal(formatINR(2000), '₹20')
})

