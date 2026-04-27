'use client'

import { Component, type ReactNode, type ErrorInfo } from 'react'

type Props = {
  children: ReactNode
  fallback?: ReactNode
}

type State = {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="error-boundary">
          <div className="error-boundary-card">
            <span className="error-boundary-icon">⚠️</span>
            <h2 className="error-boundary-title">Algo salió mal</h2>
            <p className="error-boundary-msg">
              {this.state.error?.message ?? 'Error inesperado en la aplicación.'}
            </p>
            <button
              className="error-boundary-btn"
              onClick={() => this.setState({ hasError: false, error: undefined })}
            >
              Intentar de nuevo
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
