import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all application progress records
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // incomplete, completed, verified

    const whereClause: any = {}
    if (status && status !== 'all') {
      whereClause.status = status
    }

    const progressRecords = await db.applicationProgress.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            applicationNumber: true,
            fullName: true,
            email: true,
            phone: true,
            course: true,
            status: true,
            payments: {
              where: {
                purpose: 'application_fee',
                status: 'paid'
              },
              select: {
                id: true,
                invoiceId: true,
                amount: true,
                paymentDate: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Calculate stats
    const allRecords = await db.applicationProgress.findMany()
    const stats = {
      total: allRecords.length,
      incomplete: allRecords.filter(r => r.status === 'incomplete').length,
      completed: allRecords.filter(r => r.status === 'completed').length,
      verified: allRecords.filter(r => r.status === 'verified').length
    }

    return NextResponse.json({
      progressRecords,
      stats
    })
  } catch (error) {
    console.error('Fetch application progress error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
