# WorldMart B2B — Frontend

Premium B2B marketplace frontend built with React + TypeScript + Vite.

## Setup

> Requires Node.js 18+ and pnpm

```bash
# Install Node.js from https://nodejs.org (LTS version)
# Then install pnpm:
npm install -g pnpm

# Install dependencies
cd worldmart-app
pnpm install

# Start dev server
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173)

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start development server (`http://localhost:5173`) |
| `npm run build` | TypeScript compile + Vite production build |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm test` | Run domain & acceptance tests (`node --test tests/acceptance.test.ts`) |
| `npm run lint` | ESLint check (`eslint src --max-warnings 0`) |
| `npm run preview` | Preview production build |

## Demo roles

Use the role cards on the homepage to enter each portal:

| Role | Entry point | Demo user |
|---|---|---|
| Buyer | `/buyer` | B-001 — Ravi Sharma |
| Seller | `/seller` | S-001 — Priya Mehta |
| Dual role | `/account` | U-003 — Arjun Patel |
| Admin | `/admin` | ADM-001 — Admin User |

> **All data is synthetic.** No real payments, messages, verifications or transactions.

## Key fixture IDs (trace the lead journey)

```
Lead:     LD-1001
Quote:    Q-1001
PO:       PO-1001
Order:    O-1001
Invoice:  INV-1001
Shipment: SH-1001
Sale:     SALE-1001
```

## Mock values (not production policy)

- Lead price: ₹20 per lead (illustrative, unconfirmed)
- Wallet threshold: ₹300 (illustrative, unconfirmed)
- Max lead slots: 7 (PDF p.31, confirm with backend)

## Build phases

| Phase | Status | Scope |
|---|---|---|
| 0 | ✅ Done | Scaffold, tokens, fixtures, router, layouts, stubs |
| 1 | ✅ Done | Full public homepage (all 10 sections, light/dark, SVG icons, RFQ validation) |
| 2 | ✅ Done | Auth & account pages (6 pages: register, OTP verify, business profile, verification docs, account hub, notifications) |
| 3 | ✅ Done | Seller portal (32 screens: dashboard, wallet, inventory/catalogues/stock, leads, parties, chat, documents, orders, sales, logistics, purchases, future placeholders) |
| 4 | ✅ Done | Buyer portal (20 screens: dashboard, product search/detail, supplier profile, cart, checkout, RFQs, quotations, POs, demo payments, orders & tracking) |
| 5 | ✅ Done | Admin portal (6 screens: dashboard, business verifications & audit log, category tree, lead distribution monitoring + role UX guard) |
| 6 | ✅ Done | Motion UI (`motion.css`, timelines, route transitions, reduced-motion), wallet ledger reconciliation, and acceptance tests |

## Architecture

```
src/
  app/          ThemeProvider, DemoAuthProvider, MockStoreProvider, Router
  styles/       tokens.css, global.css, typography.css, components.css, portal.css, motion.css
  components/   Icons, PublicNav, PortalUI (PageHeader, StatusBadge, EntityChip, ConfirmDialog, Timeline)
  layouts/      PublicLayout, SellerLayout, BuyerLayout, AdminLayout
  features/     marketplace/, auth/, seller/, buyer/, admin/, system/
  domain/       types.ts — all entity shapes
  fixtures/     seed.ts — synthetic mock data (reconciled wallet & LD-1001 trace)
tests/
  acceptance.test.ts  Fixture & domain integrity tests
```

## Persistence & Mock Limitations

- Only the non-sensitive theme preference (`wm_theme`) is persisted in `localStorage`.
- All business entities, leads, wallet balances, orders, chats, and verification states live in browser memory (`MockStoreProvider` & `DemoAuthProvider`) and reset on reload or via the **Reset demo data** button in portal banners.
- Payments, OTP, WhatsApp-style chat, PDF downloads, and carrier tracking are visibly labeled demo simulations.

## Open questions

See `../open-questions.md` — 10 items covering lead creation, pricing, document lifecycle,
RFQ policy, integrations and final scope. Do not enforce unconfirmed rules as production policy.

## Security note

The frontend is NOT an authorization boundary. All auth, roles, pricing, lead slots and
payments must be verified by the backend. Disabled controls and mock guards guide users only.

