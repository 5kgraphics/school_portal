import { NextResponse } from 'next/server'
import { getBlockedUsers } from '@/lib/security'
import { db } from '@/lib/db'

/**
 * GET: Get all blocked users and failed login attempts
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const includeExpired = searchParams.get('includeExpired') === 'true'

    // Get blocked users
    const blockedUsers = await getBlockedUsers(includeExpired)

    // Get recent failed login attempts (last 24 hours)
    const recentAttempts = await db.failedLoginAttempt.findMany({
      where: {
        lastAttempt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      },
      orderBy: { lastAttempt: 'desc' },
      take: 50
    })

    // Calculate stats
    const stats = {
      totalBlocked: blockedUsers.length,
      permanentBlocks: blockedUsers.filter(b => b.isPermanent).length,
      temporaryBlocks: blockedUsers.filter(b => !b.isPermanent).length,
      recentAttempts: recentAttempts.length,
      highRiskUsers: recentAttempts.filter(a => a.attemptCount >= 3).length
    }

    return NextResponse.json({
      blockedUsers,
      recentAttempts,
      stats
    })
  } catch (error) {
    console.error('Error fetching security data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch security data' },
      { status: 500 }
    )
  }
}
