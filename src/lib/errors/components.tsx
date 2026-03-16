/**
 * Error Handling System - Main Export
 * 
 * This module provides comprehensive error handling for the Turath College NCE Portal.
 * 
 * Usage:
 * 
 * // Backend (API Routes)
 * import { AppError, ValidationError, apiSuccess, apiError, withErrorHandling } from '@/lib/errors'
 * 
 * // Frontend (Components)
 * import { ErrorBoundary, ErrorDisplay, useErrorToast } from '@/lib/errors'
 */

// ============================================
// ERROR CLASSES
// ============================================

export {
  AppError,
  ValidationError,
  NotFoundError,
  StudentNotFoundError,
  AuthenticationError,
  InvalidCredentialsError,
  SessionExpiredError,
  PermissionDeniedError,
  ConflictError,
  DuplicateEntryError,
  BusinessLogicError,
  RegistrationClosedError,
  PaymentRequiredError,
  DatabaseError,
  ExternalServiceError,
  RateLimitError,
  FileUploadError,
  ErrorFactory,
  isAppError,
  isOperationalError,
  isDatabaseError,
  isAuthenticationError,
} from './index'

// ============================================
// ERROR CODES & HTTP STATUS
// ============================================

export { ErrorCode, HttpStatus } from './index'

// ============================================
// API UTILITIES
// ============================================

export {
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
  tryCatch,
} from './api-utils'

export type { ApiResponse, PaginatedResponse, ValidationResult } from './api-utils'

// ============================================
// LOGGING
// ============================================

export {
  logger,
  apiLogger,
  dbLogger,
  authLogger,
  logDebug,
  logInfo,
  logWarn,
  logError,
  logFatal,
  trackError,
  trackPerformance,
  measurePerformance,
  LogLevel,
} from './logger'

// ============================================
// FRONTEND COMPONENTS
// ============================================

// Error Boundary (React Component)
export { ErrorBoundary, ErrorWrapper, useErrorBoundary } from '@/components/error-boundary/ErrorBoundary'

// Error Display Components
export {
  ErrorDisplay,
  LoadingErrorState,
  NotFound,
  EmptyState,
  ApiError,
} from '@/components/error-boundary/DataFetchError'

export type { 
  ErrorDisplayProps, 
  LoadingErrorStateProps, 
  NotFoundProps, 
  EmptyStateProps, 
  ApiErrorProps 
} from '@/components/error-boundary/DataFetchError'

// Error Toast Hook
export {
  useErrorToast,
  useApiErrorHandler,
  useAsyncError,
} from './error-toast'

export type { ApiErrorResponse, ErrorToastOptions } from './error-toast'
