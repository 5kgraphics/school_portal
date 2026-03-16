'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react'

// ============================================
// TYPES
// ============================================

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
  showDetails?: boolean
  resetKeys?: unknown[]
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  errorId: string | null
}

// ============================================
// ERROR BOUNDARY CLASS COMPONENT
// ============================================

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    }
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo })

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group('🔴 Error Boundary Caught an Error')
      console.error('Error:', error)
      console.error('Component Stack:', errorInfo.componentStack)
      console.groupEnd()
    }

    // Call optional error handler
    this.props.onError?.(error, errorInfo)

    // Track error using the frontend error monitor
    this.trackError(error, errorInfo)
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    const { hasError } = this.state
    const { resetKeys } = this.props

    // Reset error state if resetKeys changed
    if (hasError && resetKeys && prevProps.resetKeys) {
      const hasKeyChanged = resetKeys.some(
        (key, index) => key !== prevProps.resetKeys?.[index]
      )
      if (hasKeyChanged) {
        this.reset()
      }
    }
  }

  private trackError(error: Error, errorInfo: ErrorInfo): void {
    // Send error to logging service
    fetch('/api/log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'client-error',
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {
      // Ignore logging errors
    })
  }

  reset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    })
  }

  handleRetry = (): void => {
    this.reset()
  }

  handleGoHome = (): void => {
    window.location.href = '/'
  }

  handleReportBug = (): void => {
    const { error, errorId } = this.state
    const subject = encodeURIComponent(`Error Report: ${error?.message || 'Unknown Error'}`)
    const body = encodeURIComponent(`
Error ID: ${errorId}
Error Message: ${error?.message}
URL: ${window.location.href}
User Agent: ${navigator.userAgent}
Timestamp: ${new Date().toISOString()}

Stack Trace:
${error?.stack || 'Not available'}
    `.trim())

    window.location.href = `mailto:support@turathcollege.edu.ng?subject=${subject}&body=${body}`
  }

  render(): ReactNode {
    const { hasError, error, errorInfo, errorId } = this.state
    const { children, fallback, showDetails } = this.props

    if (hasError) {
      // Use custom fallback if provided
      if (fallback) {
        return fallback
      }

      // Default error UI
      return (
        <div className="min-h-[400px] flex items-center justify-center p-4">
          <div className="max-w-lg w-full">
            <div className="bg-white rounded-2xl shadow-xl border border-red-100 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4">
                <div className="flex items-center gap-3 text-white">
                  <AlertTriangle className="h-6 w-6" />
                  <h2 className="text-xl font-semibold">Something went wrong</h2>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-gray-600 mb-4">
                  We apologize for the inconvenience. An unexpected error has occurred.
                </p>

                {/* Error ID */}
                {errorId && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <span className="text-xs text-gray-500">Error ID: </span>
                    <code className="text-xs text-gray-700 font-mono">{errorId}</code>
                  </div>
                )}

                {/* Error Details (development or showDetails enabled) */}
                {(showDetails || process.env.NODE_ENV === 'development') && error && (
                  <details className="mb-4">
                    <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 mb-2">
                      View error details
                    </summary>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 overflow-auto">
                      <p className="text-sm font-medium text-red-800 mb-2">
                        {error.name}: {error.message}
                      </p>
                      <pre className="text-xs text-red-600 whitespace-pre-wrap overflow-auto max-h-40">
                        {error.stack}
                      </pre>
                      {errorInfo?.componentStack && (
                        <div className="mt-2 pt-2 border-t border-red-200">
                          <p className="text-xs font-medium text-red-700 mb-1">Component Stack:</p>
                          <pre className="text-xs text-red-600 whitespace-pre-wrap overflow-auto max-h-40">
                            {errorInfo.componentStack}
                          </pre>
                        </div>
                      )}
                    </div>
                  </details>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={this.handleRetry}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </button>
                  <button
                    onClick={this.handleGoHome}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Home className="h-4 w-4" />
                    Go Home
                  </button>
                  <button
                    onClick={this.handleReportBug}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Bug className="h-4 w-4" />
                    Report Bug
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return children
  }
}

// ============================================
// FUNCTIONAL WRAPPER
// ============================================

interface ErrorWrapperProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
  showDetails?: boolean
  resetKeys?: unknown[]
}

export function ErrorWrapper({
  children,
  fallback,
  onError,
  showDetails = false,
  resetKeys,
}: ErrorWrapperProps): ReactNode {
  return (
    <ErrorBoundary
      fallback={fallback}
      onError={onError}
      showDetails={showDetails}
      resetKeys={resetKeys}
    >
      {children}
    </ErrorBoundary>
  )
}

// ============================================
// HOOK FOR ERROR BOUNDARY
// ============================================

import { useContext, createContext, useCallback } from 'react'

interface ErrorBoundaryContextValue {
  showError: (error: Error) => void
}

const ErrorBoundaryContext = createContext<ErrorBoundaryContextValue | null>(null)

export function useErrorBoundary(): (error: Error) => void {
  const context = useContext(ErrorBoundaryContext)
  
  // Always call useCallback at the top level
  const throwFallback = useCallback((error: Error) => {
    throw error
  }, [])
  
  if (!context) {
    // Return a fallback function that throws
    return throwFallback
  }
  
  return context.showError
}

export default ErrorBoundary
