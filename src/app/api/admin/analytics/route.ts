import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, ProgramType } from '@prisma/client'

const db = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionFilter = searchParams.get('session') || 'all'

    // Get all students with related data
    const students = await db.student.findMany({
      include: {
        program: true,
        payments: true,
        studentFees: true,
        results: true
      }
    })

    // Get fee structures
    const feeStructures = await db.feeStructure.findMany({
      where: { isActive: true }
    })

    // Get student fees
    const studentFees = await db.studentFee.findMany({
      include: {
        student: {
          include: { program: true }
        }
      }
    })

    // Get results
    const results = await db.result.findMany()

    // Calculate overview stats
    const totalStudents = students.length
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const newStudentsThisMonth = students.filter(s => {
      const createdAt = new Date(s.createdAt)
      return createdAt.getMonth() === currentMonth && createdAt.getFullYear() === currentYear
    }).length

    const approvedStudents = students.filter(s => s.status === 'approved').length
    const pendingApplications = students.filter(s => s.status === 'pending').length

    // Calculate revenue
    const paidPayments = students.flatMap(s => s.payments).filter(p => p.status === 'paid')
    const totalRevenue = paidPayments.reduce((sum, p) => sum + p.amount, 0)
    const pendingPayments = studentFees.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.balance, 0)

    // Get active courses
    const activeCourses = await db.course.count({ where: { isActive: true } })

    // Program Distribution
    const programCounts: Record<string, number> = {
      NCE: 0,
      DIPLOMA: 0,
      B_ED: 0,
      B_SC: 0
    }

    students.forEach(s => {
      const programType = s.programType || 'NCE'
      programCounts[programType] = (programCounts[programType] || 0) + 1
    })

    const programDistribution = [
      { name: 'NCE', value: programCounts['NCE'] || 0, color: '#16a34a' },
      { name: 'Diploma', value: programCounts['DIPLOMA'] || 0, color: '#2563eb' },
      { name: 'B.Ed', value: programCounts['B_ED'] || 0, color: '#9333ea' },
      { name: 'B.Sc', value: programCounts['B_SC'] || 0, color: '#dc2626' }
    ]

    // Monthly Enrollment (last 12 months)
    const monthlyEnrollment: { month: string; students: number; revenue: number }[] = []
    for (let i = 11; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthName = date.toLocaleString('default', { month: 'short', year: '2-digit' })

      const monthStudents = students.filter(s => {
        const createdAt = new Date(s.createdAt)
        return createdAt.getMonth() === date.getMonth() && createdAt.getFullYear() === date.getFullYear()
      }).length

      const monthRevenue = paidPayments.filter(p => {
        const paymentDate = p.paymentDate ? new Date(p.paymentDate) : null
        return paymentDate && paymentDate.getMonth() === date.getMonth() && paymentDate.getFullYear() === date.getFullYear()
      }).reduce((sum, p) => sum + p.amount, 0)

      monthlyEnrollment.push({
        month: monthName,
        students: monthStudents,
        revenue: monthRevenue
      })
    }

    // Level Distribution
    const levelCounts: Record<string, number> = {}
    students.forEach(s => {
      const level = s.currentLevel || 'NCE I'
      levelCounts[level] = (levelCounts[level] || 0) + 1
    })

    const levelDistribution = Object.entries(levelCounts)
      .map(([level, count]) => ({ level, count }))
      .sort((a, b) => a.level.localeCompare(b.level))

    // Fee Collection by Type
    const feeTypeMap: Record<string, { collected: number; pending: number; total: number }> = {}

    studentFees.forEach(fee => {
      const feeType = fee.feeType.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
      if (!feeTypeMap[feeType]) {
        feeTypeMap[feeType] = { collected: 0, pending: 0, total: 0 }
      }
      feeTypeMap[feeType].total += fee.amount
      if (fee.status === 'paid') {
        feeTypeMap[feeType].collected += fee.amountPaid
      } else {
        feeTypeMap[feeType].pending += fee.balance
      }
    })

    const feeCollection = Object.entries(feeTypeMap)
      .map(([feeType, data]) => ({
        feeType,
        ...data
      }))
      .sort((a, b) => b.total - a.total)

    // Payment Trends (last 6 months)
    const paymentTrends: { month: string; amount: number; count: number }[] = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthName = date.toLocaleString('default', { month: 'short', year: '2-digit' })

      const monthPayments = paidPayments.filter(p => {
        const paymentDate = p.paymentDate ? new Date(p.paymentDate) : null
        return paymentDate && paymentDate.getMonth() === date.getMonth() && paymentDate.getFullYear() === date.getFullYear()
      })

      paymentTrends.push({
        month: monthName,
        amount: monthPayments.reduce((sum, p) => sum + p.amount, 0),
        count: monthPayments.length
      })
    }

    // State Distribution
    const stateCounts: Record<string, number> = {}
    students.forEach(s => {
      const state = s.stateOfOrigin || 'Unknown'
      stateCounts[state] = (stateCounts[state] || 0) + 1
    })

    const stateDistribution = Object.entries(stateCounts)
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => b.count - a.count)

    // Performance Overview by Program
    const programTypes = ['NCE', 'DIPLOMA', 'B_ED', 'B_SC'] as ProgramType[]
    const performanceOverview: { program: string; avgGPA: number; passRate: number }[] = []

    for (const programType of programTypes) {
      const programResults = results.filter(r => r.programType === programType)

      if (programResults.length > 0) {
        // Calculate average GPA (total grade points / total credit units)
        let totalGradePoints = 0
        let totalCreditUnits = 0
        let passedCourses = 0
        let totalCourses = programResults.length

        programResults.forEach(r => {
          totalGradePoints += r.gradePoint * r.creditUnit
          totalCreditUnits += r.creditUnit
          if (r.grade !== 'F') {
            passedCourses++
          }
        })

        const avgGPA = totalCreditUnits > 0 ? totalGradePoints / totalCreditUnits : 0
        const passRate = totalCourses > 0 ? (passedCourses / totalCourses) * 100 : 0

        performanceOverview.push({
          program: programType === 'B_ED' ? 'B.Ed' : programType === 'B_SC' ? 'B.Sc' : programType === 'DIPLOMA' ? 'Diploma' : 'NCE',
          avgGPA: Math.min(5, Math.max(0, avgGPA)),
          passRate: Math.min(100, Math.max(0, passRate))
        })
      } else {
        // Default values if no results
        performanceOverview.push({
          program: programType === 'B_ED' ? 'B.Ed' : programType === 'B_SC' ? 'B.Sc' : programType === 'DIPLOMA' ? 'Diploma' : 'NCE',
          avgGPA: 0,
          passRate: 0
        })
      }
    }

    // Calculate total credit units from course registrations
    const courseRegistrations = await db.courseRegistration.count({
      where: { status: 'registered' }
    })

    const response = {
      overview: {
        totalStudents,
        newStudentsThisMonth,
        totalRevenue,
        pendingPayments,
        approvedStudents,
        pendingApplications,
        activeCourses,
        totalCreditUnits: courseRegistrations
      },
      programDistribution,
      monthlyEnrollment,
      feeCollection,
      levelDistribution,
      performanceOverview,
      paymentTrends,
      stateDistribution
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch analytics',
        overview: {
          totalStudents: 0,
          newStudentsThisMonth: 0,
          totalRevenue: 0,
          pendingPayments: 0,
          approvedStudents: 0,
          pendingApplications: 0,
          activeCourses: 0,
          totalCreditUnits: 0
        },
        programDistribution: [
          { name: 'NCE', value: 0, color: '#16a34a' },
          { name: 'Diploma', value: 0, color: '#2563eb' },
          { name: 'B.Ed', value: 0, color: '#9333ea' },
          { name: 'B.Sc', value: 0, color: '#dc2626' }
        ],
        monthlyEnrollment: [],
        feeCollection: [],
        levelDistribution: [],
        performanceOverview: [],
        paymentTrends: [],
        stateDistribution: []
      },
      { status: 200 }
    )
  }
}
