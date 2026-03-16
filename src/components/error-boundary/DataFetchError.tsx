'use client'

import React, { ReactNode } from 'react'
import { AlertTriangle, RefreshCw, FileQuestion } from 'lucide-react'

// ============================================
// TYPES
// ============================================

export interface ErrorDisplayProps {
  title?: string
  message?: string
  error?: Error | null
  onRetry?: () => void
  retryText?: string
  showRetry?: boolean
  showDetails?: boolean
  variant?: 'error' | 'warning' | 'not-found' | 'empty'
  icon?: ReactNode
  className?: string
}

// ============================================
// ERROR DISPLAY COMPONENT
// ============================================

export function ErrorDisplay({
  title,
  message,
  error,
  onRetry,
  retryText = 'Try Again',
  showRetry = true,
  showDetails = false,
  variant = 'error',
  icon,
  className = '',
}: ErrorDisplayProps): ReactNode {
  const variants = {
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      titleColor: 'text-red-800',
      textColor: 'text-red-600',
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      titleColor: 'text-amber-800',
      textColor: 'text-amber-600',
    },
    'not-found': {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      iconBg: 'bg-gray-100',
      iconColor: 'text-gray-500',
      titleColor: 'text-gray-700',
      textColor: 'text-gray-500',
    },
    empty: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-500',
      titleColor: 'text-blue-700',
      textColor: 'text-blue-500',
    },
  }

  const styles = variants[variant]
  const defaultTitle = variant === 'not-found' ? 'Not Found' : 
                       variant === 'empty' ? 'No Data' : 'Error'
  const defaultIcon = variant === 'not-found' ? <FileQuestion className="h-8 w-8" /> :
                      variant === 'empty' ? <FileQuestion className="h-8 w-8" /> :
                      <AlertTriangle className="h-8 w-8" />

  return (
    <div className={`rounded-xl border ${styles.bg} ${styles.border} p-6 ${className}`}>
      <div className="flex flex-col items-center text-center">
        {/* Icon */}
        <div className={`${styles.iconBg} ${styles.iconColor} p-3 rounded-full mb-4`}>
          {icon || defaultIcon}
        </div>

        {/* Title */}
        <h3 className={`text-lg font-semibold ${styles.titleColor} mb-2`}>
          {title || defaultTitle}
        </h3>

        {/* Message */}
        {message && (
          <p className={`text-sm ${styles.textColor} mb-4 max-w-md`}>
            {message}
          </p>
        )}

        {/* Error Details */}
        {showDetails && error && (
          <details className="w-full mb-4">
            <summary className="cursor-pointer text-xs text-gray-500 hover:text-gray-700 mb-2">
              Technical details
            </summary>
            <pre className="text-xs text-gray-600 bg-white p-3 rounded-lg overflow-auto max-h-32 text-left">
              {error.message}
              {error.stack && `\n\n${error.stack}`}
            </pre>
          </details>
        )}

        {/* Retry Button */}
        {showRetry && onRetry && (
          <button
            onClick={onRetry}
            className={`flex items-center gap-2 px-4 py-2 bg-white rounded-lg 
              border border-gray-200 hover:bg-gray-50 transition-colors text-gray-700`}
          >
            <RefreshCw className="h-4 w-4" />
            {retryText}
          </button>
        )}
      </div>
    </div>
  )
}

// ============================================
// LOADING ERROR STATE
// ============================================

export interface LoadingErrorStateProps {
  isLoading: boolean
  error: Error | null
  children: ReactNode
  onRetry?: () => void
  loadingComponent?: ReactNode
  errorTitle?: string
  errorMessage?: string
}

export function LoadingErrorState({
  isLoading,
  error,
  children,
  onRetry,
  loadingComponent,
  errorTitle,
  errorMessage,
}: LoadingErrorStateProps): ReactNode {
  if (isLoading) {
    return (
      <>
        {loadingComponent || (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        )}
      </>
    )
  }

  if (error) {
    return (
      <ErrorDisplay
        title={errorTitle}
        message={errorMessage || error.message}
        error={error}
        onRetry={onRetry}
        showDetails={process.env.NODE_ENV === 'development'}
      />
    )
  }

  return <>{children}</>
}

// ============================================
// NOT FOUND COMPONENT
// ============================================

export interface NotFoundProps {
  resource?: string
  identifier?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function NotFound({ resource = 'Resource', identifier, action }: NotFoundProps): ReactNode {
  return (
    <div className="rounded-xl border bg-gray-50 border-gray-200 p-6">
      <div className="flex flex-col items-center text-center">
        <div className="bg-gray-100 text-gray-500 p-3 rounded-full mb-4">
          <FileQuestion className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          {`${resource} Not Found`}
        </h3>
        <p className="text-sm text-gray-500 mb-4 max-w-md">
          {identifier ? 
            `We couldn't find the ${resource.toLowerCase()} with identifier "${identifier}".` :
            `The ${resource.toLowerCase()} you're looking for doesn't exist or has been removed.`}
        </p>
        {action && (
          <button
            onClick={action.onClick}
            className="mt-4 px-4 py-2 text-sm text-green-600 hover:text-green-700 font-medium"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  )
}

// ============================================
// EMPTY STATE COMPONENT
// ============================================

export interface EmptyStateProps {
  title?: string
  message?: string
  icon?: ReactNode
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ 
  title = 'No Data', 
  message = 'There is no data to display.',
  icon,
  action,
}: EmptyStateProps): ReactNode {
  return (
    <div className="rounded-xl border bg-blue-50 border-blue-200 p-6">
      <div className="flex flex-col items-center text-center">
        <div className="bg-blue-100 text-blue-500 p-3 rounded-full mb-4">
          {icon || <FileQuestion className="h-8 w-8" />}
        </div>
        <h3 className="text-lg font-semibold text-blue-700 mb-2">{title}</h3>
        <p className="text-sm text-blue-500 mb-4 max-w-md">{message}</p>
        {action && (
          <button
            onClick={action.onClick}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  )
}

// ============================================
// API ERROR COMPONENT
// ============================================

export interface ApiErrorProps {
  error: {
    code?: string
    message: string
    details?: Record<string, unknown>
  }
  onRetry?: () => void
}

export function ApiError({ error, onRetry }: ApiErrorProps): ReactNode {
  const getErrorTitle = (): string => {
    switch (error.code) {
      case 'UNAUTHORIZED':
      case 'INVALID_CREDENTIALS':
      case 'SESSION_EXPIRED':
        return 'Authentication Required'
      case 'PERMISSION_DENIED':
        return 'Access Denied'
      case 'NOT_FOUND':
        return 'Not Found'
      case 'VALIDATION_ERROR':
        return 'Invalid Data'
      case 'RATE_LIMIT_EXCEEDED':
        return 'Too Many Requests'
      default:
        return 'Error'
    }
  }

  const getErrorMessage = (): string => {
    switch (error.code) {
      case 'UNAUTHORIZED':
        return 'Please log in to access this resource.'
      case 'INVALID_CREDENTIALS':
        return 'The email or password you entered is incorrect.'
      case 'SESSION_EXPIRED':
        return 'Your session has expired. Please log in again.'
      case 'PERMISSION_DENIED':
        return 'You do not have permission to perform this action.'
      case 'RATE_LIMIT_EXCEEDED':
        return 'You have made too many requests. Please wait a moment and try again.'
      default:
        return error.message || 'An unexpected error occurred. Please try again.'
    }
  }

  return (
    <ErrorDisplay
      title={getErrorTitle()}
      message={getErrorMessage()}
      onRetry={onRetry}
      showRetry={error.code !== 'UNAUTHORIZED' && error.code !== 'PERMISSION_DENIED'}
    />
  )
}

export default ErrorDisplay
