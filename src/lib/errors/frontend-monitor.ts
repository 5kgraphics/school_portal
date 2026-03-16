/**
 * Frontend Error Monitoring Service
 * 
 * Catches, logs, and reports errors from the frontend to the backend
 */

// ============================================
// ERROR TYPES
// ============================================

export interface FrontendError {
  id: string
  type: 'javascript' | 'api' | 'network' | 'component' | 'custom'
  message: string
  stack?: string
  timestamp: string
  url: string
  userAgent: string
  componentStack?: string
  metadata?: Record<string, unknown>
  userId?: string
  userRole?: string
  sessionId?: string
}

export interface ApiErrorInfo {
  url: string
  method: string
  status: number
  statusText: string
  responseBody?: unknown
  duration?: number
}

// ============================================
// ERROR MONITOR CLASS
// ============================================

class FrontendErrorMonitor {
  private queue: FrontendError[] = []
  private isReporting = false
  private maxQueueSize = 10
  private reportInterval = 5000 // 5 seconds
  private enabled = true
  private userId?: string
  private userRole?: string
  private sessionId?: string

  constructor() {
    if (typeof window !== 'undefined') {
      this.setupGlobalHandlers()
      this.startReportingInterval()
    }
  }

  // Set current user context
  setUser(userId: string, role: string, sessionId?: string) {
    this.userId = userId
    this.userRole = role
    this.sessionId = sessionId
  }

  // Clear user context
  clearUser() {
    this.userId = undefined
    this.userRole = undefined
    this.sessionId = undefined
  }

  // Setup global error handlers
  private setupGlobalHandlers() {
    // Handle uncaught JavaScript errors
    window.onerror = (message, source, lineno, colno, error) => {
      this.captureError({
        type: 'javascript',
        message: String(message),
        stack: error?.stack,
        metadata: { source, lineno, colno }
      })
      return false
    }

    // Handle unhandled promise rejections
    window.onunhandledrejection = (event) => {
      const error = event.reason
      this.captureError({
        type: 'javascript',
        message: error?.message || 'Unhandled Promise Rejection',
        stack: error?.stack,
        metadata: { 
          type: 'unhandledrejection',
          reason: String(error) 
        }
      })
    }

    // Handle console.error calls
    const originalConsoleError = console.error
    console.error = (...args) => {
      originalConsoleError.apply(console, args)
      
      // Only capture actual errors, not React warnings
      const firstArg = args[0]
      if (firstArg instanceof Error) {
        this.captureError({
          type: 'javascript',
          message: firstArg.message,
          stack: firstArg.stack,
          metadata: { consoleError: true }
        })
      } else if (typeof firstArg === 'string' && firstArg.includes('Error:')) {
        this.captureError({
          type: 'javascript',
          message: firstArg,
          metadata: { consoleError: true, args: args.slice(1) }
        })
      }
    }
  }

  // Start interval for reporting queued errors
  private startReportingInterval() {
    setInterval(() => {
      this.flushQueue()
    }, this.reportInterval)
  }

  // Generate unique error ID
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // Capture an error
  captureError(error: Partial<FrontendError>) {
    if (!this.enabled) return

    const fullError: FrontendError = {
      id: this.generateId(),
      type: error.type || 'custom',
      message: error.message || 'Unknown error',
      stack: error.stack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      componentStack: error.componentStack,
      metadata: error.metadata,
      userId: this.userId,
      userRole: this.userRole,
      sessionId: this.sessionId
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 [ErrorMonitor] ${fullError.type.toUpperCase()} Error`)
      console.error('Message:', fullError.message)
      if (fullError.stack) console.error('Stack:', fullError.stack)
      if (fullError.metadata) console.error('Metadata:', fullError.metadata)
      console.groupEnd()
    }

    this.queue.push(fullError)

    // Flush immediately if queue is full
    if (this.queue.length >= this.maxQueueSize) {
      this.flushQueue()
    }

    return fullError.id
  }

  // Capture API error
  captureApiError(apiError: ApiErrorInfo, error?: Error) {
    return this.captureError({
      type: 'api',
      message: `API Error: ${apiError.method} ${apiError.url} - ${apiError.status}`,
      stack: error?.stack,
      metadata: {
        api: apiError
      }
    })
  }

  // Capture component error (from ErrorBoundary)
  captureComponentError(error: Error, componentStack: string) {
    return this.captureError({
      type: 'component',
      message: error.message,
      stack: error.stack,
      componentStack,
      metadata: {
        errorName: error.name
      }
    })
  }

  // Flush error queue to backend
  async flushQueue() {
    if (this.isReporting || this.queue.length === 0) return

    this.isReporting = true
    const errorsToSend = [...this.queue]
    this.queue = []

    try {
      const response = await fetch('/api/log-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'frontend',
          errors: errorsToSend
        })
      })

      if (!response.ok) {
        // Re-queue errors if reporting failed
        console.warn('Failed to report errors to backend, re-queueing')
        this.queue = [...errorsToSend, ...this.queue].slice(0, this.maxQueueSize * 2)
      }
    } catch (error) {
      // Network error - re-queue
      console.warn('Network error while reporting errors:', error)
      this.queue = [...errorsToSend, ...this.queue].slice(0, this.maxQueueSize * 2)
    } finally {
      this.isReporting = false
    }
  }

  // Enable/disable monitoring
  setEnabled(enabled: boolean) {
    this.enabled = enabled
  }

  // Get current queue size
  getQueueSize() {
    return this.queue.length
  }

  // Manually report all errors immediately
  async reportNow() {
    await this.flushQueue()
  }
}

// ============================================
// SINGLETON INSTANCE
// ============================================

export const errorMonitor = typeof window !== 'undefined' 
  ? new FrontendErrorMonitor() 
  : null

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Capture an error manually
 */
export function captureError(error: Error | string, metadata?: Record<string, unknown>) {
  if (!errorMonitor) return null
  
  return errorMonitor.captureError({
    type: 'custom',
    message: error instanceof Error ? error.message : error,
    stack: error instanceof Error ? error.stack : undefined,
    metadata
  })
}

/**
 * Capture an API error
 */
export function captureApiError(
  url: string, 
  method: string, 
  status: number, 
  statusText: string,
  responseBody?: unknown,
  error?: Error
) {
  if (!errorMonitor) return null
  
  return errorMonitor.captureApiError({
    url,
    method,
    status,
    statusText,
    responseBody
  }, error)
}

/**
 * Set user context for error tracking
 */
export function setErrorUserContext(userId: string, role: string, sessionId?: string) {
  if (!errorMonitor) return
  errorMonitor.setUser(userId, role, sessionId)
}

/**
 * Clear user context
 */
export function clearErrorUserContext() {
  if (!errorMonitor) return
  errorMonitor.clearUser()
}

/**
 * Flush error queue
 */
export async function flushErrors() {
  if (!errorMonitor) return
  await errorMonitor.reportNow()
}

// ============================================
// WRAPPED FETCH FOR AUTOMATIC ERROR CAPTURE
// ============================================

const originalFetch = typeof window !== 'undefined' ? window.fetch : null

/**
 * Wrapped fetch that automatically captures API errors
 */
export function monitoredFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const startTime = performance.now()
  const method = init?.method || 'GET'
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

  return (originalFetch || fetch)(input, init).then(async (response) => {
    const duration = performance.now() - startTime

    // Capture 5xx errors automatically
    if (response.status >= 500) {
      let responseBody: unknown
      try {
        // Clone response to read body without consuming it
        const clonedResponse = response.clone()
        responseBody = await clonedResponse.text()
        try {
          responseBody = JSON.parse(responseBody as string)
        } catch {
          // Keep as text if not JSON
        }
      } catch {
        // Could not read body
      }

      captureApiError(
        url,
        method,
        response.status,
        response.statusText,
        responseBody
      )
    }

    // Add duration to response for logging
    ;(response as any).duration = duration

    return response
  }).catch((error) => {
    const duration = performance.now() - startTime

    // Capture network errors
    captureApiError(
      url,
      method,
      0,
      'Network Error',
      { error: error.message, duration }
    )

    throw error
  })
}

// Replace global fetch if in browser
if (typeof window !== 'undefined') {
  window.fetch = monitoredFetch as typeof fetch
}

export default errorMonitor
