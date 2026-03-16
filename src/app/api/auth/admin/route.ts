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

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const identifier = email.toLowerCase()
    const clientIp = getClientIp(request)
    const userAgent = getUserAgent(request)

    // Check if user is currently blocked
    const blockStatus = await checkUserBlockStatus(identifier, 'admin')
    
    if (blockStatus.isBlocked) {
      return NextResponse.json(
        {
          error: blockStatus.warningMessage || 'Your account is currently locked.',
          isBlocked: true,
          isPermanent: blockStatus.isPermanent,
          blockExpiresAt: blockStatus.blockExpiresAt
        },
        { status: 429 } // Too Many Requests
      )
    }

    // Find admin by email
    const admin = await db.admin.findUnique({
      where: { email: identifier }
    })

    // Record failed attempt if admin not found
    if (!admin) {
      const attemptResult = await recordFailedAttempt(identifier, 'admin', clientIp, userAgent)
      
      return NextResponse.json(
        {
          error: attemptResult.message,
          warning: attemptResult.warningShown,
          remainingAttempts: attemptResult.remainingAttempts,
          isBlocked: attemptResult.blocked,
          isPermanent: attemptResult.isPermanent,
          blockExpiresAt: attemptResult.blockExpiresAt
        },
        { status: 401 }
      )
    }

    // Verify password
    const isValid = await verifyPassword(password, admin.password)

    if (!isValid) {
      // Record failed attempt
      const attemptResult = await recordFailedAttempt(identifier, 'admin', clientIp, userAgent)
      
      return NextResponse.json(
        {
          error: attemptResult.message,
          warning: attemptResult.warningShown,
          remainingAttempts: attemptResult.remainingAttempts,
          isBlocked: attemptResult.blocked,
          isPermanent: attemptResult.isPermanent,
          blockExpiresAt: attemptResult.blockExpiresAt
        },
        { status: 401 }
      )
    }

    // Clear any failed attempts on successful login
    await clearFailedAttempts(identifier, 'admin')

    // Create session record
    const session = await createSession(
      admin.id,
      'admin',
      admin.email,
      admin.name,
      clientIp,
      userAgent
    )

    // Return admin data without password
    const { password: _, ...adminData } = admin

    return NextResponse.json({
      message: 'Login successful',
      admin: adminData,
      sessionId: session.sessionId
    })
  } catch (error) {
    console.error('Admin login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
