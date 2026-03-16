import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Fetch all transcript requests (admin view)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const requestType = searchParams.get('requestType')

    const where: Record<string, unknown> = {}
    
    if (status && status !== 'all') {
      where.status = status
    }
    
    if (requestType && requestType !== 'all') {
      where.requestType = requestType
    }

    const transcriptRequests = await db.transcriptRequest.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            matricNumber: true,
            applicationNumber: true,
            email: true,
            phone: true,
            course: true,
            programType: true,
            currentLevel: true
          }
        }
      },
      orderBy: { requestedAt: 'desc' }
    })

    // Get statistics
    const stats = await db.transcriptRequest.groupBy({
      by: ['status'],
      _count: true
    })

    const totalRequests = await db.transcriptRequest.count()
    const pendingPayments = await db.transcriptRequest.count({
      where: { paymentStatus: 'pending' }
    })

    const statistics = {
      total: totalRequests,
      pending: stats.find(s => s.status === 'pending')?._count || 0,
      processing: stats.find(s => s.status === 'processing')?._count || 0,
      ready: stats.find(s => s.status === 'ready')?._count || 0,
      dispatched: stats.find(s => s.status === 'dispatched')?._count || 0,
      cancelled: stats.find(s => s.status === 'cancelled')?._count || 0,
      pendingPayments
    }

    return NextResponse.json({ 
      requests: transcriptRequests,
      statistics 
    })
  } catch (error) {
    console.error('Admin transcripts API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
