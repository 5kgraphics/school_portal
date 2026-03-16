/**
 * Safe Fetch Wrapper
 * 
 * Provides consistent error handling for all API calls
 */

import { parseError, AppError } from './frontend-error'

// ============================================
// TYPES
// ============================================

export interface FetchOptions extends RequestInit {
  skipAuthRefresh?: boolean
  retries?: number
  timeout?: number
}

export interface FetchResult<T> {
  data: T | null
  error: AppError | null
  response: Response | null
}

// ============================================
// API CLIENT
// ============================================

class APIClient {
  private static instance: APIClient
  private controller: AbortController | null = null

  private constructor() {}

  static getInstance(): APIClient {
    if (!APIClient.instance) {
      APIClient.instance = new APIClient()
    }
    return APIClient.instance
  }

  /**
   * Safe fetch with automatic error handling
   */
  async fetch<T = unknown>(
    url: string,
    options: FetchOptions = {}
  ): Promise<FetchResult<T>> {
    const { retries = 0, timeout = 30000, ...fetchOptions } = options
    
    // Create abort controller for timeout
    this.controller = new AbortController()
    const timeoutId = setTimeout(() => this.controller?.abort(), timeout)

    let lastError: AppError | null = null
    let lastResponse: Response | null = null

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url, {
          ...fetchOptions,
          signal: this.controller.signal,
        })

        lastResponse = response

        if (!response.ok) {
          // Try to parse error response
          let errorData: unknown
          try {
            errorData = await response.json()
          } catch {
            errorData = { message: response.statusText }
          }

          const appError = parseError(errorData)
          appError.statusCode = response.status

          // Handle 401 Unauthorized
          if (response.status === 401 && !options.skipAuthRefresh) {
            // Dispatch custom event for auth error
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('auth:unauthorized', { 
                detail: appError 
              }))
            }
          }

          return {
            data: null,
            error: appError,
            response
          }
        }

        // Parse successful response
        const data = await response.json()
        return {
          data: data as T,
          error: null,
          response
        }

      } catch (error) {
        lastError = parseError(error)
        
        // Don't retry on abort
        if (error instanceof Error && error.name === 'AbortError') {
          return {
            data: null,
            error: {
              code: 'TIMEOUT',
              message: 'Request timed out. Please try again.',
              statusCode: 408
            },
            response: null
          }
        }

        // Wait before retry (exponential backoff)
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000))
        }
      } finally {
        clearTimeout(timeoutId)
      }
    }

    return {
      data: null,
      error: lastError,
      response: lastResponse
    }
  }

  /**
   * Cancel ongoing request
   */
  cancel(): void {
    this.controller?.abort()
    this.controller = null
  }

  /**
   * GET request
   */
  async get<T = unknown>(url: string, options: Omit<FetchOptions, 'method' | 'body'> = {}) {
    return this.fetch<T>(url, { ...options, method: 'GET' })
  }

  /**
   * POST request
   */
  async post<T = unknown>(url: string, body: unknown, options: Omit<FetchOptions, 'method' | 'body'> = {}) {
    return this.fetch<T>(url, {
      ...options,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      body: JSON.stringify(body)
    })
  }

  /**
   * PUT request
   */
  async put<T = unknown>(url: string, body: unknown, options: Omit<FetchOptions, 'method' | 'body'> = {}) {
    return this.fetch<T>(url, {
      ...options,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      body: JSON.stringify(body)
    })
  }

  /**
   * DELETE request
   */
  async delete<T = unknown>(url: string, options: Omit<FetchOptions, 'method'> = {}) {
    return this.fetch<T>(url, { ...options, method: 'DELETE' })
  }
}

// ============================================
// EXPORTS
// ============================================

export const api = APIClient.getInstance()

// Convenience functions
export const safeGet = <T = unknown>(url: string, options?: Omit<FetchOptions, 'method' | 'body'>) =>
  api.get<T>(url, options)

export const safePost = <T = unknown>(url: string, body: unknown, options?: Omit<FetchOptions, 'method' | 'body'>) =>
  api.post<T>(url, body, options)

export const safePut = <T = unknown>(url: string, body: unknown, options?: Omit<FetchOptions, 'method' | 'body'>) =>
  api.put<T>(url, body, options)

export const safeDelete = <T = unknown>(url: string, options?: Omit<FetchOptions, 'method'>) =>
  api.delete<T>(url, options)

// ============================================
// REACT HOOKS
// ============================================

import { useCallback, useRef, useEffect } from 'react'

/**
 * Hook for making API calls with loading and error states
 */
export function useApiCall<T, P extends unknown[] = []>() {
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => {
      // Cancel any pending requests on unmount
      abortControllerRef.current?.abort()
    }
  }, [])

  const execute = useCallback(async (
    fn: (signal?: AbortSignal) => Promise<T>,
    options: {
      onSuccess?: (data: T) => void
      onError?: (error: AppError) => void
      onFinally?: () => void
    } = {}
  ): Promise<T | null> => {
    // Cancel previous request
    abortControllerRef.current?.abort()
    abortControllerRef.current = new AbortController()

    try {
      const result = await fn(abortControllerRef.current.signal)
      options.onSuccess?.(result)
      return result
    } catch (error) {
      const appError = parseError(error)
      options.onError?.(appError)
      return null
    } finally {
      options.onFinally?.()
    }
  }, [])

  return { execute, cancel: () => abortControllerRef.current?.abort() }
}

/**
 * Hook for handling API calls with proper cleanup
 */
export function useSafeAsync() {
  const mountedRef = useRef(true)

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(async <T>(
    fn: () => Promise<T>,
    options: {
      onSuccess?: (data: T) => void
      onError?: (error: AppError) => void
    } = {}
  ): Promise<T | null> => {
    try {
      const result = await fn()
      if (mountedRef.current) {
        options.onSuccess?.(result)
      }
      return result
    } catch (error) {
      if (mountedRef.current) {
        const appError = parseError(error)
        options.onError?.(appError)
      }
      return null
    }
  }, [])

  return { execute }
}

export default api
