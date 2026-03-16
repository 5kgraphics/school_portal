'use client'

import { useEffect } from 'react'
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('App Error:', error)
  }, [error])

  const handleReportBug = () => {
    const subject = encodeURIComponent(`Error Report: ${error.message}`)
    const body = encodeURIComponent(`
Error Message: ${error.message}
URL: ${window.location.href}
User Agent: ${navigator.userAgent}
Timestamp: ${new Date().toISOString()}
${error.digest ? `Digest: ${error.digest}` : ''}

Stack Trace:
${error.stack || 'Not available'}
    `.trim())

    window.location.href = `mailto:support@turathcollege.edu.ng?subject=${subject}&body=${body}`
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-amber-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-4">
            <div className="flex items-center gap-3 text-white">
              <AlertTriangle className="h-6 w-6" />
              <h2 className="text-xl font-semibold">Something went wrong</h2>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-600 mb-4">
              An error occurred while loading this page. Please try again or contact support if the problem persists.
            </p>

            {/* Error ID */}
            {error.digest && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <span className="text-xs text-gray-500">Error ID: </span>
                <code className="text-xs text-gray-700 font-mono">{error.digest}</code>
              </div>
            )}

            {/* Error Details (Development only) */}
            {process.env.NODE_ENV === 'development' && (
              <details className="mb-4">
                <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 mb-2">
                  View error details
                </summary>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 overflow-auto">
                  <p className="text-sm font-medium text-amber-800 mb-2">
                    {error.name}: {error.message}
                  </p>
                  {error.stack && (
                    <pre className="text-xs text-amber-700 whitespace-pre-wrap overflow-auto max-h-40">
                      {error.stack}
                    </pre>
                  )}
                </div>
              </details>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={reset}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Home className="h-4 w-4" />
                Go Home
              </button>
              <button
                onClick={handleReportBug}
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
