'use client'

import { useCallback } from 'react'
import { useToast } from '@/hooks/use-toast'

// ============================================
// TYPES
// ============================================

export interface ApiErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

export interface ErrorToastOptions {
  title?: string
  description?: string
  duration?: number
}

// ============================================
// ERROR MESSAGES MAPPING
// ============================================

const errorMessages: Record<string, { title: string; description: string }> = {
  // General Errors
  UNKNOWN_ERROR: {
    title: 'Error',
    description: 'An unexpected error occurred. Please try again.',
  },
  INTERNAL_SERVER_ERROR: {
    title: 'Server Error',
    description: 'Something went wrong on our end. Please try again later.',
  },

  // Validation Errors
  VALIDATION_ERROR: {
    title: 'Invalid Data',
    description: 'Please check your input and try again.',
  },
  INVALID_INPUT: {
    title: 'Invalid Input',
    description: 'The data you entered is not valid.',
  },
  MISSING_REQUIRED_FIELD: {
    title: 'Missing Information',
    description: 'Please fill in all required fields.',
  },
  INVALID_FORMAT: {
    title: 'Invalid Format',
    description: 'The format of your input is incorrect.',
  },

  // Authentication Errors
  UNAUTHORIZED: {
    title: 'Authentication Required',
    description: 'Please log in to continue.',
  },
  INVALID_CREDENTIALS: {
    title: 'Invalid Credentials',
    description: 'The email or password you entered is incorrect.',
  },
  SESSION_EXPIRED: {
    title: 'Session Expired',
    description: 'Your session has expired. Please log in again.',
  },
  TOKEN_INVALID: {
    title: 'Invalid Token',
    description: 'Your authentication is invalid. Please log in again.',
  },
  PERMISSION_DENIED: {
    title: 'Access Denied',
    description: 'You do not have permission to perform this action.',
  },

  // Resource Errors
  NOT_FOUND: {
    title: 'Not Found',
    description: 'The requested resource was not found.',
  },
  STUDENT_NOT_FOUND: {
    title: 'Student Not Found',
    description: 'The student record could not be found.',
  },
  COURSE_NOT_FOUND: {
    title: 'Course Not Found',
    description: 'The course could not be found.',
  },
  RESULT_NOT_FOUND: {
    title: 'Result Not Found',
    description: 'The result could not be found.',
  },
  FEE_NOT_FOUND: {
    title: 'Fee Not Found',
    description: 'The fee record could not be found.',
  },
  PROGRAM_NOT_FOUND: {
    title: 'Program Not Found',
    description: 'The program could not be found.',
  },
  USER_NOT_FOUND: {
    title: 'User Not Found',
    description: 'The user could not be found.',
  },

  // Conflict Errors
  ALREADY_EXISTS: {
    title: 'Already Exists',
    description: 'This record already exists.',
  },
  DUPLICATE_ENTRY: {
    title: 'Duplicate Entry',
    description: 'This entry already exists in the system.',
  },
  CONFLICT: {
    title: 'Conflict',
    description: 'There was a conflict with existing data.',
  },

  // Business Logic Errors
  INVALID_OPERATION: {
    title: 'Invalid Operation',
    description: 'This operation cannot be performed.',
  },
  REGISTRATION_CLOSED: {
    title: 'Registration Closed',
    description: 'Course registration is currently closed.',
  },
  PAYMENT_REQUIRED: {
    title: 'Payment Required',
    description: 'Please complete payment to proceed.',
  },
  ELIGIBILITY_FAILED: {
    title: 'Not Eligible',
    description: 'You do not meet the eligibility requirements.',
  },
  PREREQUISITE_NOT_MET: {
    title: 'Prerequisite Not Met',
    description: 'You need to complete the prerequisite first.',
  },

  // Database Errors
  DATABASE_ERROR: {
    title: 'Database Error',
    description: 'A database error occurred. Please try again.',
  },
  CONNECTION_ERROR: {
    title: 'Connection Error',
    description: 'Could not connect to the database.',
  },
  QUERY_ERROR: {
    title: 'Query Error',
    description: 'There was an error processing your request.',
  },

  // External Service Errors
  EXTERNAL_SERVICE_ERROR: {
    title: 'Service Unavailable',
    description: 'An external service is temporarily unavailable.',
  },
  EMAIL_SERVICE_ERROR: {
    title: 'Email Error',
    description: 'Could not send email. Please try again.',
  },
  FILE_UPLOAD_ERROR: {
    title: 'Upload Failed',
    description: 'Could not upload file. Please try again.',
  },

  // Rate Limiting
  RATE_LIMIT_EXCEEDED: {
    title: 'Too Many Requests',
    description: 'Please wait a moment and try again.',
  },
  TOO_MANY_REQUESTS: {
    title: 'Too Many Requests',
    description: 'You have made too many requests. Please wait.',
  },
}

// ============================================
// ERROR TOAST HOOK
// ============================================

export function useErrorToast() {
  const { toast } = useToast()

  const showError = useCallback(
    (error: ApiErrorResponse | Error | unknown, options?: ErrorToastOptions) => {
      let errorCode = 'UNKNOWN_ERROR'
      let errorMessage = 'An unexpected error occurred'

      // Parse error
      if (error && typeof error === 'object') {
        if ('error' in error && error.error) {
          // API error response
          const apiError = error as ApiErrorResponse
          errorCode = apiError.error.code
          errorMessage = apiError.error.message
        } else if ('message' in error) {
          // Error object
          errorMessage = (error as Error).message
        }
      }

      // Get default message for error code
      const defaultMessage = errorMessages[errorCode] || errorMessages['UNKNOWN_ERROR']

      // Show toast
      toast({
        variant: 'destructive',
        title: options?.title || defaultMessage.title,
        description: options?.description || errorMessage || defaultMessage.description,
        duration: options?.duration || 5000,
      })

      return {
        code: errorCode,
        message: errorMessage,
      }
    },
    [toast]
  )

  const showSuccess = useCallback(
    (title: string, description?: string, duration?: number) => {
      toast({
        title,
        description,
        duration: duration || 3000,
      })
    },
    [toast]
  )

  const showWarning = useCallback(
    (title: string, description?: string, duration?: number) => {
      toast({
        variant: 'default',
        title,
        description,
        duration: duration || 4000,
        className: 'bg-amber-50 border-amber-200 text-amber-800',
      })
    },
    [toast]
  )

  const showInfo = useCallback(
    (title: string, description?: string, duration?: number) => {
      toast({
        title,
        description,
        duration: duration || 3000,
        className: 'bg-blue-50 border-blue-200 text-blue-800',
      })
    },
    [toast]
  )

  return {
    showError,
    showSuccess,
    showWarning,
    showInfo,
  }
}

// ============================================
// API ERROR HANDLER HOOK
// ============================================

interface UseApiErrorHandlerOptions {
  onError?: (error: ApiErrorResponse) => void
  onUnauthorized?: () => void
  onNotFound?: () => void
}

export function useApiErrorHandler(options?: UseApiErrorHandlerOptions) {
  const { showError } = useErrorToast()

  const handleApiError = useCallback(
    (error: unknown) => {
      // Check if it's an API error response
      if (error && typeof error === 'object' && 'error' in error) {
        const apiError = error as ApiErrorResponse

        // Handle specific error codes
        switch (apiError.error.code) {
          case 'UNAUTHORIZED':
          case 'SESSION_EXPIRED':
          case 'TOKEN_INVALID':
          case 'INVALID_CREDENTIALS':
            options?.onUnauthorized?.()
            break
          case 'NOT_FOUND':
          case 'STUDENT_NOT_FOUND':
          case 'COURSE_NOT_FOUND':
            options?.onNotFound?.()
            break
        }

        // Call custom error handler
        options?.onError?.(apiError)

        // Show error toast
        showError(apiError)

        return apiError
      }

      // Handle generic errors
      showError(error)
      return null
    },
    [showError, options]
  )

  return { handleApiError }
}

// ============================================
// ASYNC ERROR HANDLER
// ============================================

export function useAsyncError() {
  const { showError } = useErrorToast()

  const executeAsync = useCallback(
    async <T>(
      asyncFn: () => Promise<T>,
      options?: {
        onSuccess?: (data: T) => void
        onError?: (error: unknown) => void
        successMessage?: string
      }
    ): Promise<T | null> => {
      try {
        const result = await asyncFn()
        options?.onSuccess?.(result)
        return result
      } catch (error) {
        showError(error)
        options?.onError?.(error)
        return null
      }
    },
    [showError]
  )

  return { executeAsync }
}

export default useErrorToast
