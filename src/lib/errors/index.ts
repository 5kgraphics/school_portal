/**
 * Turath College NCE Portal - Error Handling System
 * 
 * Comprehensive error handling with:
 * - Custom error classes for different error types
 * - Standardized error responses
 * - Error codes for frontend handling
 * - Logging integration
 */

// ============================================
// ERROR CODES
// ============================================

export enum ErrorCode {
  // General Errors
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  
  // Validation Errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  INVALID_FORMAT = 'INVALID_FORMAT',
  
  // Authentication Errors
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  SESSION_EXPIRED = 'SESSION_EXPIRED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  
  // Resource Errors
  NOT_FOUND = 'NOT_FOUND',
  STUDENT_NOT_FOUND = 'STUDENT_NOT_FOUND',
  COURSE_NOT_FOUND = 'COURSE_NOT_FOUND',
  RESULT_NOT_FOUND = 'RESULT_NOT_FOUND',
  FEE_NOT_FOUND = 'FEE_NOT_FOUND',
  PROGRAM_NOT_FOUND = 'PROGRAM_NOT_FOUND',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  
  // Conflict Errors
  ALREADY_EXISTS = 'ALREADY_EXISTS',
  DUPLICATE_ENTRY = 'DUPLICATE_ENTRY',
  CONFLICT = 'CONFLICT',
  
  // Business Logic Errors
  INVALID_OPERATION = 'INVALID_OPERATION',
  REGISTRATION_CLOSED = 'REGISTRATION_CLOSED',
  PAYMENT_REQUIRED = 'PAYMENT_REQUIRED',
  ELIGIBILITY_FAILED = 'ELIGIBILITY_FAILED',
  PREREQUISITE_NOT_MET = 'PREREQUISITE_NOT_MET',
  
  // Database Errors
  DATABASE_ERROR = 'DATABASE_ERROR',
  CONNECTION_ERROR = 'CONNECTION_ERROR',
  QUERY_ERROR = 'QUERY_ERROR',
  
  // External Service Errors
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  EMAIL_SERVICE_ERROR = 'EMAIL_SERVICE_ERROR',
  FILE_UPLOAD_ERROR = 'FILE_UPLOAD_ERROR',
  
  // Rate Limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  TOO_MANY_REQUESTS = 'TOO_MANY_REQUESTS',
}

// ============================================
// HTTP STATUS CODES
// ============================================

export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
}

// ============================================
// BASE ERROR CLASS
// ============================================

export class AppError extends Error {
  public readonly code: ErrorCode
  public readonly statusCode: number
  public readonly isOperational: boolean
  public readonly details?: Record<string, unknown>
  public readonly timestamp: Date

  constructor(
    message: string,
    code: ErrorCode = ErrorCode.UNKNOWN_ERROR,
    statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR,
    isOperational: boolean = true,
    details?: Record<string, unknown>
  ) {
    super(message)
    this.name = this.constructor.name
    this.code = code
    this.statusCode = statusCode
    this.isOperational = isOperational
    this.details = details
    this.timestamp = new Date()

    Error.captureStackTrace(this, this.constructor)
  }

  toJSON() {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
        timestamp: this.timestamp.toISOString(),
      }
    }
  }
}

// ============================================
// SPECIFIC ERROR CLASSES
// ============================================

/**
 * Validation Error - For input validation failures
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.VALIDATION_ERROR, HttpStatus.BAD_REQUEST, true, details)
  }
}

/**
 * Not Found Error - For resource not found scenarios
 */
export class NotFoundError extends AppError {
  constructor(resource: string, identifier?: string, details?: Record<string, unknown>) {
    const message = identifier 
      ? `${resource} not found with identifier: ${identifier}`
      : `${resource} not found`
    super(message, ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, true, { resource, identifier, ...details })
  }
}

/**
 * Student Not Found Error
 */
export class StudentNotFoundError extends NotFoundError {
  constructor(identifier: string) {
    super('Student', identifier)
    // Override the code by setting it on the instance
    Object.defineProperty(this, 'code', { 
      value: 'STUDENT_NOT_FOUND' as ErrorCode,
      writable: false,
      configurable: false 
    })
  }
}

/**
 * Authentication Error - For auth failures
 */
export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required', code: ErrorCode = ErrorCode.UNAUTHORIZED) {
    super(message, code, HttpStatus.UNAUTHORIZED, true)
  }
}

/**
 * Invalid Credentials Error
 */
export class InvalidCredentialsError extends AuthenticationError {
  constructor(message: string = 'Invalid email or password') {
    super(message, ErrorCode.INVALID_CREDENTIALS)
  }
}

/**
 * Session Expired Error
 */
export class SessionExpiredError extends AuthenticationError {
  constructor() {
    super('Your session has expired. Please log in again.', ErrorCode.SESSION_EXPIRED)
  }
}

/**
 * Permission Denied Error
 */
export class PermissionDeniedError extends AppError {
  constructor(message: string = 'You do not have permission to perform this action') {
    super(message, ErrorCode.PERMISSION_DENIED, HttpStatus.FORBIDDEN, true)
  }
}

/**
 * Conflict Error - For duplicate entries or conflicts
 */
export class ConflictError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.CONFLICT, HttpStatus.CONFLICT, true, details)
  }
}

/**
 * Duplicate Entry Error
 */
export class DuplicateEntryError extends ConflictError {
  constructor(resource: string, field: string, value: string) {
    super(`${resource} with ${field} '${value}' already exists`, { resource, field, value })
    // Override the code by setting it on the instance
    Object.defineProperty(this, 'code', { 
      value: 'DUPLICATE_ENTRY' as ErrorCode,
      writable: false,
      configurable: false 
    })
  }
}

/**
 * Business Logic Error - For invalid operations
 */
export class BusinessLogicError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.INVALID_OPERATION, details?: Record<string, unknown>) {
    super(message, code, HttpStatus.UNPROCESSABLE_ENTITY, true, details)
  }
}

/**
 * Registration Closed Error
 */
export class RegistrationClosedError extends BusinessLogicError {
  constructor(session?: string) {
    super(
      `Course registration is currently closed${session ? ` for ${session}` : ''}`,
      ErrorCode.REGISTRATION_CLOSED
    )
  }
}

/**
 * Payment Required Error
 */
export class PaymentRequiredError extends BusinessLogicError {
  constructor(amount?: number, details?: Record<string, unknown>) {
    super(
      `Payment required before this action can be performed${amount ? `: ₦${amount.toLocaleString()}` : ''}`,
      ErrorCode.PAYMENT_REQUIRED,
      { amount, ...details }
    )
  }
}

/**
 * Database Error - For database operations failures
 */
export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed', details?: Record<string, unknown>) {
    super(message, ErrorCode.DATABASE_ERROR, HttpStatus.INTERNAL_SERVER_ERROR, false, details)
  }
}

/**
 * External Service Error
 */
export class ExternalServiceError extends AppError {
  constructor(service: string, message?: string, details?: Record<string, unknown>) {
    super(
      message || `${service} service is currently unavailable`,
      ErrorCode.EXTERNAL_SERVICE_ERROR,
      HttpStatus.BAD_GATEWAY,
      false,
      { service, ...details }
    )
  }
}

/**
 * Rate Limit Error
 */
export class RateLimitError extends AppError {
  constructor(retryAfter?: number) {
    super(
      'Too many requests. Please try again later.',
      ErrorCode.RATE_LIMIT_EXCEEDED,
      HttpStatus.TOO_MANY_REQUESTS,
      true,
      { retryAfter }
    )
  }
}

/**
 * File Upload Error
 */
export class FileUploadError extends AppError {
  constructor(message: string = 'File upload failed', details?: Record<string, unknown>) {
    super(message, ErrorCode.FILE_UPLOAD_ERROR, HttpStatus.BAD_REQUEST, true, details)
  }
}

// ============================================
// ERROR FACTORY
// ============================================

export class ErrorFactory {
  /**
   * Create appropriate error from Prisma error
   */
  static fromPrisma(error: unknown): AppError {
    const prismaError = error as { code?: string; meta?: Record<string, unknown>; message?: string }
    
    switch (prismaError.code) {
      case 'P2002':
        // Unique constraint violation
        const target = prismaError.meta?.target as string[] | undefined
        return new DuplicateEntryError(
          'Record',
          target?.[0] || 'field',
          String(prismaError.meta?.target) || ''
        )
      
      case 'P2025':
        // Record not found
        return new NotFoundError('Record')
      
      case 'P2003':
        // Foreign key constraint violation
        return new ValidationError('Referenced record does not exist')
      
      case 'P2014':
        // Relation violation
        return new BusinessLogicError('Operation violates relation constraints')
      
      case 'P2021':
        // Table does not exist
        return new DatabaseError('Database table not found')
      
      default:
        return new DatabaseError(
          prismaError.message || 'Database operation failed',
          { originalCode: prismaError.code }
        )
    }
  }

  /**
   * Create error from unknown error
   */
  static fromUnknown(error: unknown): AppError {
    if (error instanceof AppError) {
      return error
    }

    if (error instanceof Error) {
      // Check for specific error types
      if (error.message.includes('Prisma')) {
        return this.fromPrisma(error)
      }

      if (error.message.includes('JWT') || error.message.includes('token')) {
        return new AuthenticationError(error.message, ErrorCode.TOKEN_INVALID)
      }

      return new AppError(
        error.message,
        ErrorCode.UNKNOWN_ERROR,
        HttpStatus.INTERNAL_SERVER_ERROR,
        false
      )
    }

    return new AppError(
      'An unexpected error occurred',
      ErrorCode.UNKNOWN_ERROR,
      HttpStatus.INTERNAL_SERVER_ERROR,
      false
    )
  }
}

// ============================================
// ERROR TYPE GUARDS
// ============================================

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}

export function isOperationalError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.isOperational
  }
  return false
}

export function isDatabaseError(error: unknown): boolean {
  return error instanceof DatabaseError || 
    (error instanceof AppError && error.code === ErrorCode.DATABASE_ERROR)
}

export function isAuthenticationError(error: unknown): boolean {
  return error instanceof AuthenticationError ||
    (error instanceof AppError && 
      [ErrorCode.UNAUTHORIZED, ErrorCode.INVALID_CREDENTIALS, ErrorCode.SESSION_EXPIRED, ErrorCode.TOKEN_INVALID]
        .includes(error.code))
}

// ============================================
// RE-EXPORT LOGGER FUNCTIONS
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
  LogLevel
} from './logger'

// ============================================
// EXPORT ALL
// ============================================

const errors = {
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
  ErrorCode,
  HttpStatus,
}

export default errors
