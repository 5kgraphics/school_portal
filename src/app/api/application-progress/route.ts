import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { 
  ValidationError, 
  NotFoundError,
  BusinessLogicError,
  ErrorFactory,
  logInfo,
  logError 
} from '@/lib/errors'

// GET - Fetch application progress for a student
export async function GET(request: Request) {
  let studentId: string | null = null
  try {
    const { searchParams } = new URL(request.url)
    studentId = searchParams.get('studentId')

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 })
    }

    // Check if application fee is paid
    const applicationFeePaid = await db.payment.findFirst({
      where: {
        studentId,
        purpose: 'application_fee',
        status: 'paid'
      }
    })

    if (!applicationFeePaid) {
      return NextResponse.json({
        error: 'Application fee not paid',
        canAccessForm: false
      }, { status: 403 })
    }

    // Get or create application progress
    let progress = await db.applicationProgress.findUnique({
      where: { studentId }
    })

    if (!progress) {
      // Create new progress record
      progress = await db.applicationProgress.create({
        data: { studentId }
      })
    }

    return NextResponse.json({
      progress,
      canAccessForm: true,
      applicationFeePayment: applicationFeePaid
    })
  } catch (error: unknown) {
    logError('Fetch application progress error', { error, studentId })
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}

// POST - Create or update application progress
export async function POST(request: Request) {
  let studentId: string | undefined = undefined
  try {
    const body = await request.json()
    studentId = body.studentId
    const { ...data } = body

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 })
    }

    // Check if application fee is paid
    const applicationFeePaid = await db.payment.findFirst({
      where: {
        studentId,
        purpose: 'application_fee',
        status: 'paid'
      }
    })

    if (!applicationFeePaid) {
      return NextResponse.json({
        error: 'Application fee must be paid before completing registration form'
      }, { status: 403 })
    }

    // Calculate progress percentage
    const requiredFields = [
      'dateOfBirth', 'gender', 'nationality', 'religion', 'maritalStatus',
      'contactAddress', 'permanentHomeAddress',
      'nextOfKinName', 'nextOfKinPhone', 'nextOfKinRelationship',
      'highestQualification', 'schoolAttended', 'yearOfGraduation',
      'guardianName', 'guardianPhone', 'guardianOccupation',
      'bloodGroup', 'genotype', 'anyDisability'
    ]

    const filledFields = requiredFields.filter(field => {
      const value = data[field]
      return value !== null && value !== undefined && value !== ''
    })

    const progressPercentage = Math.round((filledFields.length / requiredFields.length) * 100)
    const formCompleted = progressPercentage === 100

    // Check if this is a final submission
    const isSubmitting = body.submit === true

    // Upsert the progress record
    const progress = await db.applicationProgress.upsert({
      where: { studentId },
      create: {
        studentId,
        ...data,
        progressPercentage,
        formCompleted,
        status: isSubmitting ? 'completed' : 'incomplete',
        submittedAt: isSubmitting ? new Date() : null
      },
      update: {
        ...data,
        progressPercentage,
        formCompleted,
        status: isSubmitting ? 'completed' : 'incomplete',
        submittedAt: isSubmitting ? new Date() : null,
        updatedAt: new Date()
      }
    })

    logInfo('Application progress saved', { studentId, progressPercentage, isSubmitting })

    return NextResponse.json({
      message: isSubmitting ? 'Application form submitted successfully' : 'Progress saved',
      progress
    })
  } catch (error: unknown) {
    logError('Save application progress error', { error, studentId })
    
    if (error instanceof ValidationError || error instanceof BusinessLogicError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      )
    }
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}

// PUT - Verify application progress (Admin only)
export async function PUT(request: Request) {
  let studentId: string | undefined = undefined
  try {
    const body = await request.json()
    studentId = body.studentId
    const { adminId, verified } = body

    if (!studentId || !adminId) {
      return NextResponse.json({ error: 'Student ID and Admin ID are required' }, { status: 400 })
    }

    const progress = await db.applicationProgress.update({
      where: { studentId },
      data: {
        status: verified ? 'verified' : 'completed',
        verifiedAt: verified ? new Date() : null,
        verifiedBy: verified ? adminId : null
      }
    })

    logInfo('Application progress verified', { studentId, verified, adminId })

    return NextResponse.json({
      message: verified ? 'Application verified successfully' : 'Verification removed',
      progress
    })
  } catch (error: unknown) {
    logError('Verify application progress error', { error, studentId })
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}
