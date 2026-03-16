import { NextResponse } from 'next/server'
import { getSessionHistory, getSessionStats, getActiveUsers } from '@/lib/session'

/**
 * GET: Get session history and statistics
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || undefined
    const userType = searchParams.get('userType') as 'student' | 'admin' | null
    const isActive = searchParams.get('active') === 'true' ? true : 
                     searchParams.get('active') === 'false' ? false : undefined
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const statsOnly = searchParams.get('statsOnly') === 'true'
    const activeOnly = searchParams.get('activeOnly') === 'true'

    // Get active users only
    if (activeOnly) {
      const activeUsers = await getActiveUsers()
      return NextResponse.json({ activeUsers })
    }

    // Get stats only
    if (statsOnly) {
      const stats = await getSessionStats()
      return NextResponse.json({ stats })
    }

    // Get session history
    const result = await getSessionHistory({
      userId,
      userType: userType || undefined,
      isActive,
      limit,
      offset,
    })

    // Also get stats
    const stats = await getSessionStats()

    return NextResponse.json({
      sessions: result.sessions,
      total: result.total,
      stats,
    })
  } catch (error) {
    console.error('Error fetching sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch session data' },
      { status: 500 }
    )
  }
}
