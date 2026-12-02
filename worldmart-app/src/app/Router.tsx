// ============================================================
// App Router — lazy-loaded routes for all pages
// Lazy loading: fixes unused-import TS errors + improves perf
// ============================================================
import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'

import PublicLayout from '@/layouts/PublicLayout'
import SellerLayout from '@/layouts/SellerLayout'
import BuyerLayout from '@/layouts/BuyerLayout'
import AdminLayout from '@/layouts/AdminLayout'

// System pages (eager — always needed)
import NotFoundPage from '@/features/system/NotFoundPage'
import AccessDeniedPage from '@/features/system/AccessDeniedPage'

// ── Lazy page loader helper ──────────────────────────────────
function lazy_(importFn: () => Promise<{ default: React.ComponentType }>) {
  const Component = lazy(importFn)
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  )
}

function PageLoader() {
  return (
    <div style={{ padding: 'var(--space-8)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)', color: 'var(--color-muted)' }}>
      <span className="skeleton" style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0 }} />
      Loading…
    </div>
  )
}

const router = createBrowserRouter([
  // ── Public ──────────────────────────────────────────────
  {
    element: <PublicLayout><Outlet /></PublicLayout>,
    children: [
      { path: '/', element: lazy_(() => import('@/features/marketplace/HomePage')) },
      { path: '/products', element: lazy_(() => import('@/features/marketplace/ProductsPage')) },
      { path: '/products/:id', element: lazy_(() => import('@/features/marketplace/ProductDetailPage')) },
      { path: '/suppliers/:id', element: lazy_(() => import('@/features/marketplace/SupplierPage')) },
      { path: '/terms', element: lazy_(() => import('@/features/legal/TermsPage')) },
      { path: '/privacy', element: lazy_(() => import('@/features/legal/PrivacyPage')) },
    ],
  },

  // ── Auth & Account ───────────────────────────────────────
  { path: '/register', element: lazy_(() => import('@/features/auth/RegisterPage')) },
  { path: '/verify', element: lazy_(() => import('@/features/auth/VerifyPage')) },
  { path: '/account', element: lazy_(() => import('@/features/auth/AccountPage')) },
  { path: '/account/business', element: lazy_(() => import('@/features/auth/BusinessProfilePage')) },
  { path: '/account/verification', element: lazy_(() => import('@/features/auth/VerificationDocsPage')) },
  { path: '/notifications', element: lazy_(() => import('@/features/auth/NotificationsPage')) },

  // ── Seller Portal ────────────────────────────────────────
  {
    path: '/seller',
    element: <SellerLayout><Outlet /></SellerLayout>,
    children: [
      { index: true, element: lazy_(() => import('@/features/seller/SellerDashboard')) },
      { path: 'wallet', element: lazy_(() => import('@/features/seller/wallet/WalletPage')) },
      { path: 'wallet/add', element: lazy_(() => import('@/features/seller/wallet/AddFundsPage')) },
      { path: 'wallet/transactions', element: lazy_(() => import('@/features/seller/wallet/TransactionsPage')) },
      { path: 'inventory', element: lazy_(() => import('@/features/seller/inventory/InventoryPage')) },
      { path: 'inventory/new', element: lazy_(() => import('@/features/seller/inventory/InventoryNewPage')) },
      { path: 'inventory/:id', element: lazy_(() => import('@/features/seller/inventory/InventoryDetailPage')) },
      { path: 'catalogues', element: lazy_(() => import('@/features/seller/inventory/CataloguesPage')) },
      { path: 'stock', element: lazy_(() => import('@/features/seller/inventory/StockPage')) },
      { path: 'stock/movements', element: lazy_(() => import('@/features/seller/inventory/StockMovementsPage')) },
      { path: 'leads', element: lazy_(() => import('@/features/seller/leads/LeadsPage')) },
      { path: 'leads/purchased', element: lazy_(() => import('@/features/seller/leads/PurchasedLeadsPage')) },
      { path: 'leads/:id', element: lazy_(() => import('@/features/seller/leads/LeadDetailPage')) },
      { path: 'parties', element: lazy_(() => import('@/features/seller/parties/PartiesPage')) },
      { path: 'parties/:id', element: lazy_(() => import('@/features/seller/parties/PartyDetailPage')) },
      { path: 'chat', element: lazy_(() => import('@/features/seller/chat/ChatListPage')) },
      { path: 'chat/:id', element: lazy_(() => import('@/features/seller/chat/ChatThreadPage')) },
      { path: 'documents', element: lazy_(() => import('@/features/seller/documents/DocumentsPage')) },
      { path: 'documents/new', element: lazy_(() => import('@/features/seller/documents/DocumentNewPage')) },
      { path: 'documents/:id', element: lazy_(() => import('@/features/seller/documents/DocumentDetailPage')) },
      { path: 'orders', element: lazy_(() => import('@/features/seller/orders/OrdersPage')) },
      { path: 'orders/:id', element: lazy_(() => import('@/features/seller/orders/OrderDetailPage')) },
      { path: 'sales', element: lazy_(() => import('@/features/seller/sales/SalesPage')) },
      { path: 'sales/:id', element: lazy_(() => import('@/features/seller/sales/SaleDetailPage')) },
      { path: 'logistics', element: lazy_(() => import('@/features/seller/logistics/LogisticsPage')) },
      { path: 'logistics/:orderId/partner', element: lazy_(() => import('@/features/seller/logistics/LogisticsPartnerPage')) },
      { path: 'shipments/:id', element: lazy_(() => import('@/features/seller/logistics/ShipmentDetailPage')) },
      { path: 'purchases', element: lazy_(() => import('@/features/seller/purchases/PurchasesPage')) },
      { path: 'purchases/new', element: lazy_(() => import('@/features/seller/purchases/PurchasesNewPage')) },
      { path: 'purchases/:id', element: lazy_(() => import('@/features/seller/purchases/PurchaseDetailPage')) },
      { path: 'accounting', element: lazy_(() => import('@/features/seller/finance/AccountingPage')) },
      { path: 'expenses', element: lazy_(() => import('@/features/seller/finance/ExpensesPage')) },
    ],
  },

  // ── Buyer Portal ─────────────────────────────────────────
  {
    path: '/buyer',
    element: <BuyerLayout><Outlet /></BuyerLayout>,
    children: [
      { index: true, element: lazy_(() => import('@/features/buyer/BuyerDashboard')) },
      { path: 'cart', element: lazy_(() => import('@/features/buyer/cart/CartPage')) },
      { path: 'checkout', element: lazy_(() => import('@/features/buyer/cart/CheckoutPage')) },
      { path: 'rfqs', element: lazy_(() => import('@/features/buyer/rfq/RFQListPage')) },
      { path: 'rfqs/new', element: lazy_(() => import('@/features/buyer/rfq/RFQNewPage')) },
      { path: 'rfqs/:id', element: lazy_(() => import('@/features/buyer/rfq/RFQDetailPage')) },
      { path: 'quotations', element: lazy_(() => import('@/features/buyer/quotations/QuotationsPage')) },
      { path: 'quotations/:id', element: lazy_(() => import('@/features/buyer/quotations/QuotationDetailPage')) },
      { path: 'purchase-orders', element: lazy_(() => import('@/features/buyer/po/POListPage')) },
      { path: 'purchase-orders/new', element: lazy_(() => import('@/features/buyer/po/PONewPage')) },
      { path: 'purchase-orders/:id', element: lazy_(() => import('@/features/buyer/po/PODetailPage')) },
      { path: 'payments', element: lazy_(() => import('@/features/buyer/payments/PaymentHistoryPage')) },
      { path: 'payments/result', element: lazy_(() => import('@/features/buyer/payments/PaymentResultPage')) },
      { path: 'payments/:orderId', element: lazy_(() => import('@/features/buyer/payments/PaymentPage')) },
      { path: 'orders', element: lazy_(() => import('@/features/buyer/orders/OrdersPage')) },
      { path: 'orders/:id', element: lazy_(() => import('@/features/buyer/orders/OrderDetailPage')) },
      { path: 'orders/:id/tracking', element: lazy_(() => import('@/features/buyer/orders/OrderTrackingPage')) },
      { path: 'chat', element: lazy_(() => import('@/features/buyer/chat/BuyerChatPage')) },
      { path: 'chat/:id', element: lazy_(() => import('@/features/buyer/chat/BuyerChatPage')) },
    ],
  },

  // ── Admin Portal ─────────────────────────────────────────
  {
    path: '/admin',
    element: <AdminLayout><Outlet /></AdminLayout>,
    children: [
      { index: true, element: lazy_(() => import('@/features/admin/AdminDashboard')) },
      { path: 'verifications', element: lazy_(() => import('@/features/admin/VerificationsPage')) },
      { path: 'verifications/:id', element: lazy_(() => import('@/features/admin/VerificationDetailPage')) },
      { path: 'categories', element: lazy_(() => import('@/features/admin/CategoriesPage')) },
      { path: 'leads', element: lazy_(() => import('@/features/admin/LeadsPage')) },
      { path: 'leads/:id', element: lazy_(() => import('@/features/admin/LeadDetailPage')) },
    ],
  },

  // ── System ───────────────────────────────────────────────
  { path: '/access-denied', element: <AccessDeniedPage /> },
  { path: '*', element: <NotFoundPage /> },
], {
  basename: import.meta.env.BASE_URL,
})

export default function AppRouter() {
  return <RouterProvider router={router} />
}
