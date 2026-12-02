// ============================================================
// MockStoreProvider — Central reactive in-memory store
// Preserves ID relationships (LD-1001 -> Q-1001 -> PO-1001 -> O-1001 -> INV-1001 -> SH-1001 -> SALE-1001)
// All data is synthetic and resets on page reload or resetFixtures()
// ============================================================
import { createContext, useContext, useState, type ReactNode } from 'react'
import type {
  Wallet, WalletTransaction, Product, Lead, LeadFollowUpStatus,
  Party, TradeDocument, Order, OrderStatus, Sale, Shipment,
  Category, RFQ, Quotation, PurchaseOrder, Payment, QuotationLineItem,
  VerificationStatus,
} from '@/domain/types'
import {
  SELLER_WALLET, WALLET_TRANSACTIONS, PRODUCTS, LEADS,
  PARTIES, DOCUMENTS, ORDERS, SALES, SHIPMENTS,
  CATEGORIES, RFQS, QUOTATIONS, PURCHASE_ORDERS, PAYMENTS,
  MOCK_CONFIG,
} from '@/fixtures/seed'

export interface Catalogue {
  id: string
  name: string
  description: string
  productIds: string[]
  status: 'draft' | 'published'
  createdAt: string
}

export interface StockMovement {
  id: string
  productId: string
  productName: string
  type: 'opening' | 'purchase' | 'sale' | 'adjustment' | 'return'
  qtyDelta: number
  reference: string
  updatedBy: string
  createdAt: string
}

export interface PurchasedLeadRecord {
  leadId: string
  purchasedAt: string
  claimRef: string
  followUpStatus: LeadFollowUpStatus
  lastContactDate?: string
  nextFollowUpDate?: string
  notes: string
  buyerContact: {
    name: string
    phone: string
    email?: string
    businessName: string
  }
}

export interface ChatMessage {
  id: string
  sender: 'seller' | 'buyer'
  text: string
  attachmentName?: string
  status: 'sent' | 'delivered' | 'read'
  createdAt: string
}

export interface ChatThread {
  id: string
  buyerId: string
  buyerName: string
  buyerBusiness: string
  leadId?: string
  orderId?: string
  unreadCount: number
  messages: ChatMessage[]
}

export interface PurchaseRecord {
  id: string
  supplierName: string
  purchaseDate: string
  productName: string
  qty: number
  unit: string
  purchasePrice: number // paise per unit
  taxAmount: number     // paise
  totalAmount: number   // paise
  referenceDoc?: string
  status: 'recorded' | 'draft'
}

export interface ExpenseRecord {
  id: string
  category: string
  date: string
  amount: number // paise
  vendor: string
  paymentMethod: string
  receiptName?: string
  notes?: string
  createdAt: string
}

export interface CartItem {
  productId: string
  sellerId: string
  sellerName: string
  productName: string
  qty: number
  unit: string
  priceType: 'fixed' | 'rfq'
  unitPrice?: number
  stockQty: number
}

export interface BusinessApplication {
  id: string
  businessName: string
  tradeName: string
  role: 'buyer' | 'seller' | 'both'
  gstin: string
  city: string
  submittedAt: string
  documents: { name: string; type: string }[]
  status: VerificationStatus
  reviewNotes: string
  auditLog: { at: string; actor: string; decision: string; note?: string }[]
}

const INITIAL_APPLICATIONS: BusinessApplication[] = [
  {
    id: 'VER-001',
    businessName: 'PolyTech Polymers Private Limited',
    tradeName: 'PolyTech Polymers India',
    role: 'seller',
    gstin: '24AABCP1234F1Z5',
    city: 'Surat, Gujarat',
    submittedAt: '2026-11-22',
    documents: [
      { name: 'polytech-gst-certificate.pdf', type: 'GST Certificate' },
      { name: 'polytech-pan-scan.jpg', type: 'PAN Card' },
    ],
    status: 'pending',
    reviewNotes: 'Awaiting PAN image legibility check.',
    auditLog: [{ at: '2026-11-22T10:00:00Z', actor: 'System', decision: 'Submitted for verification' }],
  },
  {
    id: 'VER-002',
    businessName: 'Sharma Polymers Pvt Ltd',
    tradeName: 'Sharma Polymers',
    role: 'buyer',
    gstin: '24AAACS4421K1Z8',
    city: 'Ahmedabad, Gujarat',
    submittedAt: '2026-11-18',
    documents: [{ name: 'sharma-gst.pdf', type: 'GST Certificate' }],
    status: 'verified',
    reviewNotes: 'All business details verified (demo).',
    auditLog: [
      { at: '2026-11-18T09:00:00Z', actor: 'System', decision: 'Submitted' },
      { at: '2026-11-19T11:30:00Z', actor: 'ADM-001', decision: 'Verified' },
    ],
  },
  {
    id: 'VER-003',
    businessName: 'Metro Steel Traders LLP',
    tradeName: 'Metro Steel Traders',
    role: 'both',
    gstin: '27AABFM9920L1Z2',
    city: 'Mumbai, Maharashtra',
    submittedAt: '2026-11-24',
    documents: [{ name: 'metro-llp-deed.pdf', type: 'LLP Deed' }],
    status: 'more_info_required',
    reviewNotes: 'Please upload GST certificate alongside LLP deed.',
    auditLog: [
      { at: '2026-11-24T12:00:00Z', actor: 'System', decision: 'Submitted' },
      { at: '2026-11-25T10:15:00Z', actor: 'ADM-001', decision: 'More info required', note: 'Need GST certificate.' },
    ],
  },
]

const INITIAL_CATALOGUES: Catalogue[] = [
  {
    id: 'CATL-01',
    name: 'Industrial Polymers & Piping 2026',
    description: 'Core HDPE granules and IS-certified MS ERW pipes for industrial buyers.',
    productIds: ['P-001', 'P-002'],
    status: 'published',
    createdAt: '2026-10-12',
  },
  {
    id: 'CATL-02',
    name: 'Facility Security Kits',
    description: 'Warehouse and factory CCTV monitoring hardware.',
    productIds: ['P-003'],
    status: 'draft',
    createdAt: '2026-11-05',
  },
]

const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: 'MOV-001',
    productId: 'P-001',
    productName: 'Industrial HDPE Granules — Grade A',
    type: 'opening',
    qtyDelta: 130,
    reference: 'OPEN-2026',
    updatedBy: 'Priya Mehta (S-001)',
    createdAt: '2026-09-10T08:00:00Z',
  },
  {
    id: 'MOV-002',
    productId: 'P-001',
    productName: 'Industrial HDPE Granules — Grade A',
    type: 'sale',
    qtyDelta: -10,
    reference: 'O-1001',
    updatedBy: 'System (Order)',
    createdAt: '2026-11-27T12:00:00Z',
  },
]

const INITIAL_PURCHASED_LEADS: PurchasedLeadRecord[] = [
  {
    leadId: 'LD-1001',
    purchasedAt: '2026-11-25T10:30:00Z',
    claimRef: 'CLM-1001',
    followUpStatus: 'quotation_sent',
    lastContactDate: '2026-11-26',
    nextFollowUpDate: '2026-12-01',
    notes: 'Sent Proforma Invoice INV-1001 & Quotation Q-1001 for 10 MT HDPE Granules.',
    buyerContact: {
      name: 'Ravi Sharma',
      phone: '+91 98765 43210',
      email: 'ravi.sharma@example.com',
      businessName: 'Sharma Polymers Pvt Ltd',
    },
  },
]

const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'CHT-1001',
    buyerId: 'B-001',
    buyerName: 'Ravi Sharma',
    buyerBusiness: 'Sharma Polymers Pvt Ltd',
    leadId: 'LD-1001',
    orderId: 'O-1001',
    unreadCount: 1,
    messages: [
      {
        id: 'MSG-1',
        sender: 'seller',
        text: 'Hello Ravi, thank you for your requirement for 10 MT HDPE Granules (LD-1001). We have Grade A ready in Surat.',
        status: 'read',
        createdAt: '2026-11-25T11:05:00Z',
      },
      {
        id: 'MSG-2',
        sender: 'buyer',
        text: 'Thanks Priya. Please share proforma invoice with 7-day dispatch to GIDC Ahmedabad.',
        status: 'delivered',
        createdAt: '2026-11-25T11:20:00Z',
      },
    ],
  },
]

const INITIAL_PURCHASES: PurchaseRecord[] = [
  {
    id: 'PUR-001',
    supplierName: 'Gujarat Petrochem Supply',
    purchaseDate: '2026-11-10',
    productName: 'Raw Polymer Resin',
    qty: 20,
    unit: 'MT',
    purchasePrice: 7800000,
    taxAmount: 28080000,
    totalAmount: 184080000,
    referenceDoc: 'SUP-INV-882.pdf',
    status: 'recorded',
  },
]

const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: 'EXP-001',
    category: 'Freight & Logistics',
    date: '2026-11-24',
    amount: 480000, // ₹4,800
    vendor: 'SafeExpress B2B Cargo',
    paymentMethod: 'NEFT / Bank Transfer',
    receiptName: 'safeexpress-lr-8841.pdf',
    notes: 'Surat to Ahmedabad dispatch freight',
    createdAt: '2026-11-24T11:20:00Z',
  },
  {
    id: 'EXP-002',
    category: 'Packaging & Supplies',
    date: '2026-11-21',
    amount: 235000, // ₹2,350
    vendor: 'Packwell Cartons Pvt Ltd',
    paymentMethod: 'UPI',
    receiptName: 'packwell-inv-412.pdf',
    notes: '25 kg woven PP bags and strapping rolls',
    createdAt: '2026-11-21T15:10:00Z',
  },
  {
    id: 'EXP-003',
    category: 'Warehouse & Utilities',
    date: '2026-11-18',
    amount: 320000, // ₹3,200
    vendor: 'DGVCL Industrial Power',
    paymentMethod: 'Corporate Card',
    notes: 'GIDC Unit-14 monthly electricity bill',
    createdAt: '2026-11-18T09:05:00Z',
  },
]

const INITIAL_CART: CartItem[] = [
  {
    productId: 'P-001',
    sellerId: 'S-001',
    sellerName: 'PolyTech Polymers India',
    productName: 'Industrial HDPE Granules — Grade A',
    qty: 5,
    unit: 'MT',
    priceType: 'fixed',
    unitPrice: 9200000,
    stockQty: 120,
  },
  {
    productId: 'P-002',
    sellerId: 'S-001',
    sellerName: 'PolyTech Polymers India',
    productName: 'Mild Steel ERW Pipes — IS 1239',
    qty: 2,
    unit: 'TON',
    priceType: 'rfq',
    stockQty: 80,
  },
]

interface MockStoreCtx {
  wallet: Wallet
  walletTransactions: WalletTransaction[]
  products: Product[]
  catalogues: Catalogue[]
  stockMovements: StockMovement[]
  leads: Lead[]
  purchasedLeads: PurchasedLeadRecord[]
  parties: Party[]
  chats: ChatThread[]
  documents: TradeDocument[]
  orders: Order[]
  sales: Sale[]
  shipments: Shipment[]
  purchases: PurchaseRecord[]
  expenses: ExpenseRecord[]
  categories: Category[]
  rfqs: RFQ[]
  quotations: Quotation[]
  purchaseOrders: PurchaseOrder[]
  payments: Payment[]
  cart: CartItem[]
  applications: BusinessApplication[]

  // Actions
  addWalletFunds: (amountPaise: number, method: string, simulateFail?: boolean) => { ok: boolean; txId: string; message: string }
  addProduct: (p: Omit<Product, 'id' | 'createdAt'>) => Product
  updateProduct: (id: string, patch: Partial<Product>) => void
  archiveProduct: (id: string) => void
  adjustStock: (productId: string, newQty: number, type: StockMovement['type'], reference: string) => void
  createCatalogue: (c: Omit<Catalogue, 'id' | 'createdAt'>) => void
  updateCatalogue: (id: string, patch: Partial<Catalogue>) => void
  deleteCatalogue: (id: string) => void
  claimLead: (leadId: string) => { ok: boolean; message: string }
  updateLeadFollowUp: (leadId: string, patch: Partial<PurchasedLeadRecord>) => void
  addParty: (p: Omit<Party, 'id' | 'createdAt'>) => Party
  updateParty: (id: string, patch: Partial<Party>) => void
  sendChatMessage: (threadId: string, text: string, attachmentName?: string, sender?: 'seller' | 'buyer') => void
  markChatRead: (threadId: string) => void
  createDocument: (doc: Omit<TradeDocument, 'id' | 'createdAt' | 'history'>) => TradeDocument
  updateDocument: (id: string, patch: Partial<Pick<TradeDocument, 'lineItems' | 'paymentTerms' | 'deliveryTerms' | 'notes' | 'type'>>) => void
  updateDocumentStatus: (id: string, status: TradeDocument['status'], note?: string) => void
  updateOrderStatus: (orderId: string, status: OrderStatus, reason?: string) => void
  createShipmentForOrder: (orderId: string, carrier: string) => Shipment
  addShipmentEvent: (shipmentId: string, location: string, description: string, status?: Shipment['status']) => void
  convertOrderToSale: (orderId: string) => Sale | null
  addPurchase: (p: Omit<PurchaseRecord, 'id'>) => void
  addExpense: (exp: Omit<ExpenseRecord, 'id' | 'createdAt'>) => ExpenseRecord
  deleteExpense: (id: string) => void
  // Buyer & Admin helpers
  addToCart: (item: CartItem) => void
  updateCartQty: (productId: string, qty: number) => void
  removeFromCart: (productId: string) => void
  submitRFQ: (rfq: Omit<RFQ, 'id' | 'createdAt'>) => RFQ
  respondToQuotation: (id: string, status: Quotation['status']) => void
  createPOFromQuotation: (quotationId: string, deliveryAddress: string, notes?: string) => PurchaseOrder
  createOrderFromCart: (sellerId: string, deliveryAddress: string, items: QuotationLineItem[]) => Order
  recordMockPayment: (orderId: string, amountPaise: number, method: string, outcome: 'success' | 'failed' | 'pending') => Payment
  toggleCategoryStatus: (id: string) => void
  addCategory: (cat: Omit<Category, 'id'>) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  toggleLeadPauseAdmin: (leadId: string) => void
  reviewVerification: (id: string, status: VerificationStatus, note: string) => void
  resetDemoFixtures: () => void
}

const MockStoreContext = createContext<MockStoreCtx>({} as MockStoreCtx)

export function MockStoreProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<Wallet>(SELLER_WALLET)
  const [walletTransactions, setWalletTransactions] = useState<WalletTransaction[]>(WALLET_TRANSACTIONS)
  const [products, setProducts] = useState<Product[]>(PRODUCTS)
  const [catalogues, setCatalogues] = useState<Catalogue[]>(INITIAL_CATALOGUES)
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(INITIAL_STOCK_MOVEMENTS)
  const [leads, setLeads] = useState<Lead[]>(LEADS)
  const [purchasedLeads, setPurchasedLeads] = useState<PurchasedLeadRecord[]>(INITIAL_PURCHASED_LEADS)
  const [parties, setParties] = useState<Party[]>(PARTIES)
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS)
  const [documents, setDocuments] = useState<TradeDocument[]>(DOCUMENTS)
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [sales, setSales] = useState<Sale[]>(SALES)
  const [shipments, setShipments] = useState<Shipment[]>(SHIPMENTS)
  const [purchases, setPurchases] = useState<PurchaseRecord[]>(INITIAL_PURCHASES)
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES)
  const [categories, setCategories] = useState<Category[]>(CATEGORIES)
  const [rfqs, setRfqs] = useState<RFQ[]>(RFQS)
  const [quotations, setQuotations] = useState<Quotation[]>(QUOTATIONS)
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(PURCHASE_ORDERS)
  const [payments, setPayments] = useState<Payment[]>(PAYMENTS)
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART)
  const [applications, setApplications] = useState<BusinessApplication[]>(INITIAL_APPLICATIONS)

  function addWalletFunds(amountPaise: number, method: string, simulateFail = false) {
    const txId = `TXN-${String(walletTransactions.length + 1).padStart(3, '0')}`
    const ref = `${method.toUpperCase()}-DEMO-${Date.now().toString().slice(-5)}`
    if (simulateFail) {
      const failedTx: WalletTransaction = {
        id: txId,
        sellerId: wallet.sellerId,
        type: 'add_funds',
        amount: amountPaise,
        reference: ref,
        description: `Add funds failed (${method}) — demo error`,
        closingBalance: wallet.balance,
        status: 'failed',
        createdAt: new Date().toISOString(),
      }
      setWalletTransactions(prev => [failedTx, ...prev])
      return { ok: false, txId, message: 'Demo payment gateway declined or timed out. Retry when ready.' }
    }

    const newBalance = wallet.balance + amountPaise
    const tx: WalletTransaction = {
      id: txId,
      sellerId: wallet.sellerId,
      type: 'add_funds',
      amount: amountPaise,
      reference: ref,
      description: `Added funds via ${method} (demo)`,
      closingBalance: newBalance,
      status: 'success',
      createdAt: new Date().toISOString(),
    }
    setWallet(w => ({ ...w, balance: newBalance }))
    setWalletTransactions(prev => [tx, ...prev])
    return { ok: true, txId, message: 'Demo top-up recorded in local wallet.' }
  }

  function addProduct(p: Omit<Product, 'id' | 'createdAt'>): Product {
    const created: Product = {
      ...p,
      id: `P-${String(products.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
    }
    setProducts(prev => [created, ...prev])
    setStockMovements(prev => [
      {
        id: `MOV-${String(prev.length + 1).padStart(3, '0')}`,
        productId: created.id,
        productName: created.name,
        type: 'opening',
        qtyDelta: created.stockQty,
        reference: created.sku,
        updatedBy: 'Priya Mehta (S-001)',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
    return created
  }

  function updateProduct(id: string, patch: Partial<Product>) {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...patch } : p)))
  }

  function archiveProduct(id: string) {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, status: 'inactive' } : p)))
  }

  function adjustStock(productId: string, newQty: number, type: StockMovement['type'], reference: string) {
    const prod = products.find(p => p.id === productId)
    if (!prod) return
    const delta = newQty - prod.stockQty
    setProducts(prev =>
      prev.map(p =>
        p.id === productId
          ? { ...p, stockQty: newQty, status: newQty === 0 ? 'out_of_stock' : p.status === 'out_of_stock' ? 'published' : p.status }
          : p
      )
    )
    setStockMovements(prev => [
      {
        id: `MOV-${String(prev.length + 1).padStart(3, '0')}`,
        productId,
        productName: prod.name,
        type,
        qtyDelta: delta,
        reference: reference || 'MANUAL-ADJ',
        updatedBy: 'Priya Mehta (S-001)',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])
  }

  function createCatalogue(c: Omit<Catalogue, 'id' | 'createdAt'>) {
    const next: Catalogue = {
      ...c,
      id: `CATL-${String(catalogues.length + 1).padStart(2, '0')}`,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setCatalogues(prev => [next, ...prev])
  }

  function updateCatalogue(id: string, patch: Partial<Catalogue>) {
    setCatalogues(prev => prev.map(c => (c.id === id ? { ...c, ...patch } : c)))
  }

  function deleteCatalogue(id: string) {
    setCatalogues(prev => prev.filter(c => c.id !== id))
  }

  function claimLead(leadId: string) {
    const lead = leads.find(l => l.id === leadId)
    if (!lead) return { ok: false, message: 'Lead not found.' }
    if (purchasedLeads.some(pl => pl.leadId === leadId)) {
      return { ok: false, message: 'You have already claimed this lead.' }
    }
    if (lead.claimedSlots >= lead.totalSlots) {
      return { ok: false, message: 'No remaining slots for this lead.' }
    }
    if (wallet.balance < lead.price) {
      return { ok: false, message: 'Insufficient wallet balance. Add funds first.' }
    }

    const newBalance = wallet.balance - lead.price
    setWallet(w => ({ ...w, balance: newBalance }))
    setWalletTransactions(prev => [
      {
        id: `TXN-${String(prev.length + 1).padStart(3, '0')}`,
        sellerId: wallet.sellerId,
        type: 'debit',
        amount: lead.price,
        reference: lead.id,
        description: `Lead purchase — ${lead.id} (demo)`,
        closingBalance: newBalance,
        status: 'success',
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ])

    setLeads(prev =>
      prev.map(l =>
        l.id === leadId
          ? {
              ...l,
              claimedSlots: l.claimedSlots + 1,
              status: l.claimedSlots + 1 >= l.totalSlots ? 'claimed' : l.status,
            }
          : l
      )
    )

    const buyerContact = {
      name: lead.buyerId === 'B-001' ? 'Ravi Sharma' : 'Arjun Patel',
      phone: lead.buyerId === 'B-001' ? '+91 98765 43210' : '+91 99887 76655',
      email: lead.buyerId === 'B-001' ? 'ravi.sharma@example.com' : 'arjun@example.com',
      businessName: lead.buyerId === 'B-001' ? 'Sharma Polymers Pvt Ltd' : 'Patel Packaging Co.',
    }

    setPurchasedLeads(prev => [
      {
        leadId,
        purchasedAt: new Date().toISOString(),
        claimRef: `CLM-${leadId.replace('LD-', '')}`,
        followUpStatus: 'new',
        notes: 'Claimed in demo; ready to contact buyer.',
        buyerContact,
      },
      ...prev,
    ])

    // Ensure party and chat thread exist
    if (!parties.some(pt => pt.linkedLeadIds.includes(leadId))) {
      setParties(prev => [
        {
          id: `PTY-${String(prev.length + 1).padStart(3, '0')}`,
          sellerId: wallet.sellerId,
          businessName: buyerContact.businessName,
          contactName: buyerContact.name,
          phone: buyerContact.phone,
          email: buyerContact.email,
          address: lead.deliveryLocation,
          source: 'portal',
          linkedLeadIds: [leadId],
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ])
    }

    if (!chats.some(c => c.leadId === leadId)) {
      setChats(prev => [
        {
          id: `CHT-${leadId.replace('LD-', '')}`,
          buyerId: lead.buyerId,
          buyerName: buyerContact.name,
          buyerBusiness: buyerContact.businessName,
          leadId,
          unreadCount: 0,
          messages: [],
        },
        ...prev,
      ])
    }

    return { ok: true, message: `Lead ${leadId} claimed in demo! Buyer contact details unlocked.` }
  }

  function updateLeadFollowUp(leadId: string, patch: Partial<PurchasedLeadRecord>) {
    setPurchasedLeads(prev => prev.map(pl => (pl.leadId === leadId ? { ...pl, ...patch } : pl)))
  }

  function addParty(p: Omit<Party, 'id' | 'createdAt'>): Party {
    const created: Party = {
      ...p,
      id: `PTY-${String(parties.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
    }
    setParties(prev => [created, ...prev])
    return created
  }

  function updateParty(id: string, patch: Partial<Party>) {
    setParties(prev => prev.map(p => (p.id === id ? { ...p, ...patch } : p)))
  }

  function sendChatMessage(
    threadId: string,
    text: string,
    attachmentName?: string,
    sender: 'seller' | 'buyer' = 'seller',
  ) {
    const msg: ChatMessage = {
      id: `MSG-${Date.now()}`,
      sender,
      text,
      attachmentName,
      status: 'sent',
      createdAt: new Date().toISOString(),
    }
    setChats(prev =>
      prev.map(t => (t.id === threadId ? { ...t, messages: [...t.messages, msg] } : t))
    )
  }

  function markChatRead(threadId: string) {
    setChats(prev => prev.map(t => (t.id === threadId ? { ...t, unreadCount: 0 } : t)))
  }

  function createDocument(doc: Omit<TradeDocument, 'id' | 'createdAt' | 'history'>): TradeDocument {
    const prefix = doc.type === 'proforma_invoice' ? 'PI' : doc.type === 'sales_order' ? 'SO' : doc.type === 'purchase_order' ? 'PO' : 'INV'
    const created: TradeDocument = {
      ...doc,
      leadId: doc.source === 'lead' ? doc.leadId : undefined, // Never fabricate leadId for own_partner
      id: `${prefix}-${1000 + documents.length + 1}`,
      createdAt: new Date().toISOString(),
      history: [{ at: new Date().toISOString(), actor: 'S-001', action: `Created ${doc.type.replace('_', ' ')}` }],
    }
    setDocuments(prev => [created, ...prev])
    return created
  }

  function updateDocument(
    id: string,
    patch: Partial<Pick<TradeDocument, 'lineItems' | 'paymentTerms' | 'deliveryTerms' | 'notes' | 'type'>>,
  ) {
    setDocuments(prev =>
      prev.map(d =>
        d.id === id
          ? {
              ...d,
              ...patch,
              history: [
                ...d.history,
                { at: new Date().toISOString(), actor: 'S-001', action: 'Edited document details' },
              ],
            }
          : d
      )
    )
  }

  function updateDocumentStatus(id: string, status: TradeDocument['status'], note?: string) {
    setDocuments(prev =>
      prev.map(d =>
        d.id === id
          ? {
              ...d,
              status,
              history: [...d.history, { at: new Date().toISOString(), actor: 'S-001', action: `Status -> ${status}`, note }],
            }
          : d
      )
    )
  }

  function updateOrderStatus(orderId: string, status: OrderStatus, reason?: string) {
    setOrders(prev =>
      prev.map(o =>
        o.id === orderId
          ? { ...o, orderStatus: status, rejectionReason: reason ?? o.rejectionReason, updatedAt: new Date().toISOString() }
          : o
      )
    )
  }

  function createShipmentForOrder(orderId: string, carrier: string): Shipment {
    const order = orders.find(o => o.id === orderId)
    const created: Shipment = {
      id: `SH-${1000 + shipments.length + 1}`,
      orderId,
      leadId: order?.leadId,
      carrier,
      awb: `${carrier.slice(0, 3).toUpperCase()}-DEMO-${Date.now().toString().slice(-6)}`,
      status: 'booked',
      estimatedDelivery: '2026-12-08T18:00:00Z',
      events: [{ at: new Date().toISOString(), location: 'Surat, Gujarat', description: `Booking created with ${carrier} (demo)` }],
      createdAt: new Date().toISOString(),
    }
    setShipments(prev => [created, ...prev])
    updateOrderStatus(orderId, 'dispatched')
    return created
  }

  function addShipmentEvent(shipmentId: string, location: string, description: string, status?: Shipment['status']) {
    setShipments(prev =>
      prev.map(s =>
        s.id === shipmentId
          ? {
              ...s,
              status: status ?? s.status,
              events: [...s.events, { at: new Date().toISOString(), location, description }],
            }
          : s
      )
    )
  }

  function convertOrderToSale(orderId: string): Sale | null {
    const existing = sales.find(s => s.orderId === orderId)
    if (existing) return existing
    const order = orders.find(o => o.id === orderId)
    if (!order) return null
    const agreedAmount = order.lineItems.reduce((sum, li) => sum + li.qty * li.unitPrice, 0)
    const created: Sale = {
      id: `SALE-${1000 + sales.length + 1}`,
      leadId: order.leadId,
      orderId: order.id,
      buyerId: order.buyerId,
      sellerId: order.sellerId,
      agreedAmount,
      source: order.leadId ? 'portal_lead' : 'own_partner',
      quotationId: order.quotationId,
      createdAt: new Date().toISOString(),
    }
    setSales(prev => [created, ...prev])
    if (order.leadId) {
      updateLeadFollowUp(order.leadId, { followUpStatus: 'converted' })
    }
    return created
  }

  function addPurchase(p: Omit<PurchaseRecord, 'id'>) {
    setPurchases(prev => [{ ...p, id: `PUR-${String(prev.length + 1).padStart(3, '0')}` }, ...prev])
  }

  function addExpense(exp: Omit<ExpenseRecord, 'id' | 'createdAt'>): ExpenseRecord {
    const created: ExpenseRecord = {
      ...exp,
      id: `EXP-${String(expenses.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
    }
    setExpenses(prev => [created, ...prev])
    return created
  }

  function deleteExpense(id: string) {
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

  function addToCart(item: CartItem) {
    setCart(prev => {
      const existing = prev.find(c => c.productId === item.productId)
      if (existing) {
        return prev.map(c => (c.productId === item.productId ? { ...c, qty: c.qty + item.qty } : c))
      }
      return [...prev, item]
    })
  }

  function updateCartQty(productId: string, qty: number) {
    if (qty <= 0) return removeFromCart(productId)
    setCart(prev => prev.map(c => (c.productId === productId ? { ...c, qty } : c)))
  }

  function removeFromCart(productId: string) {
    setCart(prev => prev.filter(c => c.productId !== productId))
  }

  function submitRFQ(rfq: Omit<RFQ, 'id' | 'createdAt'>): RFQ {
    const created: RFQ = {
      ...rfq,
      id: `RFQ-${String(rfqs.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
    }
    setRfqs(prev => [created, ...prev])
    return created
  }

  function respondToQuotation(id: string, status: Quotation['status']) {
    setQuotations(prev => prev.map(q => (q.id === id ? { ...q, status } : q)))
  }

  function createPOFromQuotation(quotationId: string, deliveryAddress: string, notes?: string): PurchaseOrder {
    const q = quotations.find(qt => qt.id === quotationId)!
    const po: PurchaseOrder = {
      id: `PO-${1000 + purchaseOrders.length + 1}`,
      leadId: q.leadId,
      quotationId: q.id,
      buyerId: q.buyerId,
      sellerId: q.sellerId,
      lineItems: q.lineItems,
      deliveryAddress,
      paymentTerms: q.paymentTerms,
      notes,
      status: 'sent',
      createdAt: new Date().toISOString(),
    }
    setPurchaseOrders(prev => [po, ...prev])
    const order: Order = {
      id: `O-${1000 + orders.length + 1}`,
      leadId: q.leadId,
      poId: po.id,
      quotationId: q.id,
      buyerId: q.buyerId,
      sellerId: q.sellerId,
      lineItems: q.lineItems,
      deliveryAddress,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setOrders(prev => [order, ...prev])
    return po
  }

  function createOrderFromCart(sellerId: string, deliveryAddress: string, items: QuotationLineItem[]): Order {
    const order: Order = {
      id: `O-${1000 + orders.length + 1}`,
      buyerId: 'B-001',
      sellerId,
      lineItems: items,
      deliveryAddress,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setOrders(prev => [order, ...prev])
    setCart(prev => prev.filter(c => c.sellerId !== sellerId || c.priceType === 'rfq'))
    return order
  }

  function recordMockPayment(orderId: string, amountPaise: number, method: string, outcome: 'success' | 'failed' | 'pending'): Payment {
    const payment: Payment = {
      id: `PAY-${String(payments.length + 1).padStart(3, '0')}`,
      orderId,
      amount: amountPaise,
      method,
      status: outcome,
      reference: `DEMO-PG-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    }
    setPayments(prev => [payment, ...prev])
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, paymentStatus: outcome, updatedAt: new Date().toISOString() } : o)))
    return payment
  }

  function toggleCategoryStatus(id: string) {
    setCategories(prev =>
      prev.map(c => (c.id === id ? { ...c, status: c.status === 'active' ? 'inactive' : 'active' } : c))
    )
  }

  function addCategory(cat: Omit<Category, 'id'>) {
    setCategories(prev => [...prev, { ...cat, id: `CAT-${String(prev.length + 1).padStart(2, '0')}` }])
  }

  function updateCategory(id: string, patch: Partial<Category>) {
    setCategories(prev => prev.map(c => (c.id === id ? { ...c, ...patch } : c)))
  }

  function toggleLeadPauseAdmin(leadId: string) {
    setLeads(prev =>
      prev.map(l => (l.id === leadId ? { ...l, status: l.status === 'closed' ? 'available' : 'closed' } : l))
    )
  }

  function reviewVerification(id: string, status: VerificationStatus, note: string) {
    setApplications(prev =>
      prev.map(app =>
        app.id === id
          ? {
              ...app,
              status,
              reviewNotes: note,
              auditLog: [
                ...app.auditLog,
                { at: new Date().toISOString(), actor: 'ADM-001', decision: status.replace(/_/g, ' '), note },
              ],
            }
          : app
      )
    )
  }

  function resetDemoFixtures() {
    setWallet({ ...SELLER_WALLET, thresholdAmount: MOCK_CONFIG.walletThresholdInPaise })
    setWalletTransactions(WALLET_TRANSACTIONS)
    setProducts(PRODUCTS)
    setCatalogues(INITIAL_CATALOGUES)
    setStockMovements(INITIAL_STOCK_MOVEMENTS)
    setLeads(LEADS)
    setPurchasedLeads(INITIAL_PURCHASED_LEADS)
    setParties(PARTIES)
    setChats(INITIAL_CHATS)
    setDocuments(DOCUMENTS)
    setOrders(ORDERS)
    setSales(SALES)
    setShipments(SHIPMENTS)
    setPurchases(INITIAL_PURCHASES)
    setExpenses(INITIAL_EXPENSES)
    setCategories(CATEGORIES)
    setRfqs(RFQS)
    setQuotations(QUOTATIONS)
    setPurchaseOrders(PURCHASE_ORDERS)
    setPayments(PAYMENTS)
    setCart(INITIAL_CART)
    setApplications(INITIAL_APPLICATIONS)
  }

  return (
    <MockStoreContext.Provider
      value={{
        wallet,
        walletTransactions,
        products,
        catalogues,
        stockMovements,
        leads,
        purchasedLeads,
        parties,
        chats,
        documents,
        orders,
        sales,
        shipments,
        purchases,
        expenses,
        categories,
        rfqs,
        quotations,
        purchaseOrders,
        payments,
        cart,
        applications,
        addWalletFunds,
        addProduct,
        updateProduct,
        archiveProduct,
        adjustStock,
        createCatalogue,
        updateCatalogue,
        deleteCatalogue,
        claimLead,
        updateLeadFollowUp,
        addParty,
        updateParty,
        sendChatMessage,
        markChatRead,
        createDocument,
        updateDocument,
        updateDocumentStatus,
        updateOrderStatus,
        createShipmentForOrder,
        addShipmentEvent,
        convertOrderToSale,
        addPurchase,
        addExpense,
        deleteExpense,
        addToCart,
        updateCartQty,
        removeFromCart,
        submitRFQ,
        respondToQuotation,
        createPOFromQuotation,
        createOrderFromCart,
        recordMockPayment,
        toggleCategoryStatus,
        addCategory,
        updateCategory,
        toggleLeadPauseAdmin,
        reviewVerification,
        resetDemoFixtures,
      }}
    >
      {children}
    </MockStoreContext.Provider>
  )
}

export const useMockStore = () => useContext(MockStoreContext)

