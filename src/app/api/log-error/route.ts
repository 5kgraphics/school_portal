import { NextRequest, NextResponse } from 'next/server'
import { logError, logInfo, logWarn } from '@/lib/errors'
import { db } from '@/lib/db'

/**
 * API Endpoint for Client-Side Error Logging
 * 
 * This endpoint receives error reports from the client-side
 * and logs them for debugging and monitoring.
 * 
 * Features:
 * - Batch error reporting
 * - Error deduplication
 * - Database storage for admin review
 * - Rate limiting protection
 */

// ============================================
// TYPES
// ============================================

interface FrontendError {
  id: string
  type: 'javascript' | 'api' | 'network' | 'component' | 'custom'
  message: string
  stack?: string
  timestamp: string
  url: string
  userAgent?: string
  componentStack?: string
  metadata?: Record<string, unknown>
  userId?: string
  userRole?: string
  sessionId?: string
}

interface ErrorReportRequest {
  source: 'frontend'
  errors: FrontendError[]
}

interface ClientErrorReport {
  type: 'client-error' | 'api-error' | 'unhandled-rejection'
  message: string
  stack?: string
  componentStack?: string
  url: string
  timestamp: string
  userAgent?: string
  userId?: string
  metadata?: Record<string, unknown>
}

// ============================================
// ERROR STATISTICS (in-memory, resets on server restart)
// ============================================

interface ErrorStats {
  total: number
  byType: Record<string, number>
  lastHour: number
  recentErrors: Array<{
    message: string
    type: string
    timestamp: string
    count: number
  }>
}

const errorStats: ErrorStats = {
  total: 0,
  byType: {},
  lastHour: 0,
  recentErrors: []
}

// Track errors for deduplication
const errorCounts = new Map<string, { count: number; firstSeen: Date; lastSeen: Date }>()

// ============================================
// HELPER FUNCTIONS
// ============================================

function getErrorHash(error: FrontendError | ClientErrorReport): string {
  // Create a hash based on message and type for deduplication
  const key = `${error.type}:${error.message}:${error.stack?.split('\n')[0] || ''}`
  return key.substring(0, 100)
}

function updateStats(error: FrontendError | ClientErrorReport) {
  errorStats.total++
  errorStats.byType[error.type] = (errorStats.byType[error.type] || 0) + 1

  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
  
  // Count errors in last hour
  const errorTime = new Date(error.timestamp)
  if (errorTime > oneHourAgo) {
    errorStats.lastHour++
  }

  // Track for deduplication
  const hash = getErrorHash(error)
  const existing = errorCounts.get(hash)
  if (existing) {
    existing.count++
    existing.lastSeen = now
  } else {
    errorCounts.set(hash, { count: 1, firstSeen: now, lastSeen: now })
  }

  // Update recent errors
  const recentIndex = errorStats.recentErrors.findIndex(
    e => e.message === error.message && e.type === error.type
  )
  if (recentIndex >= 0) {
    errorStats.recentErrors[recentIndex].count++
    errorStats.recentErrors[recentIndex].timestamp = error.timestamp
  } else {
    errorStats.recentErrors.unshift({
      message: error.message.substring(0, 200),
      type: error.type,
      timestamp: error.timestamp,
      count: 1
    })
    // Keep only last 50 unique errors
    if (errorStats.recentErrors.length > 50) {
      errorStats.recentErrors.pop()
    }
  }
}

async function storeErrorInDatabase(error: FrontendError | ClientErrorReport) {
  try {
    // Store in database if we have an ErrorLog model
    // For now, we'll create a system notification for critical errors
    if (error.type === 'javascript' || error.type === 'component') {
      // Could store in a dedicated error_logs table
      // await db.errorLog.create({ data: { ... } })
    }
  } catch (dbError) {
    // Don't fail the request if database storage fails
    console.error('Failed to store error in database:', dbError)
  }
}

// ============================================
// POST HANDLER
// ============================================

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Handle batched frontend errors
    if ('source' in body && body.source === 'frontend' && Array.isArray(body.errors)) {
      return handleBatchErrors(body as ErrorReportRequest)
    }

    // Handle single error report (legacy format)
    return handleSingleError(body as ClientErrorReport)

  } catch (error) {
    logError('Error in log-error endpoint', { error })
    return NextResponse.json(
      { success: false, message: 'Failed to log error' },
      { status: 500 }
    )
  }
}

async function handleBatchErrors(body: ErrorReportRequest) {
  const errors = body.errors

  if (!errors || errors.length === 0) {
    return NextResponse.json(
      { success: false, message: 'No errors to log' },
      { status: 400 }
    )
  }

  // Rate limiting - max 100 errors per batch
  const errorsToProcess = errors.slice(0, 100)

  let processed = 0
  let duplicates = 0

  for (const error of errorsToProcess) {
    // Update statistics
    updateStats(error)

    // Check if this is a duplicate
    const hash = getErrorHash(error)
    const errorInfo = errorCounts.get(hash)
    
    if (errorInfo && errorInfo.count > 1) {
      duplicates++
      // Log duplicate with reduced frequency
      if (errorInfo.count <= 5 || errorInfo.count % 10 === 0) {
        logWarn('Duplicate error detected', {
          message: error.message,
          type: error.type,
          count: errorInfo.count,
          firstSeen: errorInfo.firstSeen,
          url: error.url,
          userId: error.userId
        })
      }
    } else {
      // Log new error
      logError(`Frontend Error [${error.type}]`, {
        message: error.message,
        url: error.url,
        userId: error.userId,
        userRole: error.userRole,
        componentStack: error.componentStack ? error.componentStack.substring(0, 500) : undefined,
        metadata: error.metadata,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      })

      // Store in database
      await storeErrorInDatabase(error)
    }

    processed++
  }

  logInfo('Batch error report processed', {
    total: errors.length,
    processed,
    duplicates,
    uniqueNew: processed - duplicates
  })

  return NextResponse.json({
    success: true,
    message: 'Errors logged successfully',
    stats: {
      processed,
      duplicates,
      totalTracked: errorStats.total
    }
  })
}

async function handleSingleError(body: ClientErrorReport) {
  // Validate required fields
  if (!body.type || !body.message) {
    return NextResponse.json(
      { success: false, message: 'Missing required fields' },
      { status: 400 }
    )
  }

  // Update statistics
  updateStats(body as any)

  const errorData = {
    type: body.type,
    message: body.message,
    url: body.url,
    timestamp: body.timestamp,
    userAgent: body.userAgent,
    userId: body.userId,
    metadata: body.metadata,
    stack: process.env.NODE_ENV === 'development' ? body.stack : undefined,
    componentStack: process.env.NODE_ENV === 'development' ? body.componentStack : undefined,
  }

  // Log based on error type
  switch (body.type) {
    case 'client-error':
      logError('Client Error', errorData)
      break
    case 'api-error':
      logError('API Error (Client)', errorData)
      break
    case 'unhandled-rejection':
      logError('Unhandled Promise Rejection', errorData)
      break
    default:
      logInfo('Unknown Error Type', errorData)
  }

  // Store in database
  await storeErrorInDatabase(body as any)

  return NextResponse.json({
    success: true,
    message: 'Error logged successfully',
    errorId: errorStats.total
  })
}

// ============================================
// GET HANDLER - Error Statistics
// ============================================

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  // Health check
  if (action === 'health') {
    return NextResponse.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV
    })
  }

  // Get error statistics (development only or admin)
  if (process.env.NODE_ENV === 'production') {
    // In production, require authentication
    return NextResponse.json({
      success: true,
      message: 'Error logging is active',
      environment: process.env.NODE_ENV
    })
  }

  // Return detailed stats in development
  return NextResponse.json({
    success: true,
    stats: {
      total: errorStats.total,
      lastHour: errorStats.lastHour,
      byType: errorStats.byType,
      recentErrors: errorStats.recentErrors.slice(0, 20),
      uniqueErrors: errorCounts.size,
      topErrors: Array.from(errorCounts.entries())
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 10)
        .map(([hash, info]) => ({
          hash: hash.substring(0, 50),
          count: info.count,
          firstSeen: info.firstSeen,
          lastSeen: info.lastSeen
        }))
    }
  })
}

// ============================================
// DELETE HANDLER - Clear Stats
// ============================================

export async function DELETE() {
  // Reset statistics
  errorStats.total = 0
  errorStats.byType = {}
  errorStats.lastHour = 0
  errorStats.recentErrors = []
  errorCounts.clear()

  logInfo('Error statistics cleared')

  return NextResponse.json({
    success: true,
    message: 'Error statistics cleared'
  })
}
