/**
 * Frontend Error Handling Utilities
 * 
 * Provides safe wrappers for async operations, button handlers, and API calls
 */

import { useCallback, useRef, useEffect } from 'react'

// ============================================
// TYPES
// ============================================

export interface AppError {
  code?: string
  message: string
  details?: Record<string, unknown>
  statusCode?: number
}

export interface SafeAsyncOptions<T> {
  onSuccess?: (data: T) => void
  onError?: (error: AppError) => void
  onFinally?: () => void
  showToast?: boolean
  loadingState?: (isLoading: boolean) => void
}

// ============================================
// ERROR PARSING
// ============================================

/**
 * Parse error from various sources into a standard format
 */
export function parseError(error: unknown): AppError {
  // Network error
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    return {
      code: 'NETWORK_ERROR',
      message: 'Unable to connect to the server. Please check your internet connection.',
      statusCode: 0
    }
  }

  // Response object from fetch
  if (error instanceof Response) {
    return {
      code: 'HTTP_ERROR',
      message: `Server returned ${error.status}: ${error.statusText}`,
      statusCode: error.status
    }
  }

  // Standard Error object
  if (error instanceof Error) {
    // Check for specific error types
    if (error.message.includes('JSON')) {
      return {
        code: 'PARSE_ERROR',
        message: 'Failed to parse server response. Please try again.',
      }
    }

    return {
      code: 'ERROR',
      message: error.message || 'An unexpected error occurred',
    }
  }

  // Object with error property (API response)
  if (error && typeof error === 'object' && 'error' in error) {
    const apiError = error as { error: { code?: string; message: string; details?: Record<string, unknown> } }
    return {
      code: apiError.error.code || 'API_ERROR',
      message: apiError.error.message,
      details: apiError.error.details,
    }
  }

  // String error
  if (typeof error === 'string') {
    return {
      code: 'ERROR',
      message: error,
    }
  }

  // Unknown error
  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred. Please try again.',
  }
}

// ============================================
// SAFE FETCH WRAPPER
// ============================================

interface SafeFetchOptions extends RequestInit {
  timeout?: number
}

/**
 * Safe fetch wrapper with timeout and error handling
 */
export async function safeFetch<T>(
  url: string,
  options: SafeFetchOptions = {}
): Promise<{ data: T | null; error: AppError | null }> {
  const { timeout = 30000, ...fetchOptions } = options

  try {
    // Create abort controller for timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    })

    clearTimeout(timeoutId)

    // Parse response
    let data
    const contentType = response.headers.get('content-type')
    if (contentType?.includes('application/json')) {
      data = await response.json()
    } else {
      data = await response.text()
    }

    // Check for error response
    if (!response.ok) {
      const errorData = typeof data === 'object' && data !== null ? data : { message: data }
      return {
        data: null,
        error: {
          code: (errorData as Record<string, unknown>).code as string || 'HTTP_ERROR',
          message: (errorData as Record<string, unknown>).error as string || (errorData as Record<string, unknown>).message as string || `HTTP ${response.status}`,
          statusCode: response.status,
        }
      }
    }

    return { data, error: null }
  } catch (error) {
    // Handle abort error
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        data: null,
        error: {
          code: 'TIMEOUT',
          message: 'Request timed out. Please try again.',
        }
      }
    }

    return {
      data: null,
      error: parseError(error)
    }
  }
}

// ============================================
// SAFE ASYNC HANDLER
// ============================================

/**
 * Create a safe async handler for button clicks and form submissions
 */
export function useSafeAsync<T, P extends unknown[] = []>(
  asyncFn: (...params: P) => Promise<T>,
  options: SafeAsyncOptions<T> = {}
) {
  const optionsRef = useRef(options)
  optionsRef.current = options

  const execute = useCallback(async (...params: P): Promise<T | null> => {
    const { onSuccess, onError, onFinally, loadingState } = optionsRef.current

    try {
      loadingState?.(true)
      const result = await asyncFn(...params)
      onSuccess?.(result)
      return result
    } catch (error) {
      const appError = parseError(error)
      onError?.(appError)
      return null
    } finally {
      loadingState?.(false)
      onFinally?.()
    }
  }, [asyncFn])

  return { execute }
}

// ============================================
// SAFE BUTTON HANDLER
// ============================================

interface SafeButtonOptions {
  onClick?: () => void | Promise<void>
  onError?: (error: AppError) => void
  preventDoubleClick?: boolean
  debounceMs?: number
}

/**
 * Create a safe button click handler with error handling and debouncing
 */
export function useSafeButtonClick(options: SafeButtonOptions = {}) {
  const isProcessingRef = useRef(false)
  const lastClickRef = useRef(0)
  const { onClick, onError, preventDoubleClick = true, debounceMs = 300 } = options

  const handleClick = useCallback(async () => {
    // Prevent double clicks
    if (preventDoubleClick && isProcessingRef.current) {
      return
    }

    // Debounce
    const now = Date.now()
    if (now - lastClickRef.current < debounceMs) {
      return
    }
    lastClickRef.current = now

    if (!onClick) return

    try {
      isProcessingRef.current = true
      await onClick()
    } catch (error) {
      const appError = parseError(error)
      onError?.(appError)
      console.error('Button click error:', appError)
    } finally {
      isProcessingRef.current = false
    }
  }, [onClick, onError, preventDoubleClick, debounceMs])

  return { handleClick, isProcessing: isProcessingRef.current }
}

// ============================================
// FORM SUBMISSION HANDLER
// ============================================

interface SafeFormOptions<T> {
  onSubmit: (data: FormData | T) => Promise<void>
  onSuccess?: () => void
  onError?: (error: AppError) => void
  validate?: (data: FormData | T) => string | null
}

/**
 * Create a safe form submission handler
 */
export function useSafeForm<T = FormData>(options: SafeFormOptions<T>) {
  const isSubmittingRef = useRef(false)
  const { onSubmit, onSuccess, onError, validate } = options

  const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement> | T) => {
    // Prevent double submission
    if (isSubmittingRef.current) {
      return
    }

    try {
      isSubmittingRef.current = true

      let data: FormData | T

      // Check if it's a form event
      if (event && typeof event === 'object' && 'preventDefault' in event) {
        event.preventDefault()
        data = new FormData(event.currentTarget)
      } else {
        data = event as T
      }

      // Validate if provided
      if (validate) {
        const validationError = validate(data)
        if (validationError) {
          onError?.({ code: 'VALIDATION_ERROR', message: validationError })
          return
        }
      }

      // Submit
      await onSubmit(data)
      onSuccess?.()
    } catch (error) {
      const appError = parseError(error)
      onError?.(appError)
      console.error('Form submission error:', appError)
    } finally {
      isSubmittingRef.current = false
    }
  }, [onSubmit, onSuccess, onError, validate])

  return { handleSubmit, isSubmitting: isSubmittingRef.current }
}

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

let globalErrorHandler: ((error: AppError) => void) | null = null

export function setGlobalErrorHandler(handler: (error: AppError) => void) {
  globalErrorHandler = handler
}

export function reportError(error: unknown) {
  const appError = parseError(error)
  console.error('[Error]', appError)
  globalErrorHandler?.(appError)
}

// ============================================
// ERROR RECOVERY
// ============================================

/**
 * Retry an async function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number
    initialDelay?: number
    maxDelay?: number
    backoffFactor?: number
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffFactor = 2
  } = options

  let lastError: unknown
  let delay = initialDelay

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delay))
        delay = Math.min(delay * backoffFactor, maxDelay)
      }
    }
  }

  throw lastError
}

// ============================================
// ERROR BOUNDARY HOOK
// ============================================

/**
 * Hook to trigger error boundary from within a component
 */
export function useTriggerErrorBoundary() {
  const [, setError] = useState<Error | null>(null)

  const triggerError = useCallback((error: Error | string) => {
    setError(typeof error === 'string' ? new Error(error) : error)
  }, [])

  return triggerError
}

// Import useState for useTriggerErrorBoundary
import { useState } from 'react'
