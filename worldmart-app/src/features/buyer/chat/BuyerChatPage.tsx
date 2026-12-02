// ============================================================
// Buyer Chat — /buyer/chat & /buyer/chat/:id
// Reuses split-pane ChatWorkspace from Buyer perspective
// ============================================================
import { useParams } from 'react-router-dom'
import ChatWorkspace from '@/features/seller/chat/ChatWorkspace'

export default function BuyerChatPage() {
  const { id } = useParams<{ id: string }>()
  return <ChatWorkspace selectedId={id} perspective="buyer" />
}

