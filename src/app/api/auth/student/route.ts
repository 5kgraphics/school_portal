import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyPassword } from '@/lib/auth'
import {
  checkUserBlockStatus,
  recordFailedAttempt,
  clearFailedAttempts,
  getClientIp,
  getUserAgent
} from '@/lib/security'
import { createSession } from '@/lib/session'
import { 
  ValidationError, 
  AuthenticationError, 
  InvalidCredentialsError,
  ErrorFactory,
  logInfo,
  logError,
  logWarn
} from '@/lib/errors'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { applicationNumber, password } = body

    // Validate input
    if (!applicationNumber || !password) {
      throw new ValidationError('Application number and password are required')
    }

    const identifier = applicationNumber.toUpperCase()
    const clientIp = getClientIp(request)
    const userAgent = getUserAgent(request)

    logInfo('Login attempt', { identifier, clientIp })

    // Check if user is currently blocked
    const blockStatus = await checkUserBlockStatus(identifier, 'student')
    
    if (blockStatus.isBlocked) {
      logWarn('Blocked user attempted login', { identifier, isPermanent: blockStatus.isPermanent })
      return NextResponse.json(
        {
          error: blockStatus.warningMessage || 'Your account is currently locked.',
          isBlocked: true,
          isPermanent: blockStatus.isPermanent,
          blockExpiresAt: blockStatus.blockExpiresAt,
          code: 'ACCOUNT_LOCKED'
        },
        { status: 429 } // Too Many Requests
      )
    }

    // Find student by application number or matric number
    const student = await db.student.findFirst({
      where: {
        OR: [
          { applicationNumber: identifier },
          { matricNumber: identifier }
        ]
      },
      include: {
        payments: {
          orderBy: { createdAt: 'desc' }
        },
        registrations: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    // Record failed attempt if student not found
    if (!student) {
      logWarn('Login failed - student not found', { identifier })
      const attemptResult = await recordFailedAttempt(identifier, 'student', clientIp, userAgent)
      
      return NextResponse.json(
        {
          error: attemptResult.message,
          warning: attemptResult.warningShown,
          remainingAttempts: attemptResult.remainingAttempts,
          isBlocked: attemptResult.blocked,
          isPermanent: attemptResult.isPermanent,
          blockExpiresAt: attemptResult.blockExpiresAt,
          code: 'INVALID_CREDENTIALS'
        },
        { status: 401 }
      )
    }

    // Verify password
    const isValid = await verifyPassword(password, student.password)

    if (!isValid) {
      // Record failed attempt
      logWarn('Login failed - invalid password', { identifier, studentId: student.id })
      const attemptResult = await recordFailedAttempt(identifier, 'student', clientIp, userAgent)
      
      return NextResponse.json(
        {
          error: attemptResult.message,
          warning: attemptResult.warningShown,
          remainingAttempts: attemptResult.remainingAttempts,
          isBlocked: attemptResult.blocked,
          isPermanent: attemptResult.isPermanent,
          blockExpiresAt: attemptResult.blockExpiresAt,
          code: 'INVALID_CREDENTIALS'
        },
        { status: 401 }
      )
    }

    // Clear any failed attempts on successful login
    await clearFailedAttempts(identifier, 'student')

    // Create session record
    const session = await createSession(
      student.id,
      'student',
      student.applicationNumber,
      student.fullName,
      clientIp,
      userAgent
    )

    // Return student data without password
    const { password: _, ...studentData } = student

    logInfo('Student login successful', { 
      studentId: student.id, 
      applicationNumber: student.applicationNumber,
      sessionId: session.sessionId 
    })

    return NextResponse.json({
      message: 'Login successful',
      student: studentData,
      sessionId: session.sessionId
    })
  } catch (error) {
    logError('Student login error', { error })
    
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      )
    }
    
    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Invalid request format', code: 'INVALID_REQUEST' },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { error: 'Login failed. Please try again later.', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
