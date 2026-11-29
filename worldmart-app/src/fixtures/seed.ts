// ============================================================
// WorldMart Fixture Seed Data
// Synthetic only — no real personal data
// All IDs are traceable across related records
// ============================================================

import type {
  User, Product, Lead, Quotation, PurchaseOrder,
  Order, Payment, Shipment, Sale, Party, Wallet,
  WalletTransaction, TradeDocument, Notification,
  Category, RFQ
} from '@/domain/types'

// ── Users ──────────────────────────────────────────────────
export const USERS: User[] = [
  {
    id: 'B-001',
    name: 'Ravi Sharma',
    phone: '+91 98765 43210',
    email: 'ravi.sharma@example.com',
    role: 'buyer',
    verificationStatus: 'verified',
    profileCompletion: 90,
    businessId: 'BIZ-001',
    createdAt: '2026-09-01T10:00:00Z',
  },
  {
    id: 'S-001',
    name: 'Priya Mehta',
    phone: '+91 91234 56789',
    email: 'priya.mehta@example.com',
    role: 'seller',
    verificationStatus: 'verified',
    profileCompletion: 85,
    businessId: 'BIZ-002',
    createdAt: '2026-08-15T09:30:00Z',
  },
  {
    id: 'U-003',
    name: 'Arjun Patel',
    phone: '+91 99887 76655',
    email: 'arjun@example.com',
    role: 'both',
    verificationStatus: 'verified',
    profileCompletion: 100,
    businessId: 'BIZ-003',
    createdAt: '2026-07-20T08:00:00Z',
  },
  {
    id: 'ADM-001',
    name: 'Admin User',
    phone: '+91 90000 00001',
    role: 'admin',
    verificationStatus: 'verified',
    profileCompletion: 100,
    createdAt: '2026-01-01T00:00:00Z',
  },
]

// ── Categories ─────────────────────────────────────────────
export const CATEGORIES: Category[] = [
  { id: 'CAT-01', name: 'Industrial Machinery',    iconEmoji: '⚙️',  status: 'active', productCount: 1240, description: 'Machines, tools and industrial equipment' },
  { id: 'CAT-02', name: 'Electronics & Electrical',iconEmoji: '🔋',  status: 'active', productCount: 980,  description: 'Components, cables and devices' },
  { id: 'CAT-03', name: 'Building Materials',      iconEmoji: '🧱',  status: 'active', productCount: 755,  description: 'Hardware, steel and interiors' },
  { id: 'CAT-04', name: 'Packaging & Printing',    iconEmoji: '📦',  status: 'active', productCount: 620,  description: 'Boxes, labels and printing supplies' },
  { id: 'CAT-05', name: 'Textiles & Apparel',      iconEmoji: '🧵',  status: 'active', productCount: 1100, description: 'Fabrics, yarn and garments' },
  { id: 'CAT-06', name: 'Food & Agriculture',      iconEmoji: '🌾',  status: 'active', productCount: 870,  description: 'Grains, spices and agri products' },
  { id: 'CAT-07', name: 'Medical & Healthcare',    iconEmoji: '🩺',  status: 'active', productCount: 450,  description: 'Medical devices and supplies' },
  { id: 'CAT-08', name: 'Home & Furniture',        iconEmoji: '🪑',  status: 'active', productCount: 540,  description: 'Furniture, decor and home goods' },
  { id: 'CAT-09', name: 'Chemicals & Minerals',   iconEmoji: '🧪',  status: 'active', productCount: 390,  description: 'Industrial chemicals and raw minerals' },
  { id: 'CAT-10', name: 'Automotive Parts',        iconEmoji: '🔧',  status: 'active', productCount: 670,  description: 'Spare parts and accessories' },
]

// ── Products ───────────────────────────────────────────────
export const PRODUCTS: Product[] = [
  {
    id: 'P-001',
    name: 'Industrial HDPE Granules — Grade A',
    categoryId: 'CAT-09',
    description: 'High-density polyethylene granules suitable for pipe extrusion and blow moulding.',
    images: [],
    brand: 'PolyTech',
    sku: 'HDPE-GRN-001',
    unit: 'MT',
    priceType: 'fixed',
    price: 9200000,  // ₹92,000 per MT in paise
    moq: 5,
    stockQty: 120,
    dispatchLocation: 'Surat, Gujarat',
    dispatchDays: 3,
    status: 'published',
    sellerId: 'S-001',
    createdAt: '2026-09-10T08:00:00Z',
  },
  {
    id: 'P-002',
    name: 'Mild Steel ERW Pipes — IS 1239',
    categoryId: 'CAT-03',
    description: 'Electric resistance welded mild steel pipes conforming to IS 1239.',
    images: [],
    brand: 'SteelCraft',
    sku: 'MS-ERW-1239',
    unit: 'TON',
    priceType: 'rfq',
    moq: 2,
    stockQty: 80,
    dispatchLocation: 'Mumbai, Maharashtra',
    dispatchDays: 5,
    status: 'published',
    sellerId: 'S-001',
    createdAt: '2026-09-15T10:00:00Z',
  },
  {
    id: 'P-003',
    name: 'Industrial CCTV Camera Kit — 8CH',
    categoryId: 'CAT-02',
    description: '8-channel AHD CCTV kit with DVR, cameras and accessories.',
    images: [],
    sku: 'CCTV-8CH-AHD',
    unit: 'Set',
    priceType: 'fixed',
    price: 1850000,  // ₹18,500 per set
    moq: 1,
    stockQty: 35,
    dispatchLocation: 'Delhi, NCR',
    dispatchDays: 2,
    status: 'published',
    sellerId: 'S-001',
    createdAt: '2026-09-20T11:00:00Z',
  },
  {
    id: 'P-004',
    name: 'Corrugated Carton Boxes — 5-ply',
    categoryId: 'CAT-04',
    description: '5-ply corrugated carton boxes in custom sizes. Minimum 1000 pcs per order.',
    images: [],
    sku: 'BOX-5PLY-CUST',
    unit: 'Piece',
    priceType: 'rfq',
    moq: 1000,
    stockQty: 50000,
    dispatchLocation: 'Pune, Maharashtra',
    dispatchDays: 7,
    status: 'published',
    sellerId: 'U-003',
    createdAt: '2026-10-01T09:00:00Z',
  },
]

// ── Leads ──────────────────────────────────────────────────
// LD-1001: The core demo thread lead
export const LEADS: Lead[] = [
  {
    id: 'LD-1001',
    productName: 'HDPE Granules Grade A',
    categoryId: 'CAT-09',
    quantity: 10,
    unit: 'MT',
    deliveryLocation: 'Ahmedabad, Gujarat',
    buyerId: 'B-001',
    // buyerContact only shown after claim — not in this list
    price: 2000,       // ₹20 in paise — illustrative mock
    expiresAt: '2026-12-05T23:59:00Z',
    totalSlots: 7,
    claimedSlots: 3,
    status: 'available',
    createdAt: '2026-11-25T10:00:00Z',
  },
  {
    id: 'LD-1002',
    productName: 'MS Pipes IS 1239 — 2 TON',
    categoryId: 'CAT-03',
    quantity: 2,
    unit: 'TON',
    deliveryLocation: 'Nashik, Maharashtra',
    buyerId: 'B-001',
    price: 2000,
    expiresAt: '2026-12-01T23:59:00Z',
    totalSlots: 7,
    claimedSlots: 7,   // fully claimed
    status: 'claimed',
    createdAt: '2026-11-20T08:00:00Z',
  },
  {
    id: 'LD-1003',
    productName: 'Corrugated Carton Boxes 5000 pcs',
    categoryId: 'CAT-04',
    quantity: 5000,
    unit: 'Piece',
    deliveryLocation: 'Coimbatore, Tamil Nadu',
    buyerId: 'U-003',
    price: 2000,
    expiresAt: '2026-11-30T23:59:00Z',
    totalSlots: 7,
    claimedSlots: 1,
    status: 'available',
    createdAt: '2026-11-24T14:00:00Z',
  },
]

// ── Purchased lead (LD-1001 claimed by S-001) ──────────────
export const PURCHASED_LEAD_LD1001: Lead = {
  ...LEADS[0],
  status: 'claimed',
  claimedSlots: 4,
  buyerContact: {
    name: 'Ravi Sharma',
    phone: '+91 98765 43210',
    email: 'ravi.sharma@example.com',
    businessName: 'Sharma Polymers Pvt Ltd',
  },
}

// ── Quotation ──────────────────────────────────────────────
export const QUOTATIONS: Quotation[] = [
  {
    id: 'Q-1001',
    leadId: 'LD-1001',
    sellerId: 'S-001',
    buyerId: 'B-001',
    lineItems: [
      {
        productId: 'P-001',
        productName: 'HDPE Granules Grade A',
        qty: 10,
        unit: 'MT',
        unitPrice: 9200000,
        taxPercent: 18,
      },
    ],
    deliveryTerms: 'Within 7 days of PO',
    paymentTerms: '50% advance, 50% on delivery',
    validUntil: '2026-12-15T23:59:00Z',
    notes: 'Price includes loading at Surat.',
    status: 'sent',
    createdAt: '2026-11-26T09:00:00Z',
  },
]

// ── Purchase Order ─────────────────────────────────────────
export const PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'PO-1001',
    leadId: 'LD-1001',
    quotationId: 'Q-1001',
    buyerId: 'B-001',
    sellerId: 'S-001',
    lineItems: QUOTATIONS[0].lineItems,
    deliveryAddress: '45, GIDC Estate, Ahmedabad, Gujarat – 382421',
    paymentTerms: '50% advance, 50% on delivery',
    notes: 'Please ensure IS-compliant packing.',
    status: 'acknowledged',
    createdAt: '2026-11-27T11:00:00Z',
  },
]

// ── Order ──────────────────────────────────────────────────
export const ORDERS: Order[] = [
  {
    id: 'O-1001',
    leadId: 'LD-1001',
    poId: 'PO-1001',
    quotationId: 'Q-1001',
    buyerId: 'B-001',
    sellerId: 'S-001',
    lineItems: QUOTATIONS[0].lineItems,
    deliveryAddress: '45, GIDC Estate, Ahmedabad, Gujarat – 382421',
    paymentStatus: 'pending',
    orderStatus: 'processing',
    createdAt: '2026-11-27T12:00:00Z',
    updatedAt: '2026-11-27T14:00:00Z',
  },
]

// ── Payment ────────────────────────────────────────────────
export const PAYMENTS: Payment[] = [
  {
    id: 'PAY-001',
    orderId: 'O-1001',
    amount: 46000000,  // ₹4,60,000 advance (50% of ₹9.2L × 10 MT)
    status: 'pending',
    createdAt: '2026-11-27T15:00:00Z',
  },
]

// ── Shipment ───────────────────────────────────────────────
export const SHIPMENTS: Shipment[] = [
  {
    id: 'SH-1001',
    orderId: 'O-1001',
    leadId: 'LD-1001',
    carrier: 'Delhivery',
    awb: 'DLV-20261130-001',
    status: 'in_transit',
    estimatedDelivery: '2026-12-02T18:00:00Z',
    events: [
      { at: '2026-11-30T08:00:00Z', location: 'Surat, Gujarat', description: 'Shipment picked up from seller' },
      { at: '2026-11-30T20:00:00Z', location: 'Vadodara, Gujarat', description: 'In transit — sorting hub' },
    ],
    createdAt: '2026-11-30T07:30:00Z',
  },
]

// ── Sale ───────────────────────────────────────────────────
export const SALES: Sale[] = [
  // This would only appear after confirmed conversion
  {
    id: 'SALE-1001',
    leadId: 'LD-1001',
    orderId: 'O-1001',
    buyerId: 'B-001',
    sellerId: 'S-001',
    agreedAmount: 92000000,  // ₹9,20,000 in paise
    source: 'portal_lead',
    quotationId: 'Q-1001',
    createdAt: '2026-12-01T10:00:00Z',
  },
  // Own-partner sale — no portal lead
  {
    id: 'SALE-1002',
    orderId: 'O-1002',
    buyerId: 'U-003',
    sellerId: 'S-001',
    agreedAmount: 18500000,  // ₹1,85,000
    source: 'own_partner',
    createdAt: '2026-11-20T10:00:00Z',
  },
]

// ── Trade Documents ────────────────────────────────────────
export const DOCUMENTS: TradeDocument[] = [
  {
    id: 'INV-1001',
    type: 'proforma_invoice',
    source: 'lead',
    leadId: 'LD-1001',
    partyId: 'B-001',
    lineItems: QUOTATIONS[0].lineItems,
    status: 'approved',
    paymentTerms: '50% advance, 50% on delivery',
    deliveryTerms: 'Within 7 days of PO',
    notes: 'Proforma invoice for LD-1001',
    createdAt: '2026-11-26T10:00:00Z',
    history: [
      { at: '2026-11-26T10:00:00Z', actor: 'S-001', action: 'Created document' },
      { at: '2026-11-27T10:00:00Z', actor: 'B-001', action: 'Approved' },
    ],
  },
]

// ── Wallet ─────────────────────────────────────────────────
export const SELLER_WALLET: Wallet = {
  sellerId: 'S-001',
  balance: 158000,      // ₹1,580 in paise (matches closingBalance below)
  pendingDebits: 0,
  thresholdAmount: 30000, // ₹300 — illustrative mock
}

// Ordered newest-first for display; math reconciles chronologically to ₹1,580
export const WALLET_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'TXN-003',
    sellerId: 'S-001',
    type: 'debit',
    amount: 2000,
    reference: 'LD-1001',
    description: 'Lead purchase — LD-1001',
    closingBalance: 158000,
    status: 'success',
    createdAt: '2026-11-25T10:30:00Z',
  },
  {
    id: 'TXN-002',
    sellerId: 'S-001',
    type: 'add_funds',
    amount: 60000,
    reference: 'UPI-20261120-002',
    description: 'Added funds via UPI',
    closingBalance: 160000,
    status: 'success',
    createdAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 'TXN-001',
    sellerId: 'S-001',
    type: 'add_funds',
    amount: 100000,
    reference: 'UPI-20261101-001',
    description: 'Added funds via UPI',
    closingBalance: 100000,
    status: 'success',
    createdAt: '2026-11-01T09:00:00Z',
  },
]

// ── Party ──────────────────────────────────────────────────
export const PARTIES: Party[] = [
  {
    id: 'PTY-001',
    sellerId: 'S-001',
    businessName: 'Sharma Polymers Pvt Ltd',
    contactName: 'Ravi Sharma',
    phone: '+91 98765 43210',
    email: 'ravi.sharma@example.com',
    address: '45, GIDC Estate, Ahmedabad, Gujarat',
    source: 'portal',
    linkedLeadIds: ['LD-1001'],
    privateNotes: 'Interested in monthly HDPE orders.',
    createdAt: '2026-11-25T11:00:00Z',
  },
  {
    id: 'PTY-002',
    sellerId: 'S-001',
    businessName: 'Patel Traders',
    contactName: 'Nikhil Patel',
    phone: '+91 91122 33445',
    source: 'own',
    linkedLeadIds: [],
    createdAt: '2026-10-01T10:00:00Z',
  },
]

// ── RFQs ───────────────────────────────────────────────────
export const RFQS: RFQ[] = [
  {
    id: 'RFQ-001',
    buyerId: 'B-001',
    productName: 'HDPE Granules Grade A',
    categoryId: 'CAT-09',
    description: 'Need IS-grade HDPE granules for pipe extrusion.',
    quantity: 10,
    unit: 'MT',
    deliveryLocation: 'Ahmedabad, Gujarat',
    deliveryDate: '2026-12-15',
    status: 'submitted',
    createdAt: '2026-11-25T09:00:00Z',
  },
]

// ── Notifications ──────────────────────────────────────────
export const NOTIFICATIONS: Notification[] = [
  {
    id: 'NOTIF-001',
    userId: 'S-001',
    title: 'New lead available',
    body: 'A buyer needs 10 MT HDPE Granules in Ahmedabad.',
    linkTo: '/seller/leads/LD-1001',
    read: false,
    createdAt: '2026-11-25T10:00:00Z',
  },
  {
    id: 'NOTIF-002',
    userId: 'S-001',
    title: 'PO received',
    body: 'Sharma Polymers sent a Purchase Order for LD-1001.',
    linkTo: '/seller/orders/O-1001',
    read: false,
    createdAt: '2026-11-27T12:05:00Z',
  },
  {
    id: 'NOTIF-003',
    userId: 'B-001',
    title: 'Quotation received',
    body: 'You have a new quote for your RFQ on HDPE Granules.',
    linkTo: '/buyer/quotations/Q-1001',
    read: true,
    createdAt: '2026-11-26T09:30:00Z',
  },
]

// ── Mock config values (not production policy) ─────────────
export const MOCK_CONFIG = {
  leadPriceInPaise: 2000,       // ₹20 — illustrative, unconfirmed
  walletThresholdInPaise: 30000, // ₹300 — illustrative, unconfirmed
  maxLeadSlots: 7,               // PDF p.31 — confirm with backend
  initialCategoryCount: 10,      // 20 proposed in handwriting, using 10 for now
  currency: 'INR',
  locale: 'en-IN',
  timezone: 'Asia/Kolkata',
}

// ── Helpers ────────────────────────────────────────────────
/** Format paise to ₹ display string */
export function formatINR(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100)
}

