import { NextResponse } from 'next/server'
import { unblockUser } from '@/lib/security'

/**
 * POST: Unblock a user
 */
export async function POST(request: Request) {
  try {
    const { identifier, userType, adminId } = await request.json()

    if (!identifier || !userType || !adminId) {
      return NextResponse.json(
        { error: 'Identifier, user type, and admin ID are required' },
        { status: 400 }
      )
    }

    if (userType !== 'student' && userType !== 'admin') {
      return NextResponse.json(
        { error: 'Invalid user type. Must be "student" or "admin"' },
        { status: 400 }
      )
    }

    const result = await unblockUser(identifier, userType, adminId)

    if (result.success) {
      return NextResponse.json({ message: result.message })
    } else {
      return NextResponse.json({ error: result.message }, { status: 400 })
    }
  } catch (error) {
    console.error('Error unblocking user:', error)
    return NextResponse.json(
      { error: 'Failed to unblock user' },
      { status: 500 }
    )
  }
}
