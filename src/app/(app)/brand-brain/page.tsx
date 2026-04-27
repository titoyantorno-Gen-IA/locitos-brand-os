import { BrandBrainScreen } from '@/components/brand-brain-screen'
import { ErrorBoundary } from '@/components/error-boundary'

export default function BrandBrainPage() {
  return (
    <ErrorBoundary>
      <BrandBrainScreen />
    </ErrorBoundary>
  )
}
