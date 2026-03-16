'use client'

import { ErrorBoundary } from '@/components/error-boundary/ErrorBoundary'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
          <div className="max-w-lg w-full">
            <div className="bg-white rounded-2xl shadow-xl border border-red-100 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4">
                <div className="flex items-center gap-3 text-white">
                  <AlertTriangle className="h-6 w-6" />
                  <h2 className="text-xl font-semibold">Critical Error</h2>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-gray-600 mb-4">
                  A critical error has occurred. The application needs to be reloaded.
                </p>

                {/* Error Details (Development only) */}
                {process.env.NODE_ENV === 'development' && (
                  <details className="mb-4">
                    <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 mb-2">
                      View error details
                    </summary>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 overflow-auto">
                      <p className="text-sm font-medium text-red-800 mb-2">
                        {error.name}: {error.message}
                      </p>
                      {error.digest && (
                        <p className="text-xs text-red-600 mb-2">Digest: {error.digest}</p>
                      )}
                      {error.stack && (
                        <pre className="text-xs text-red-600 whitespace-pre-wrap overflow-auto max-h-40">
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
