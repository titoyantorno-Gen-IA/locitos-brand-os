import { PiecesLibrary } from '@/components/pieces-library'
import { ErrorBoundary } from '@/components/error-boundary'

export default function PiecesPage() {
  return (
    <ErrorBoundary>
      <PiecesLibrary />
    </ErrorBoundary>
  )
}
