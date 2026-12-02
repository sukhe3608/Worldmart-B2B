// ============================================================
// Account Overview Hub — /account
// Strictly reflects the signed-in user's role:
//   - buyer: Buyer Portal only (no dual mode, no seller KYC)
//   - seller: Seller Portal only + Business/KYC verification
//   - both: Both Buyer & Seller portals + Business/KYC verification
//   - admin: Portal Owner Admin Portal only
// ============================================================
import { Link, useNavigate } from 'react-router-dom'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import AccountShell from './AccountShell'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function AccountPage() {
  useDocumentTitle('My Account')
  const {
    currentUser,
    currentRole,
    activePortalRole,
    businessProfile,
    verificationDocs,
    notifications,
    setActivePortalRole,
    signOut,
  } = useDemoAuth()
  const navigate = useNavigate()

  const user = currentUser
  const unreadNotifs = notifications.filter(n => !n.read)
  const needsSellerKyc = currentRole === 'seller' || currentRole === 'both'
  const canUseBuyer = currentRole === 'buyer' || currentRole === 'both'
  const canUseSeller = currentRole === 'seller' || currentRole === 'both'

  const hasProfile = businessProfile.status === 'submitted'
  const hasVerifiedDoc = verificationDocs.some(d => d.status === 'verified')
  const completion = !user
    ? 0
    : needsSellerKyc
      ? Math.min(100, (hasProfile ? 60 : 30) + (hasVerifiedDoc ? 40 : 15))
      : user.profileCompletion

  function handleOpenPortal(portal: 'buyer' | 'seller') {
    setActivePortalRole(portal)
    navigate(portal === 'buyer' ? '/buyer' : '/seller')
  }

  if (!user) {
    return (
      <AccountShell
        title="Account Access"
        subtitle="Sign in or register as a Buyer, Seller, or Dual-Role business."
      >
        <div className="card" style={{ padding: 'var(--space-6)', maxWidth: 520 }}>
          <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 8 }}>You are currently browsing as a guest</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
            Sign in with your credentials or create an account to access your Buyer or Seller workspace.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-sm">Sign In / Register</Link>
            <Link to="/products" className="btn btn-secondary btn-sm">Browse Products</Link>
          </div>
        </div>
      </AccountShell>
    )
  }

  return (
    <AccountShell
      title="My Account"
      subtitle={`Signed in as ${user.name} (${currentRole?.toUpperCase()})`}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 'var(--space-5)' }}>
        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-2)' }}>Account Details</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
            Signed in as <strong>{user.name}</strong> ({user.id})<br />
            Account role: <span className="badge badge-green" style={{ marginLeft: 4 }}>{currentRole}</span>
          </p>

          {currentRole === 'both' && (
            <div style={{ padding: 'var(--space-3)', background: 'var(--color-surface-soft)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-4)' }}>
              Dual-mode account active · Current workspace: <strong>{activePortalRole}</strong>. Switch freely between Buyer and Seller portals on the right.
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                signOut()
                navigate('/')
              }}
            >
              Sign out
            </button>
          </div>
        </section>

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <h2 style={{ fontSize: 'var(--text-md)', marginBottom: 'var(--space-2)' }}>Your Portal</h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-4)' }}>
            {currentRole === 'both'
              ? 'Your dual-role account has access to both Buyer and Seller workspaces.'
              : currentRole === 'admin'
                ? 'Portal Owner workspace for verifying seller businesses and managing categories.'
                : `Your account is configured for the ${currentRole} portal only.`}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {canUseBuyer && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>Buyer Portal</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Shop products, RFQs, quotes, orders</div>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => handleOpenPortal('buyer')}>
                  Open Buyer Portal
                </button>
              </div>
            )}

            {canUseSeller && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>Seller Portal</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Wallet, inventory, leads, sales, dispatch</div>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => handleOpenPortal('seller')}>
                  Open Seller Portal
                </button>
              </div>
            )}

            {currentRole === 'admin' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--color-heading)' }}>Portal Owner Admin</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Verify seller KYC, categories &amp; leads</div>
                </div>
                <Link to="/admin" className="btn btn-primary btn-sm">Open Admin Portal</Link>
              </div>
            )}
          </div>
        </section>

        {needsSellerKyc && (
          <section className="card" style={{ padding: 'var(--space-5)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
              <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Seller Verification &amp; KYC</h2>
              <strong style={{ color: 'var(--color-green)' }}>{completion}%</strong>
            </div>
            <div className="progress-track" role="progressbar" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${completion}%` }} />
            </div>

            <ul style={{ marginTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 'var(--text-sm)' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span>Business profile ({businessProfile.status})</span>
                <Link to="/account/business" style={{ color: 'var(--color-green)', fontWeight: 700 }}>Update profile →</Link>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <span>Verification docs ({verificationDocs.length})</span>
                <Link to="/account/verification" style={{ color: 'var(--color-green)', fontWeight: 700 }}>Manage docs →</Link>
              </li>
            </ul>
          </section>
        )}

        <section className="card" style={{ padding: 'var(--space-5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
            <h2 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Notifications &amp; Activity</h2>
            <Link to="/notifications" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-green)', fontWeight: 700 }}>
              View all ({unreadNotifs.length} unread) →
            </Link>
          </div>

          {notifications.slice(0, 3).map(n => (
            <div key={n.id} style={{ paddingBlock: 'var(--space-2)', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <span className={`status-dot ${n.read ? 'status-dot-muted' : 'status-dot-green'}`} style={{ marginTop: 6 }} />
              <div>
                <div style={{ fontSize: 'var(--text-sm)', fontWeight: n.read ? 400 : 700 }}>{n.title}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{n.body}</div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </AccountShell>
  )
}
