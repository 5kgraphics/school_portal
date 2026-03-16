/**
 * API Error Handling Utilities
 * 
 * Provides standardized error handling for Next.js API routes
 */

import { NextResponse } from 'next/server'
import { 
  AppError, 
  ErrorFactory, 
  ErrorCode, 
  HttpStatus,
  isAppError 
} from './index'
import { logError, logWarn } from './logger'

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: ErrorCode
    message: string
    details?: Record<string, unknown>
    timestamp: string
  }
  meta?: {
    timestamp: string
    requestId?: string
    [key: string]: unknown
  }
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasMore: boolean
  }
  meta?: {
    timestamp: string
    requestId?: string
  }
}

// ============================================
// API RESPONSE HELPERS
// ============================================

/**
 * Create a successful API response
 */
export function apiSuccess<T>(
  data: T, 
  status: number = HttpStatus.OK,
  meta?: Record<string, unknown>
): NextResponse<ApiResponse<T>> {
  return NextResponse.json({
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  }, { status })
}

/**
 * Create a paginated API response
 */
export function apiPaginated<T>(
  data: T[],
  options: {
    page: number
    limit: number
    total: number
  }
): NextResponse<PaginatedResponse<T>> {
  const totalPages = Math.ceil(options.total / options.limit)
  
  return NextResponse.json({
    success: true,
    data,
    pagination: {
      page: options.page,
      limit: options.limit,
      total: options.total,
      totalPages,
      hasMore: options.page < totalPages
    },
    meta: {
      timestamp: new Date().toISOString()
    }
  })
}

/**
 * Create an error API response
 */
export function apiError(
  error: AppError | Error | unknown,
  requestId?: string
): NextResponse<ApiResponse> {
  const appError = isAppError(error) 
    ? error 
    : ErrorFactory.fromUnknown(error)

  // Log the error
  if (appError.statusCode >= 500) {
    logError('API Error', {
      code: appError.code,
      message: appError.message,
      statusCode: appError.statusCode,
      details: appError.details,
      stack: appError.stack,
      requestId
    })
  } else {
    logWarn('API Client Error', {
      code: appError.code,
      message: appError.message,
      statusCode: appError.statusCode,
      requestId
    })
  }

  return NextResponse.json({
    success: false,
    error: {
      code: appError.code,
      message: appError.isOperational ? appError.message : 'An unexpected error occurred',
      details: appError.isOperational ? appError.details : undefined,
      timestamp: appError.timestamp.toISOString()
    },
    meta: {
      timestamp: new Date().toISOString(),
      requestId
    }
  }, { status: appError.statusCode })
}

/**
 * Create a validation error response
 */
export function apiValidationError(
  message: string,
  details?: Record<string, unknown>
): NextResponse<ApiResponse> {
  return apiError(new AppError(
    message,
    ErrorCode.VALIDATION_ERROR,
    HttpStatus.BAD_REQUEST,
    true,
    details
  ))
}

/**
 * Create a not found error response
 */
export function apiNotFound(
  resource: string,
  identifier?: string
): NextResponse<ApiResponse> {
  return apiError(new AppError(
    identifier ? `${resource} not found: ${identifier}` : `${resource} not found`,
    ErrorCode.NOT_FOUND,
    HttpStatus.NOT_FOUND,
    true,
    { resource, identifier }
  ))
}

/**
 * Create an unauthorized error response
 */
export function apiUnauthorized(
  message: string = 'Authentication required'
): NextResponse<ApiResponse> {
  return apiError(new AppError(
    message,
    ErrorCode.UNAUTHORIZED,
    HttpStatus.UNAUTHORIZED,
    true
  ))
}

/**
 * Create a forbidden error response
 */
export function apiForbidden(
  message: string = 'You do not have permission to perform this action'
): NextResponse<ApiResponse> {
  return apiError(new AppError(
    message,
    ErrorCode.PERMISSION_DENIED,
    HttpStatus.FORBIDDEN,
    true
  ))
}

// ============================================
// ERROR HANDLER WRAPPER
// ============================================

type ApiHandler<T = unknown> = () => Promise<NextResponse<T>>

interface ErrorHandlerOptions {
  requestId?: string
  onError?: (error: AppError) => void
}

/**
 * Wrap an API handler with error handling
 */
export function withErrorHandling<T>(
  handler: ApiHandler<T>,
  options: ErrorHandlerOptions = {}
): () => Promise<NextResponse<T | ApiResponse>> {
  return async () => {
    try {
      return await handler()
    } catch (error) {
      const appError = isAppError(error) ? error : ErrorFactory.fromUnknown(error)
      
      if (options.onError) {
        options.onError(appError)
      }

      return apiError(appError, options.requestId) as NextResponse<T | ApiResponse>
    }
  }
}

/**
 * Higher-order function for wrapping API route handlers
 */
export function handleApiErrors<T extends unknown[], R>(
  handler: (...args: T) => Promise<NextResponse<R>>
): (...args: T) => Promise<NextResponse<R | ApiResponse>> {
  return async (...args: T) => {
    try {
      return await handler(...args)
    } catch (error) {
      return apiError(error)
    }
  }
}

// ============================================
// VALIDATION HELPERS
// ============================================

export interface ValidationResult {
  valid: boolean
  errors: Array<{
    field: string
    message: string
    code: ErrorCode
  }>
}

/**
 * Validate required fields
 */
export function validateRequired(
  data: Record<string, unknown>,
  fields: string[]
): ValidationResult {
  const errors: ValidationResult['errors'] = []

  for (const field of fields) {
    if (data[field] === undefined || data[field] === null || data[field] === '') {
      errors.push({
        field,
        message: `${field} is required`,
        code: ErrorCode.MISSING_REQUIRED_FIELD
      })
    }
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate Nigerian phone number
 */
export function validatePhoneNumber(phone: string): boolean {
  const phoneRegex = /^(\+234|0)[789][01]\d{8}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

/**
 * Validate matric number format
 */
export function validateMatricNumber(matric: string): boolean {
  // Format: TC/YYYY/XXXXX or similar
  const matricRegex = /^[A-Z]{2,4}\/\d{4}\/\d{4,6}$/
  return matricRegex.test(matric.toUpperCase())
}

/**
 * Validate score range
 */
export function validateScore(score: number): boolean {
  return score >= 0 && score <= 100
}

/**
 * Throw validation error if validation fails
 */
export function assertValidation(
  result: ValidationResult,
  message: string = 'Validation failed'
): void {
  if (!result.valid) {
    throw new AppError(
      message,
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      true,
      { errors: result.errors }
    )
  }
}

// ============================================
// ASYNC ERROR HANDLING
// ============================================

/**
 * Async wrapper that catches errors and returns null
 */
export async function safeAsync<T>(
  fn: () => Promise<T>,
  fallback?: T
): Promise<T | null> {
  try {
    return await fn()
  } catch (error) {
    logError('Safe async error', { error })
    return fallback ?? null
  }
}

/**
 * Try-catch wrapper that returns a tuple [data, error]
 */
export async function tryCatch<T>(
  fn: () => Promise<T>
): Promise<[T | null, AppError | null]> {
  try {
    const data = await fn()
    return [data, null]
  } catch (error) {
    const appError = isAppError(error) ? error : ErrorFactory.fromUnknown(error)
    return [null, appError]
  }
}

// Named default export for better module structure
const apiUtils = {
  apiSuccess,
  apiPaginated,
  apiError,
  apiValidationError,
  apiNotFound,
  apiUnauthorized,
  apiForbidden,
  withErrorHandling,
  handleApiErrors,
  validateRequired,
  validateEmail,
  validatePhoneNumber,
  validateMatricNumber,
  validateScore,
  assertValidation,
  safeAsync,
  tryCatch
}

export default apiUtils
