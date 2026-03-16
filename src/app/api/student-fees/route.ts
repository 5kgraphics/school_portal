import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProgramType } from '@/lib/program-config'
import { 
  ValidationError, 
  NotFoundError,
  DatabaseError,
  ErrorFactory,
  logInfo,
  logError 
} from '@/lib/errors'

// GET - Fetch student fees
export async function GET(request: NextRequest) {
  let studentId: string | null = null
  try {
    const { searchParams } = new URL(request.url)
    studentId = searchParams.get('studentId')
    const status = searchParams.get('status')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')
    const feeType = searchParams.get('feeType')

    const where: any = {}

    if (studentId) {
      where.studentId = studentId
    }
    if (status) {
      where.status = status
    }
    if (session) {
      where.session = session
    }
    if (semester) {
      where.semester = semester
    }
    if (feeType) {
      where.feeType = feeType
    }

    const studentFees = await db.studentFee.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            applicationNumber: true,
            matricNumber: true,
            programType: true,
            currentLevel: true
          }
        },
        feeStructure: {
          select: {
            id: true,
            feeName: true,
            feeType: true,
            programType: true
          }
        }
      },
      orderBy: [
        { status: 'asc' },
        { createdAt: 'desc' }
      ]
    })

    // Calculate totals
    const totalAmount = studentFees.reduce((sum, fee) => sum + fee.amount, 0)
    const totalPaid = studentFees.reduce((sum, fee) => sum + fee.amountPaid, 0)
    const totalBalance = studentFees.reduce((sum, fee) => sum + fee.balance, 0)

    return NextResponse.json({
      studentFees,
      total: studentFees.length,
      summary: {
        totalAmount,
        totalPaid,
        totalBalance
      }
    })

  } catch (error: unknown) {
    logError('Error fetching student fees', { error, studentId })
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}

// POST - Create student fee assessment (assign fees to student)
export async function POST(request: NextRequest) {
  let studentId: string | undefined = undefined
  try {
    const body = await request.json()
    studentId = body.studentId
    const {
      feeStructureId,
      session,
      semester,
      level,
      discountType,
      discountAmount,
      discountReason,
      paymentDueDate
    } = body

    if (!studentId || !session) {
      return NextResponse.json(
        { error: 'Student ID and session are required' },
        { status: 400 }
      )
    }

    // Get student info
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    // Get fee structure if provided
    let feeStructure: { id: string; feeName: string; feeType: string; amount: number } | null = null
    let feeName = ''
    let feeType = ''
    let amount = 0

    if (feeStructureId) {
      const foundFeeStructure = await db.feeStructure.findUnique({
        where: { id: feeStructureId }
      })

      if (!foundFeeStructure) {
        return NextResponse.json(
          { error: 'Fee structure not found' },
          { status: 404 }
        )
      }

      feeStructure = foundFeeStructure
      feeName = feeStructure.feeName
      feeType = feeStructure.feeType
      amount = feeStructure.amount
    } else {
      // Auto-assign fees based on student's program type
      return await autoAssignFees(student, session, semester || student.currentSemester || '1st Semester', level || student.currentLevel || 'NCE I')
    }

    // Apply discount if provided
    const discount = discountAmount ? parseFloat(discountAmount) : 0
    const finalAmount = amount - discount

    // Check for existing fee assignment
    const existing = await db.studentFee.findFirst({
      where: {
        studentId,
        feeType,
        session,
        semester: semester || null,
        level: level || null
      }
    })

    if (existing) {
      return NextResponse.json(
        { error: 'This fee has already been assigned to the student' },
        { status: 409 }
      )
    }

    const studentFee = await db.studentFee.create({
      data: {
        studentId,
        feeStructureId,
        feeName,
        feeType,
        amount: finalAmount,
        originalAmount: amount,
        session,
        semester: semester || null,
        level: level || null,
        status: 'pending',
        amountPaid: 0,
        balance: finalAmount,
        discountType: discountType || null,
        discountAmount: discount,
        discountReason: discountReason || null,
        paymentDueDate: paymentDueDate ? new Date(paymentDueDate) : null
      },
      include: {
        student: {
          select: {
            fullName: true,
            applicationNumber: true
          }
        }
      }
    })

    logInfo('Student fee created', { studentFeeId: studentFee.id, studentId })

    return NextResponse.json({
      message: 'Fee assigned to student successfully',
      studentFee
    }, { status: 201 })

  } catch (error: unknown) {
    logError('Error creating student fee', { error, studentId })
    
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

// Auto-assign fees based on program type
async function autoAssignFees(student: { id: string; programType: string; currentSemester?: string | null; currentLevel?: string | null }, session: string, semester: string, level: string) {
  const programType = student.programType as ProgramType

  // Find applicable fee structures
  const feeStructures = await db.feeStructure.findMany({
    where: {
      AND: [
        {
          OR: [
            { programType: programType },
            { programType: null } // General fees
          ]
        },
        {
          OR: [
            { session: session },
            { session: null } // All sessions
          ]
        },
        {
          OR: [
            { semester: semester },
            { semester: null } // Both semesters
          ]
        }
      ],
      isActive: true
    }
  })

  if (feeStructures.length === 0) {
    return NextResponse.json(
      { error: 'No applicable fee structures found for this student' },
      { status: 404 }
    )
  }

  // Create student fees for each applicable fee structure
  const createdFees: Array<{
    id: string;
    studentId: string;
    feeName: string;
    feeType: string;
    amount: number;
    session: string;
    status: string;
  }> = []

  for (const fee of feeStructures) {
    // Check if already assigned
    const existing = await db.studentFee.findFirst({
      where: {
        studentId: student.id,
        feeType: fee.feeType,
        session,
        semester
      }
    })

    if (!existing) {
      const studentFee = await db.studentFee.create({
        data: {
          studentId: student.id,
          feeStructureId: fee.id,
          feeName: fee.feeName,
          feeType: fee.feeType,
          amount: fee.amount,
          originalAmount: fee.amount,
          session,
          semester,
          level,
          status: 'pending',
          amountPaid: 0,
          balance: fee.amount,
          paymentDueDate: fee.dueDate
        }
      })
      createdFees.push(studentFee)
    }
  }

  return NextResponse.json({
    message: `Assigned ${createdFees.length} fees to student`,
    studentFees: createdFees
  }, { status: 201 })
}

// PUT - Update student fee (record payment, apply waiver, etc.)
export async function PUT(request: NextRequest) {
  let id: string | undefined = undefined
  try {
    const body = await request.json()
    id = body.id
    const { action, amount, discountType, discountAmount, discountReason, status } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Student fee ID is required' },
        { status: 400 }
      )
    }

    const existingFee = await db.studentFee.findUnique({
      where: { id }
    })

    if (!existingFee) {
      return NextResponse.json(
        { error: 'Student fee not found' },
        { status: 404 }
      )
    }

    let data: any = {}

    switch (action) {
      case 'record_payment':
        const paymentAmount = parseFloat(amount)
        const newAmountPaid = existingFee.amountPaid + paymentAmount
        const newBalance = existingFee.amount - newAmountPaid

        data = {
          amountPaid: newAmountPaid,
          balance: Math.max(0, newBalance),
          status: newBalance <= 0 ? 'paid' : 'partial',
          paidAt: newBalance <= 0 ? new Date() : existingFee.paidAt
        }
        break

      case 'apply_discount':
        const discount = parseFloat(discountAmount) || 0
        data = {
          discountType: discountType || existingFee.discountType,
          discountAmount: discount,
          discountReason: discountReason || existingFee.discountReason,
          amount: existingFee.originalAmount - discount,
          balance: existingFee.originalAmount - discount - existingFee.amountPaid
        }
        break

      case 'waive':
        data = {
          status: 'waived',
          balance: 0,
          discountAmount: existingFee.amount,
          discountReason: discountReason || 'Full waiver',
          discountType: 'waiver'
        }
        break

      case 'update_status':
        data = { status }
        break

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }

    const studentFee = await db.studentFee.update({
      where: { id },
      data,
      include: {
        student: {
          select: {
            fullName: true,
            applicationNumber: true
          }
        }
      }
    })

    logInfo('Student fee updated', { studentFeeId: studentFee.id, action })

    return NextResponse.json({
      message: 'Student fee updated successfully',
      studentFee
    })

  } catch (error: unknown) {
    logError('Error updating student fee', { error, id })
    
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

// DELETE - Delete student fee
export async function DELETE(request: NextRequest) {
  let id: string | null = null
  try {
    const { searchParams } = new URL(request.url)
    id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Student fee ID is required' },
        { status: 400 }
      )
    }

    // Only allow deletion if no payment has been made
    const studentFee = await db.studentFee.findUnique({
      where: { id }
    })

    if (!studentFee) {
      return NextResponse.json(
        { error: 'Student fee not found' },
        { status: 404 }
      )
    }

    if (studentFee.amountPaid > 0) {
      return NextResponse.json(
        { error: 'Cannot delete fee with existing payments' },
        { status: 400 }
      )
    }

    await db.studentFee.delete({
      where: { id }
    })

    logInfo('Student fee deleted', { studentFeeId: id })

    return NextResponse.json({
      message: 'Student fee deleted successfully'
    })

  } catch (error: unknown) {
    logError('Error deleting student fee', { error, id })
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}
