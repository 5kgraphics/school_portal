import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// ==========================================
// Admin Statistics API
// Returns comprehensive stats for the dashboard
// ==========================================

export async function GET() {
  try {
    // Student statistics
    const totalStudents = await db.student.count()
    const pendingApplications = await db.student.count({
      where: { status: 'pending' }
    })
    const approvedApplications = await db.student.count({
      where: { status: 'approved' }
    })
    const rejectedApplications = await db.student.count({
      where: { status: 'rejected' }
    })

    // Payment statistics
    const totalPayments = await db.payment.aggregate({
      _sum: {
        amount: true
      },
      where: { status: 'paid' }
    })

    const pendingPayments = await db.payment.count({
      where: { status: 'pending' }
    })

    const paidPayments = await db.payment.count({
      where: { status: 'paid' }
    })

    // Session-specific statistics
    const currentSessionPayments = await db.payment.aggregate({
      _sum: {
        amount: true
      },
      where: { 
        status: 'paid',
        session: '2024/2025'
      }
    })

    // Semester-specific statistics
    const firstSemesterPayments = await db.payment.aggregate({
      _sum: {
        amount: true
      },
      where: { 
        status: 'paid',
        semester: '1st Semester'
      }
    })

    // Get recent students
    const recentStudents = await db.student.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        applicationNumber: true,
        course: true,
        status: true,
        currentSession: true,
        currentSemester: true,
        currentLevel: true,
        createdAt: true
      }
    })

    // Get recent payments
    const recentPayments = await db.payment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          select: {
            fullName: true,
            applicationNumber: true
          }
        }
      }
    })

    // Get current academic session
    const currentSession = await db.academicSession.findFirst({
      where: { isActive: true }
    })

    // Payment breakdown by purpose
    const applicationFees = await db.payment.aggregate({
      _sum: { amount: true },
      where: { purpose: 'application_fee', status: 'paid' }
    })

    const registrationFees = await db.payment.aggregate({
      _sum: { amount: true },
      where: { purpose: 'semester_registration', status: 'paid' }
    })

    const acceptanceFees = await db.payment.aggregate({
      _sum: { amount: true },
      where: { purpose: 'acceptance_fee', status: 'paid' }
    })

    return NextResponse.json({
      stats: {
        totalStudents,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalRevenue: totalPayments._sum.amount || 0,
        pendingPayments,
        paidPayments,
        currentSessionRevenue: currentSessionPayments._sum.amount || 0,
        firstSemesterRevenue: firstSemesterPayments._sum.amount || 0,
        paymentBreakdown: {
          applicationFees: applicationFees._sum.amount || 0,
          registrationFees: registrationFees._sum.amount || 0,
          acceptanceFees: acceptanceFees._sum.amount || 0
        }
      },
      recentStudents,
      recentPayments,
      currentSession: currentSession || {
        session: '2024/2025',
        currentSemester: '1st Semester',
        isActive: true
      }
    })
  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
