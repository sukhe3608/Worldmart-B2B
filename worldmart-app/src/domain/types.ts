// ============================================================
// WorldMart Domain Types
// All shared entity shapes across the app
// ============================================================

export type Role = 'buyer' | 'seller' | 'both' | 'admin'
export type Theme = 'light' | 'dark'

// ── Verification status ──
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'more_info_required'

// ── Product ──
export type ProductStatus = 'draft' | 'published' | 'out_of_stock' | 'inactive'

export interface Product {
  id: string              // e.g. P-001
  name: string
  categoryId: string
  subcategoryId?: string
  description: string
  images: string[]
  brand?: string
  sku: string
  unit: string
  priceType: 'fixed' | 'rfq'
  price?: number          // in paise (integer minor units)
  moq: number
  stockQty: number
  dispatchLocation: string
  dispatchDays: number
  status: ProductStatus
  sellerId: string
  createdAt: string
}

// ── Lead ──
export type LeadStatus = 'available' | 'claimed' | 'expired' | 'closed'
export type LeadFollowUpStatus = 'new' | 'contacted' | 'quotation_sent' | 'converted' | 'not_interested'

export interface Lead {
  id: string              // e.g. LD-1001
  productName: string
  categoryId: string
  quantity: number
  unit: string
  deliveryLocation: string
  buyerId: string
  /** Before claim: undefined. After claim by this seller: populated */
  buyerContact?: BuyerContact
  price: number           // in paise — illustrative mock value
  expiresAt: string
  totalSlots: number
  claimedSlots: number
  status: LeadStatus
  createdAt: string
}

export interface BuyerContact {
  name: string
  phone: string
  email?: string
  businessName?: string
}

// ── Quotation ──
export type QuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'changes_requested' | 'expired'

export interface QuotationLineItem {
  productId: string
  productName: string
  qty: number
  unit: string
  unitPrice: number       // paise
  discount?: number       // paise
  taxPercent?: number
}

export interface Quotation {
  id: string              // e.g. Q-1001
  leadId?: string         // nullable — own-partner has no lead
  sellerId: string
  buyerId: string
  lineItems: QuotationLineItem[]
  deliveryTerms?: string
  paymentTerms?: string
  validUntil: string
  notes?: string
  status: QuotationStatus
  createdAt: string
}

// ── Purchase Order ──
export type POStatus = 'draft' | 'sent' | 'acknowledged' | 'cancelled'

export interface PurchaseOrder {
  id: string              // e.g. PO-1001
  leadId?: string
  quotationId?: string
  buyerId: string
  sellerId: string
  lineItems: QuotationLineItem[]
  deliveryAddress: string
  deliveryDate?: string
  paymentTerms?: string
  notes?: string
  status: POStatus
  createdAt: string
}

// ── Order ──
export type OrderStatus = 'pending' | 'accepted' | 'rejected' | 'processing' | 'dispatched' | 'delivered' | 'cancelled'

export interface Order {
  id: string              // e.g. O-1001
  leadId?: string
  poId?: string
  quotationId?: string
  buyerId: string
  sellerId: string
  lineItems: QuotationLineItem[]
  deliveryAddress: string
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  rejectionReason?: string
  createdAt: string
  updatedAt: string
}

// ── Payment ──
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'cancelled' | 'refunded'

export interface Payment {
  id: string
  orderId: string
  amount: number          // paise
  method?: string
  status: PaymentStatus
  reference?: string
  createdAt: string
}

// ── Invoice / Document ──
export type DocumentType = 'proforma_invoice' | 'sales_order' | 'purchase_order' | 'bill'
export type DocumentStatus = 'draft' | 'sent' | 'approved' | 'rejected' | 'paid'
export type DocumentSource = 'lead' | 'own_partner'

export interface TradeDocument {
  id: string              // e.g. INV-1001
  type: DocumentType
  source: DocumentSource
  leadId?: string         // only for 'lead' source
  partyId: string
  lineItems: QuotationLineItem[]
  status: DocumentStatus
  paymentTerms?: string
  deliveryTerms?: string
  notes?: string
  createdAt: string
  history: DocumentEvent[]
}

export interface DocumentEvent {
  at: string
  actor: string
  action: string
  note?: string
}

// ── Shipment ──
export type ShipmentStatus = 'booked' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'issue'

export interface ShipmentEvent {
  at: string
  location: string
  description: string
}

export interface Shipment {
  id: string              // e.g. SH-1001
  orderId: string
  leadId?: string
  carrier: string
  awb: string
  status: ShipmentStatus
  events: ShipmentEvent[]
  estimatedDelivery?: string
  createdAt: string
}

// ── Sale ──
export interface Sale {
  id: string              // e.g. SALE-1001
  leadId?: string         // null for own-partner sales
  orderId: string
  buyerId: string
  sellerId: string
  agreedAmount: number    // paise
  source: 'portal_lead' | 'own_partner'
  quotationId?: string
  createdAt: string
}

// ── Party ──
export type PartySource = 'portal' | 'own'

export interface Party {
  id: string
  sellerId: string
  businessName: string
  contactName: string
  phone?: string
  email?: string
  address?: string
  source: PartySource
  linkedLeadIds: string[]
  privateNotes?: string
  createdAt: string
}

// ── Wallet ──
export type WalletTxType = 'credit' | 'debit' | 'refund' | 'add_funds'

export interface WalletTransaction {
  id: string
  sellerId: string
  type: WalletTxType
  amount: number          // paise
  reference: string
  description: string
  closingBalance: number  // paise
  status: 'success' | 'pending' | 'failed'
  createdAt: string
}

export interface Wallet {
  sellerId: string
  balance: number         // paise
  pendingDebits: number
  /** Illustrative mock threshold — not production policy */
  thresholdAmount: number
}

// ── RFQ (Buyer) ──
export type RFQStatus = 'draft' | 'submitted' | 'closed'

export interface RFQ {
  id: string
  buyerId: string
  productName: string
  categoryId: string
  description?: string
  quantity: number
  unit: string
  deliveryLocation: string
  deliveryDate?: string
  attachments?: string[]
  status: RFQStatus
  createdAt: string
}

// ── Notification ──
export interface Notification {
  id: string
  userId: string
  title: string
  body: string
  linkTo?: string
  read: boolean
  createdAt: string
}

// ── Category ──
export interface Category {
  id: string
  name: string
  parentId?: string
  description?: string
  status: 'active' | 'inactive'
  productCount?: number
  iconEmoji?: string
}

// ── User / Account ──
export interface User {
  id: string
  name: string
  phone: string
  email?: string
  role: Role
  verificationStatus: VerificationStatus
  profileCompletion: number   // 0–100
  businessId?: string
  createdAt: string
}

// ── Pagination ──
export interface Page<T> {
  items: T[]
  total: number
  page: number
  perPage: number
}

