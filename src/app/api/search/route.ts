import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Global search for students
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const limit = parseInt(searchParams.get('limit') || '10')
    const searchType = searchParams.get('type') || 'all' // all, students, payments, applications

    if (!query || query.length < 2) {
      return NextResponse.json({ results: [], message: 'Query too short' })
    }

    const results: any = {
      students: [],
      payments: [],
      applications: []
    }

    // Search students
    if (searchType === 'all' || searchType === 'students') {
      const students = await db.student.findMany({
        where: {
          OR: [
            { fullName: { contains: query, mode: 'insensitive' } },
            { applicationNumber: { contains: query, mode: 'insensitive' } },
            { matricNumber: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { phone: { contains: query, mode: 'insensitive' } }
          ]
        },
        select: {
          id: true,
          fullName: true,
          applicationNumber: true,
          matricNumber: true,
          email: true,
          phone: true,
          course: true,
          status: true,
          programType: true,
          currentLevel: true,
          currentSession: true,
          photoUrl: true,
          createdAt: true
        },
        take: limit
      })

      results.students = students
    }

    // Search payments
    if (searchType === 'all' || searchType === 'payments') {
      const payments = await db.payment.findMany({
        where: {
          OR: [
            { invoiceId: { contains: query, mode: 'insensitive' } },
            { purpose: { contains: query, mode: 'insensitive' } }
          ]
        },
        include: {
          student: {
            select: {
              fullName: true,
              applicationNumber: true,
              matricNumber: true
            }
          }
        },
        take: limit
      })

      results.payments = payments
    }

    // Search applications (pending students)
    if (searchType === 'all' || searchType === 'applications') {
      const applications = await db.student.findMany({
        where: {
          status: 'pending',
          OR: [
            { fullName: { contains: query, mode: 'insensitive' } },
            { applicationNumber: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } }
          ]
        },
        select: {
          id: true,
          fullName: true,
          applicationNumber: true,
          email: true,
          course: true,
          programType: true,
          createdAt: true
        },
        take: limit
      })

      results.applications = applications
    }

    // Calculate totals
    const totals = {
      students: results.students?.length || 0,
      payments: results.payments?.length || 0,
      applications: results.applications?.length || 0,
      total: (results.students?.length || 0) + (results.payments?.length || 0) + (results.applications?.length || 0)
    }

    return NextResponse.json({ results, totals })
  } catch (error) {
    console.error('Error in search:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
