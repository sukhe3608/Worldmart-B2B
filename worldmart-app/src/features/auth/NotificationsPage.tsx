// ============================================================
// Notifications Page — /notifications (Phase 2.6, PDF p.3)
// ============================================================
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDemoAuth } from '@/app/DemoAuthProvider'
import AccountShell from './AccountShell'

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDemoAuth()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  const unreadCount = notifications.filter(n => !n.read).length
  const visible = filter === 'unread' ? notifications.filter(n => !n.read) : notifications

  return (
    <AccountShell
      title="Notifications & Activity"
      subtitle="Stay updated on buying leads, quotations, orders and verification status."
    >
      <div className="card" style={{ padding: 'var(--space-5)', maxWidth: 820 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={markAllNotificationsRead}>
              Mark all as read
            </button>
          )}
        </div>

        {visible.length === 0 ? (
          <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-muted)' }}>
            No {filter === 'unread' ? 'unread ' : ''}notifications right now.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {visible.map(item => (
              <div
                key={item.id}
                style={{
                  padding: 'var(--space-4) 0',
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 'var(--space-4)',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flex: 1 }}>
                  <span
                    className={`status-dot ${item.read ? 'status-dot-muted' : 'status-dot-green status-dot-pulse'}`}
                    style={{ marginTop: 6 }}
                    aria-label={item.read ? 'Read' : 'Unread'}
                  />
                  <div>
                    <div style={{ fontWeight: item.read ? 500 : 700, color: 'var(--color-heading)' }}>
                      {item.title}
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-body)', margin: '2px 0 4px' }}>
                      {item.body}
                    </p>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                      {new Date(item.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {!item.read && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => markNotificationRead(item.id)}
                    >
                      Mark read
                    </button>
                  )}
                  {item.linkTo && (
                    <Link
                      to={item.linkTo}
                      className="btn btn-ghost btn-sm"
                      onClick={() => markNotificationRead(item.id)}
                    >
                      Open →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountShell>
  )
}
