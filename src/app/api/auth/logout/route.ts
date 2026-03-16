import { NextResponse } from 'next/server'
import { endSession, endAllUserSessions } from '@/lib/session'

export async function POST(request: Request) {
  try {
    const { sessionId, userId, userType, reason = 'manual' } = await request.json()

    if (sessionId) {
      // End specific session
      const result = await endSession(sessionId, reason)
      
      if (result.success) {
        return NextResponse.json({
          message: 'Logged out successfully',
          duration: result.duration
        })
      } else {
        return NextResponse.json(
          { error: 'Session not found' },
          { status: 404 }
        )
      }
    }

    if (userId && userType) {
      // End all sessions for a user
      const count = await endAllUserSessions(userId, userType, reason)
      
      return NextResponse.json({
        message: `Ended ${count} active session(s)`,
        count
      })
    }

    return NextResponse.json(
      { error: 'Session ID or User ID with type is required' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
