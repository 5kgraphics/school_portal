'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useErrorToast } from '@/lib/errors/error-toast'

// ============================================
// TYPES
// ============================================

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void
  onError?: (error: Error) => void
  errorMessage?: string
  successMessage?: string
}

interface UseApiReturn<T, P extends unknown[]> {
  data: T | null
  error: Error | null
  isLoading: boolean
  execute: (...params: P) => Promise<T | null>
  reset: () => void
}

// ============================================
// USE API HOOK
// ============================================

export function useApi<T, P extends unknown[] = []>(
  apiFunction: (...params: P) => Promise<T>,
  options: UseApiOptions<T> = {}
): UseApiReturn<T, P> {
  const {
    onSuccess,
    onError,
    errorMessage,
    successMessage,
  } = options

  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const { showError, showSuccess } = useErrorToast()
  const mountedRef = useRef(true)

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(
    async (...params: P): Promise<T | null> => {
      setIsLoading(true)
      setError(null)

      try {
        const result = await apiFunction(...params)
        
        if (mountedRef.current) {
          setData(result)
          setIsLoading(false)
          
          if (successMessage) {
            showSuccess(successMessage)
          }
          
          onSuccess?.(result)
        }
        
        return result
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        
        if (mountedRef.current) {
          setError(error)
          setIsLoading(false)
          
          if (errorMessage) {
            showError(error, { description: errorMessage })
          } else {
            showError(error)
          }
          
          onError?.(error)
        }
        
        return null
      }
    },
    [apiFunction, errorMessage, successMessage, showError, showSuccess, onSuccess, onError]
  )

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setIsLoading(false)
  }, [])

  return { data, error, isLoading, execute, reset }
}

// ============================================
// USE FETCH HOOK
// ============================================

interface UseFetchOptions extends RequestInit {
  onSuccess?: (data: unknown) => void
  onError?: (error: Error) => void
  errorMessage?: string
}

interface UseFetchReturn<T> {
  data: T | null
  error: Error | null
  isLoading: boolean
  execute: (options?: RequestInit) => Promise<T | null>
  reset: () => void
}

export function useFetch<T = unknown>(
  url: string,
  options: UseFetchOptions = {}
): UseFetchReturn<T> {
  const {
    onSuccess,
    onError,
    errorMessage,
    ...fetchOptions
  } = options

  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const { showError } = useErrorToast()
  const mountedRef = useRef(true)

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(
    async (overrideOptions?: RequestInit): Promise<T | null> => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(url, {
          ...fetchOptions,
          ...overrideOptions,
          headers: {
            'Content-Type': 'application/json',
            ...fetchOptions.headers,
            ...overrideOptions?.headers,
          },
        })

        const result = await response.json()

        if (!response.ok) {
          // API returned an error
          throw Object.assign(new Error(result.error?.message || 'Request failed'), {
            response,
            data: result,
          })
        }

        if (mountedRef.current) {
          setData(result)
          setIsLoading(false)
          onSuccess?.(result)
        }
        
        return result
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        
        if (mountedRef.current) {
          setError(error)
          setIsLoading(false)
          
          if (errorMessage) {
            showError(error, { description: errorMessage })
          } else {
            showError(error)
          }
          
          onError?.(error)
        }
        
        return null
      }
    },
    [url, fetchOptions, errorMessage, showError, onSuccess, onError]
  )

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setIsLoading(false)
  }, [])

  return { data, error, isLoading, execute, reset }
}

// ============================================
// USE MUTATION HOOK
// ============================================

interface UseMutationOptions<T, P> {
  onSuccess?: (data: T, params: P) => void
  onError?: (error: Error, params: P) => void
  errorMessage?: string
  successMessage?: string
}

interface UseMutationReturn<T, P> {
  data: T | null
  error: Error | null
  isLoading: boolean
  mutate: (params: P) => Promise<T | null>
  reset: () => void
}

export function useMutation<T, P>(
  mutationFunction: (params: P) => Promise<T>,
  options: UseMutationOptions<T, P> = {}
): UseMutationReturn<T, P> {
  const {
    onSuccess,
    onError,
    errorMessage,
    successMessage,
  } = options

  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const { showError, showSuccess } = useErrorToast()
  const mountedRef = useRef(true)

  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  const mutate = useCallback(
    async (params: P): Promise<T | null> => {
      setIsLoading(true)
      setError(null)

      try {
        const result = await mutationFunction(params)
        
        if (mountedRef.current) {
          setData(result)
          setIsLoading(false)
          
          if (successMessage) {
            showSuccess(successMessage)
          }
          
          onSuccess?.(result, params)
        }
        
        return result
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        
        if (mountedRef.current) {
          setError(error)
          setIsLoading(false)
          
          if (errorMessage) {
            showError(error, { description: errorMessage })
          } else {
            showError(error)
          }
          
          onError?.(error, params)
        }
        
        return null
      }
    },
    [mutationFunction, errorMessage, successMessage, showError, showSuccess, onSuccess, onError]
  )

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setIsLoading(false)
  }, [])

  return { data, error, isLoading, mutate, reset }
}

export default useApi
