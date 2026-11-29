// ============================================================
// Chat Thread — /seller/chat/:id (Split-Pane Real Chat App UI)
// ============================================================
import { useParams } from 'react-router-dom'
import ChatWorkspace from './ChatWorkspace'

export default function ChatThreadPage() {
  const { id } = useParams<{ id: string }>()
  return <ChatWorkspace selectedId={id} />
}
