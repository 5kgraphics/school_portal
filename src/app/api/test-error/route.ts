import { NextRequest, NextResponse } from 'next/server'
import { logInfo, logError, ValidationError, ErrorFactory } from '@/lib/errors'

/**
 * Error System Test Endpoint
 * 
 * Use this endpoint to test the error handling system:
 * - Test different error types
 * - Verify error logging
 * - Test frontend error capture
 */

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const testType = searchParams.get('type') || 'info'

  try {
    switch (testType) {
      case 'info':
        logInfo('Test info log', { source: 'test-endpoint' })
        return NextResponse.json({ 
          success: true, 
          message: 'Info log test passed',
          timestamp: new Date().toISOString()
        })

      case 'warning':
        logInfo('Test warning log', { source: 'test-endpoint', level: 'warn' })
        return NextResponse.json({ 
          success: true, 
          message: 'Warning log test passed',
          timestamp: new Date().toISOString()
        })

      case 'error':
        logError('Test error log', { source: 'test-endpoint' })
        return NextResponse.json({ 
          success: true, 
          message: 'Error log test passed',
          timestamp: new Date().toISOString()
        })

      case 'validation':
        throw new ValidationError('Test validation error', { field: 'test' })

      case 'notfound':
        return NextResponse.json(
          { error: 'Test not found error', code: 'NOT_FOUND' },
          { status: 404 }
        )

      case 'server':
        throw new Error('Test internal server error')

      case 'prisma':
        // Simulate a Prisma error
        const prismaError = {
          code: 'P2002',
          meta: { target: ['email'] },
          message: 'Unique constraint failed'
        }
        const appError = ErrorFactory.fromPrisma(prismaError)
        return NextResponse.json(
          { error: appError.message, code: appError.code },
          { status: appError.statusCode }
        )

      case 'timeout':
        // Simulate a slow response
        await new Promise(resolve => setTimeout(resolve, 5000))
        return NextResponse.json({ 
          success: true, 
          message: 'Slow response completed',
          timestamp: new Date().toISOString()
        })

      case 'all':
        // Run all tests
        const results: Array<{ test: string; status: string; error?: string }> = []
        
        try {
          logInfo('Test info log', { test: 'all' })
          results.push({ test: 'info', status: 'passed' })
        } catch (e) {
          results.push({ test: 'info', status: 'failed', error: String(e) })
        }

        try {
          logError('Test error log', { test: 'all' })
          results.push({ test: 'error', status: 'passed' })
        } catch (e) {
          results.push({ test: 'error', status: 'failed', error: String(e) })
        }

        try {
          throw new ValidationError('Test validation error')
        } catch (e) {
          results.push({ test: 'validation', status: 'passed', error: (e as Error).message })
        }

        try {
          const prismaErr = { code: 'P2002', meta: { target: ['email'] }, message: 'Test' }
          ErrorFactory.fromPrisma(prismaErr)
          results.push({ test: 'prisma', status: 'passed' })
        } catch (e) {
          results.push({ test: 'prisma', status: 'failed', error: String(e) })
        }

        return NextResponse.json({
          success: true,
          message: 'All tests completed',
          results,
          timestamp: new Date().toISOString()
        })

      default:
        return NextResponse.json({
          success: true,
          message: 'Error test endpoint',
          availableTests: [
            'info - Test info logging',
            'warning - Test warning logging',
            'error - Test error logging',
            'validation - Test ValidationError',
            'notfound - Test 404 response',
            'server - Test server error (throws)',
            'prisma - Test Prisma error handling',
            'timeout - Test slow response (5s)',
            'all - Run all tests'
          ],
          usage: '/api/test-error?type=<test_type>'
        })
    }
  } catch (error) {
    // Handle known error types
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message, code: error.code, details: error.details },
        { status: error.statusCode }
      )
    }
    
    // Handle unknown errors
    logError('Error in test endpoint', { error, testType })
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Test receiving and logging frontend errors
    logInfo('Frontend error test received', { 
      body: JSON.stringify(body).substring(0, 500) 
    })
    
    return NextResponse.json({
      success: true,
      message: 'Error report received',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    logError('Error in test endpoint', { error })
    return NextResponse.json(
      { error: 'Test endpoint error' },
      { status: 500 }
    )
  }
}
