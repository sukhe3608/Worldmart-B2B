// ============================================================
// ChatWorkspace — Real Split-Pane Chat Application UI
// Shared by /seller/chat(/id) and /buyer/chat(/id)
// Explicitly labeled DEMO (no live WhatsApp API)
// ============================================================
import { useState, useEffect, useRef, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMockStore } from '@/app/MockStoreProvider'
import { PageHeader, EntityChip, EmptyState } from '@/components/PortalUI'
import { ChevronRightIcon } from '@/components/Icons'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import './chat.css'

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('')
}

interface ChatWorkspaceProps {
  selectedId?: string
  perspective?: 'seller' | 'buyer'
}

export default function ChatWorkspace({
  selectedId,
  perspective = 'seller',
}: ChatWorkspaceProps) {
  const { chats, parties, sendChatMessage, markChatRead } = useMockStore()
  const [search, setSearch] = useState('')
  const [text, setText] = useState('')
  const [attachment, setAttachment] = useState<string | undefined>(undefined)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const isBuyer = perspective === 'buyer'
  const basePath = isBuyer ? '/buyer/chat' : '/seller/chat'

  const activeThread = selectedId
    ? chats.find(c => c.id === selectedId)
    : chats[0]

  const getPeerBusiness = (buyerBiz: string) =>
    isBuyer ? 'PolyTech Polymers India' : buyerBiz

  const getPeerName = (buyerName: string) =>
    isBuyer ? 'Priya Mehta (Supplier)' : buyerName

  useDocumentTitle(
    activeThread
      ? `Chat · ${getPeerBusiness(activeThread.buyerBusiness)}`
      : 'Chat',
  )

  useEffect(() => {
    if (activeThread && activeThread.unreadCount > 0) {
      markChatRead(activeThread.id)
    }
  }, [activeThread, markChatRead])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' })
  }, [activeThread?.id, activeThread?.messages.length])

  const filteredChats = chats.filter(c => {
    if (!search.trim()) return true
    const q = search.trim().toLowerCase()
    const peerBiz = getPeerBusiness(c.buyerBusiness).toLowerCase()
    const peerName = getPeerName(c.buyerName).toLowerCase()
    return (
      peerBiz.includes(q) ||
      peerName.includes(q) ||
      (c.leadId ?? '').toLowerCase().includes(q) ||
      (c.orderId ?? '').toLowerCase().includes(q)
    )
  })

  const party = !isBuyer && activeThread
    ? parties.find(p => activeThread.leadId && p.linkedLeadIds.includes(activeThread.leadId))
    : undefined

  function handleSend(e: FormEvent) {
    e.preventDefault()
    if (!activeThread || (!text.trim() && !attachment)) return
    sendChatMessage(
      activeThread.id,
      text.trim() || `Shared attachment: ${attachment}`,
      attachment,
      perspective,
    )
    setText('')
    setAttachment(undefined)
  }

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle={
          isBuyer
            ? 'Direct supplier conversations (Demo UI — synced in memory with Seller Chat).'
            : 'Direct buyer conversations (Demo UI — not connected to live WhatsApp).'
        }
        breadcrumbs={[
          { label: isBuyer ? 'Buyer' : 'Seller', to: isBuyer ? '/buyer' : '/seller' },
          { label: 'Chat' },
        ]}
        actions={<span className="badge badge-warning">DEMO CHAT</span>}
      />

      {chats.length === 0 ? (
        <EmptyState
          title="No conversations yet"
          message={
            isBuyer
              ? 'Post an RFQ or enquire on a product to start a conversation with a supplier.'
              : 'Claim a buying lead to start a conversation with the buyer.'
          }
          action={
            <Link to={isBuyer ? '/products' : '/seller/leads'} className="btn btn-primary btn-sm">
              {isBuyer ? 'Browse products' : 'Browse leads'}
            </Link>
          }
        />
      ) : (
        <div className={`chat-app-shell${selectedId ? ' has-active' : ''}`}>
          {/* Left Pane: Conversation List */}
          <aside className="chat-sidebar" aria-label="Conversations list">
            <div className="chat-sidebar-head">
              <div className="chat-sidebar-title-row">
                <h2>Chats ({chats.length})</h2>
                <span className="badge badge-green">Demo</span>
              </div>
              <label htmlFor="ch-search" className="sr-only">Search conversations</label>
              <input
                id="ch-search"
                type="search"
                className="chat-search-input"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={isBuyer ? 'Search supplier or Order ID…' : 'Search buyer or Lead ID…'}
              />
            </div>

            <div className="chat-thread-list">
              {filteredChats.length === 0 ? (
                <div style={{ padding: 'var(--space-6)', textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                  No matching conversations
                </div>
              ) : (
                filteredChats.map(thread => {
                  const last = thread.messages[thread.messages.length - 1]
                  const isActive = activeThread?.id === thread.id
                  const peerBiz = getPeerBusiness(thread.buyerBusiness)
                  return (
                    <Link
                      key={thread.id}
                      to={`${basePath}/${thread.id}`}
                      className={`chat-thread-item${isActive ? ' is-active' : ''}`}
                    >
                      <div className="chat-avatar" aria-hidden="true">
                        {getInitials(peerBiz)}
                        <span className="chat-avatar-dot" />
                      </div>
                      <div className="chat-thread-meta">
                        <div className="chat-thread-top">
                          <span className="chat-thread-name">{peerBiz}</span>
                          {last && (
                            <span className="chat-thread-time">
                              {new Date(last.createdAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                        </div>
                        <div className="chat-thread-bottom">
                          <span className="chat-thread-preview">
                            {last ? last.text : 'No messages yet — say hello.'}
                          </span>
                          {thread.unreadCount > 0 && (
                            <span className="chat-unread-pill">{thread.unreadCount}</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  )
                })
              )}
            </div>
          </aside>

          {/* Right Pane: Active Message Thread */}
          <section className="chat-main" aria-label="Active conversation">
            {!activeThread ? (
              <div className="chat-empty-pane">
                <div>
                  <h3 style={{ margin: '0 0 6px' }}>Select a conversation</h3>
                  <p style={{ fontSize: 'var(--text-sm)', margin: 0 }}>
                    Choose a thread from the left to view messages.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <header className="chat-main-header">
                  <div className="chat-main-peer">
                    <Link
                      to={basePath}
                      className="btn btn-ghost btn-sm chat-back-btn"
                      aria-label="Back to conversations"
                    >
                      <ChevronRightIcon size={15} style={{ transform: 'rotate(180deg)' }} />
                    </Link>
                    <div className="chat-avatar" aria-hidden="true">
                      {getInitials(getPeerBusiness(activeThread.buyerBusiness))}
                    </div>
                    <div>
                      <div className="chat-main-peer-name">
                        {getPeerBusiness(activeThread.buyerBusiness)}
                      </div>
                      <div className="chat-main-peer-sub">
                        <span>{getPeerName(activeThread.buyerName)}</span>
                        {!isBuyer && activeThread.leadId && (
                          <EntityChip
                            id={activeThread.leadId}
                            label="Lead"
                            to={`/seller/leads/${activeThread.leadId}`}
                          />
                        )}
                        {activeThread.orderId && (
                          <EntityChip
                            id={activeThread.orderId}
                            label="Order"
                            to={
                              isBuyer
                                ? `/buyer/orders/${activeThread.orderId}`
                                : `/seller/orders/${activeThread.orderId}`
                            }
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="chat-main-actions">
                    {isBuyer ? (
                      <>
                        <Link to="/suppliers/S-001" className="btn btn-secondary btn-sm">
                          Supplier profile
                        </Link>
                        <Link to="/buyer/rfqs/new" className="btn btn-primary btn-sm">
                          Post RFQ
                        </Link>
                      </>
                    ) : (
                      <>
                        {party && (
                          <Link to={`/seller/parties/${party.id}`} className="btn btn-secondary btn-sm">
                            Buyer profile
                          </Link>
                        )}
                        {activeThread.leadId && (
                          <Link
                            to={`/seller/documents/new?source=lead&leadId=${activeThread.leadId}`}
                            className="btn btn-primary btn-sm"
                          >
                            Create PI / Quote
                          </Link>
                        )}
                      </>
                    )}
                  </div>
                </header>

                <div className="chat-messages">
                  <div className="chat-date-divider">Demo Conversation · Synthetic Thread</div>

                  {activeThread.messages.length === 0 ? (
                    <div className="chat-empty-pane">
                      <p style={{ fontSize: 'var(--text-sm)', margin: 0 }}>
                        No messages yet. Start the conversation below.
                      </p>
                    </div>
                  ) : (
                    activeThread.messages.map(m => {
                      const isMine = m.sender === perspective
                      return (
                        <div
                          key={m.id}
                          className={`chat-bubble-row ${isMine ? 'is-seller' : 'is-buyer'}`}
                        >
                          <div className="chat-bubble">
                            <div>{m.text}</div>
                            {m.attachmentName && (
                              <div className="chat-bubble-attachment">
                                Attachment (demo): <code>{m.attachmentName}</code>
                              </div>
                            )}
                            <div className="chat-bubble-foot">
                              {new Date(m.createdAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                              {isMine && ` · ✓ ${m.status} (demo)`}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form className="chat-composer" onSubmit={handleSend}>
                  {attachment && (
                    <div
                      style={{
                        fontSize: 'var(--text-xs)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        background: 'var(--color-surface-soft)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <span>Attached: <code>{attachment}</code></span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setAttachment(undefined)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  <div className="chat-composer-row">
                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', flexShrink: 0 }}>
                      Attach
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="sr-only"
                        onChange={e => setAttachment(e.target.files?.[0]?.name)}
                      />
                    </label>
                    <label htmlFor="chat-input" className="sr-only">Message text</label>
                    <input
                      id="chat-input"
                      className="chat-composer-input"
                      value={text}
                      onChange={e => setText(e.target.value)}
                      placeholder={`Message ${getPeerName(activeThread.buyerName)}…`}
                    />
                    <button type="submit" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                      Send (Demo)
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
