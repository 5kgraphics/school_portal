import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateInvoiceId } from '@/lib/auth'
import { 
  ValidationError, 
  NotFoundError,
  ErrorFactory,
  logInfo,
  logError 
} from '@/lib/errors'

// ==========================================
// SECURITY: Prisma ORM uses prepared statements
// automatically to prevent SQL injection
// ==========================================

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const status = searchParams.get('status')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')

    // Build where clause (Prisma uses prepared statements)
    const where: Record<string, unknown> = {}
    if (studentId) where.studentId = studentId
    if (status) where.status = status
    if (session) where.session = session
    if (semester) where.semester = semester

    const payments = await db.payment.findMany({
      where,
      include: {
        student: {
          select: {
            fullName: true,
            applicationNumber: true,
            matricNumber: true,
            email: true,
            course: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ payments })
  } catch (error) {
    logError('Get payments error', { error })
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}

export async function POST(request: Request) {
  let studentId: string | undefined = undefined
  try {
    const body = await request.json()
    studentId = body.studentId
    const { purpose, amount, session, semester } = body

    if (!studentId || !purpose || !amount) {
      return NextResponse.json(
        { error: 'Student ID, purpose, and amount are required' },
        { status: 400 }
      )
    }

    // Validate student exists
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    const invoiceId = await generateInvoiceId()

    const payment = await db.payment.create({
      data: {
        studentId,
        invoiceId,
        amount: parseFloat(amount),
        purpose,
        session: session || student.currentSession,
        semester: semester || student.currentSemester,
        status: 'pending'
      }
    })

    logInfo('Payment created', { paymentId: payment.id, studentId, invoiceId, amount })

    return NextResponse.json({
      message: 'Invoice created successfully',
      payment
    })
  } catch (error: unknown) {
    logError('Create payment error', { error, studentId })
    
    if (error instanceof ValidationError || error instanceof NotFoundError) {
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
