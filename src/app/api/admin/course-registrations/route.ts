import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all course registrations for admin
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')
    const programType = searchParams.get('programType')

    const where: any = {}

    if (status) {
      where.status = status
    }
    if (session) {
      where.session = session
    }
    if (semester) {
      where.semester = semester
    }
    if (programType) {
      where.student = {
        programType: programType
      }
    }

    const registrations = await db.semesterRegistration.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            applicationNumber: true,
            matricNumber: true,
            programType: true,
            course: true,
            email: true
          }
        },
        courseRegistrations: {
          select: {
            id: true,
            courseId: true,
            courseCode: true,
            courseTitle: true,
            creditUnit: true,
            status: true,
            isCarryover: true
          }
        }
      },
      orderBy: [
        { status: 'asc' }, // pending/submitted first
        { registeredAt: 'desc' }
      ]
    })

    // Get statistics
    const stats = {
      total: registrations.length,
      pending: registrations.filter(r => r.status === 'pending' || r.status === 'submitted').length,
      approved: registrations.filter(r => r.status === 'approved').length,
      rejected: registrations.filter(r => r.status === 'rejected').length
    }

    return NextResponse.json({
      registrations,
      stats
    })

  } catch (error) {
    console.error('Error fetching course registrations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch course registrations' },
      { status: 500 }
    )
  }
}
