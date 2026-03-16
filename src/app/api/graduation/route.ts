import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { GradingStrategyFactory, getClassificationForProgram } from '@/lib/program-config'

const db = new PrismaClient()

// GET: Fetch graduation eligibility or applications
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const action = searchParams.get('action')

    // If studentId provided, check eligibility for that student
    if (studentId && action === 'eligibility') {
      return await checkEligibility(studentId)
    }

    // If admin fetching all applications
    if (action === 'all') {
      return await getAllApplications(searchParams)
    }

    // Get graduation application for student
    if (studentId) {
      return await getStudentApplication(studentId)
    }

    return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })

  } catch (error) {
    console.error('Graduation API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST: Apply for graduation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId } = body

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID required' }, { status: 400 })
    }

    // Get student with results
    const student = await db.student.findUnique({
      where: { id: studentId },
      include: {
        results: true,
        graduationApplication: true,
        studentFees: true,
        program: true
      }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Check if already applied
    if (student.graduationApplication) {
      return NextResponse.json({ 
        error: 'Graduation application already exists',
        application: student.graduationApplication 
      }, { status: 400 })
    }

    // Check eligibility
    const eligibilityResult = await calculateEligibility(student)

    // Create graduation application
    const application = await db.graduationApplication.create({
      data: {
        studentId: student.id,
        session: student.currentSession || '2024/2025',
        isEligible: eligibilityResult.isEligible,
        eligibilityNotes: eligibilityResult.notes,
        finalCGPA: eligibilityResult.cgpa,
        classification: eligibilityResult.classification,
        totalCreditUnits: eligibilityResult.totalCreditUnits,
        totalCourses: eligibilityResult.totalCourses,
        passedCourses: eligibilityResult.passedCourses,
        failedCourses: eligibilityResult.failedCourses,
        status: eligibilityResult.isEligible ? 'pending' : 'rejected'
      }
    })

    return NextResponse.json({
      success: true,
      application,
      eligibility: eligibilityResult
    })

  } catch (error) {
    console.error('Graduation application error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT: Update graduation application (admin)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { applicationId, action, data } = body

    if (!applicationId || !action) {
      return NextResponse.json({ error: 'Application ID and action required' }, { status: 400 })
    }

    const application = await db.graduationApplication.findUnique({
      where: { id: applicationId }
    })

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    let updateData: Record<string, unknown> = {}

    switch (action) {
      case 'approve':
        updateData = {
          status: 'approved',
          verifiedAt: new Date(),
          ...data
        }
        break

      case 'reject':
        updateData = {
          status: 'rejected',
          remarks: data?.remarks || 'Rejected by admin'
        }
        break

      case 'graduate':
        updateData = {
          status: 'graduated',
          ceremonyAttended: true,
          ...data
        }
        break

      case 'issue-certificate':
        updateData = {
          certificateIssued: true,
          certificateNumber: data?.certificateNumber || generateCertificateNumber(),
          certificateIssuedAt: new Date()
        }
        break

      case 'update-clearance':
        updateData = {
          libraryCleared: data?.libraryCleared ?? application.libraryCleared,
          financeCleared: data?.financeCleared ?? application.financeCleared,
          hostelCleared: data?.hostelCleared ?? application.hostelCleared,
          departmentCleared: data?.departmentCleared ?? application.departmentCleared
        }
        break

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    const updated = await db.graduationApplication.update({
      where: { id: applicationId },
      data: updateData
    })

    return NextResponse.json({ success: true, application: updated })

  } catch (error) {
    console.error('Update graduation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Helper functions
async function checkEligibility(studentId: string) {
  const student = await db.student.findUnique({
    where: { id: studentId },
    include: {
      results: true,
      studentFees: true,
      program: true
    }
  })

  if (!student) {
    return NextResponse.json({ error: 'Student not found' }, { status: 404 })
  }

  const eligibility = await calculateEligibility(student)
  return NextResponse.json(eligibility)
}

async function calculateEligibility(student: {
  id: string
  programType: string
  currentLevel: string | null
  results: Array<{
    grade: string
    gradePoint: number
    creditUnit: number
    programType: string
  }>
  studentFees: Array<{
    status: string
    balance: number
  }>
  program: {
    duration: number
    gradingStandard: string
  } | null
}) {
  const programType = student.programType || 'NCE'
  const results = student.results || []

  // Get program config
  const programConfig = await db.program.findFirst({
    where: { type: programType as 'NCE' | 'DIPLOMA' | 'B_ED' | 'B_SC' }
  })

  const totalDuration = programConfig?.duration || 3

  // Calculate academic metrics
  let totalGradePoints = 0
  let totalCreditUnits = 0
  let passedCourses = 0
  let failedCourses = 0

  results.forEach(result => {
    totalGradePoints += result.gradePoint * result.creditUnit
    totalCreditUnits += result.creditUnit
    if (result.grade === 'F') {
      failedCourses++
    } else {
      passedCourses++
    }
  })

  const cgpa = totalCreditUnits > 0 ? totalGradePoints / totalCreditUnits : 0
  const classification = getClassificationForProgram(programType as 'NCE' | 'DIPLOMA' | 'B_ED' | 'B_SC', cgpa)

  // Check financial clearance
  const pendingFees = student.studentFees?.filter(f => f.status !== 'paid') || []
  const hasPendingFees = pendingFees.length > 0
  const totalDebt = pendingFees.reduce((sum, f) => sum + f.balance, 0)

  // Determine eligibility
  const notes: string[] = []

  // Check level - must be in final year
  const finalLevels: Record<string, string> = {
    NCE: 'NCE III',
    DIPLOMA: 'ND II',
    B_ED: '400L',
    B_SC: '400L'
  }
  const expectedFinalLevel = finalLevels[programType] || 'NCE III'
  const isInFinalYear = student.currentLevel === expectedFinalLevel

  if (!isInFinalYear) {
    notes.push(`Not in final year. Current: ${student.currentLevel}, Expected: ${expectedFinalLevel}`)
  }

  // Check for failed courses
  if (failedCourses > 0) {
    notes.push(`Has ${failedCourses} failed course(s) that need to be passed`)
  }

  // Check financial status
  if (hasPendingFees) {
    notes.push(`Outstanding fees: ₦${totalDebt.toLocaleString()}`)
  }

  // Minimum CGPA requirement
  const minCGPA = programType === 'NCE' || programType === 'DIPLOMA' ? 1.0 : 1.0
  if (cgpa < minCGPA) {
    notes.push(`CGPA below minimum requirement (${cgpa.toFixed(2)} < ${minCGPA})`)
  }

  const isEligible = isInFinalYear && failedCourses === 0 && !hasPendingFees && cgpa >= minCGPA

  return {
    isEligible,
    notes: notes.length > 0 ? notes.join('. ') : 'All requirements met',
    cgpa: Math.round(cgpa * 100) / 100,
    classification,
    totalCreditUnits,
    totalCourses: results.length,
    passedCourses,
    failedCourses,
    hasPendingFees,
    totalDebt,
    isInFinalYear,
    expectedFinalLevel,
    currentLevel: student.currentLevel,
    programDuration: totalDuration
  }
}

async function getAllApplications(searchParams: URLSearchParams) {
  const status = searchParams.get('status')
  const session = searchParams.get('session')

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (session) where.session = session

  const applications = await db.graduationApplication.findMany({
    where,
    include: {
      student: {
        include: {
          program: true
        }
      }
    },
    orderBy: { applicationDate: 'desc' }
  })

  // Get statistics
  const stats = await db.graduationApplication.groupBy({
    by: ['status'],
    _count: true
  })

  const statistics = {
    total: applications.length,
    pending: stats.find(s => s.status === 'pending')?._count || 0,
    approved: stats.find(s => s.status === 'approved')?._count || 0,
    rejected: stats.find(s => s.status === 'rejected')?._count || 0,
    graduated: stats.find(s => s.status === 'graduated')?._count || 0
  }

  return NextResponse.json({ applications, statistics })
}

async function getStudentApplication(studentId: string) {
  const application = await db.graduationApplication.findUnique({
    where: { studentId },
    include: {
      student: {
        include: {
          program: true,
          results: true
        }
      }
    }
  })

  if (!application) {
    // Return eligibility info without application
    return await checkEligibility(studentId)
  }

  return NextResponse.json({ application })
}

function generateCertificateNumber(): string {
  const year = new Date().getFullYear()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `TC/${year}/${random}`
}
