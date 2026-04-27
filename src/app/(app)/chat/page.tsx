import { ChatShell } from '@/components/chat-shell'
import { ErrorBoundary } from '@/components/error-boundary'

export default function ChatPage() {
  return (
    <ErrorBoundary>
      <ChatShell />
    </ErrorBoundary>
  )
}
