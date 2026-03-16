import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProgramType } from '@/lib/program-config'

// POST - Bulk assign fees to students
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      studentIds, 
      feeStructureId, 
      session, 
      semester, 
      level,
      applyToAll,
      programType,
      feeType
    } = body

    // Validate input
    if (!session) {
      return NextResponse.json(
        { error: 'Session is required' },
        { status: 400 }
      )
    }

    let targetStudentIds: string[] = []
    let feeStructuresToAssign: string[] = []

    // Determine target students
    if (applyToAll && programType) {
      // Get all approved students of this program type
      const students = await db.student.findMany({
        where: {
          programType: programType as ProgramType,
          status: 'approved'
        },
        select: { id: true }
      })
      targetStudentIds = students.map(s => s.id)
    } else if (applyToAll) {
      // Get all approved students
      const students = await db.student.findMany({
        where: { status: 'approved' },
        select: { id: true }
      })
      targetStudentIds = students.map(s => s.id)
    } else if (studentIds && Array.isArray(studentIds)) {
      targetStudentIds = studentIds
    } else {
      return NextResponse.json(
        { error: 'Either studentIds or applyToAll is required' },
        { status: 400 }
      )
    }

    // Determine fee structures to assign
    if (feeStructureId) {
      feeStructuresToAssign = [feeStructureId]
    } else if (feeType) {
      // Find all fee structures of this type
      const fees = await db.feeStructure.findMany({
        where: {
          feeType,
          OR: [
            { programType: programType || null },
            { programType: null }
          ],
          isActive: true
        },
        select: { id: true }
      })
      feeStructuresToAssign = fees.map(f => f.id)
    } else {
      // Get all applicable fee structures
      const fees = await db.feeStructure.findMany({
        where: {
          OR: [
            { programType: programType || null },
            { programType: null }
          ],
          isActive: true
        },
        select: { id: true }
      })
      feeStructuresToAssign = fees.map(f => f.id)
    }

    if (feeStructuresToAssign.length === 0) {
      return NextResponse.json(
        { error: 'No fee structures found to assign' },
        { status: 404 }
      )
    }

    // Get fee structure details
    const feeDetails = await db.feeStructure.findMany({
      where: { id: { in: feeStructuresToAssign } }
    })

    // Create assignments
    let assignedCount = 0
    let skippedCount = 0
    const errors: string[] = []

    for (const studentId of targetStudentIds) {
      const student = await db.student.findUnique({
        where: { id: studentId },
        select: { 
          id: true, 
          programType: true, 
          currentSemester: true, 
          currentLevel: true,
          applicationNumber: true 
        }
      })

      if (!student) {
        skippedCount++
        continue
      }

      for (const fee of feeDetails) {
        // Check if fee is applicable to this student
        if (fee.programType && fee.programType !== student.programType) {
          continue
        }

        // Check if already assigned
        const existing = await db.studentFee.findFirst({
          where: {
            studentId,
            feeType: fee.feeType,
            session
          }
        })

        if (existing) {
          skippedCount++
          continue
        }

        // Determine if this is a one-time or recurring fee
        const isOneTimeFee = fee.feeType === 'application' || fee.feeType === 'acceptance'

        // Create student fee
        try {
          await db.studentFee.create({
            data: {
              studentId,
              feeStructureId: fee.id,
              feeName: fee.feeName,
              feeType: fee.feeType,
              amount: fee.amount,
              originalAmount: fee.amount,
              session,
              semester: fee.isRecurring ? (semester || student.currentSemester || '1st Semester') : null,
              level: fee.isRecurring ? (level || student.currentLevel || 'NCE I') : null,
              status: 'pending',
              amountPaid: 0,
              balance: fee.amount
            }
          })
          assignedCount++
        } catch (err) {
          errors.push(`Failed to assign ${fee.feeName} to ${student.applicationNumber}`)
        }
      }
    }

    return NextResponse.json({
      message: 'Bulk fee assignment completed',
      summary: {
        studentsProcessed: targetStudentIds.length,
        feeStructuresUsed: feeStructuresToAssign.length,
        feesAssigned: assignedCount,
        feesSkipped: skippedCount,
        errors: errors.length > 0 ? errors : undefined
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error in bulk fee assignment:', error)
    return NextResponse.json(
      { error: 'Failed to perform bulk fee assignment' },
      { status: 500 }
    )
  }
}

// GET - Get students eligible for fee assignment
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const programType = searchParams.get('programType')
    const session = searchParams.get('session')
    const feeType = searchParams.get('feeType')

    // Get students with their fee status
    const students = await db.student.findMany({
      where: {
        status: 'approved',
        ...(programType && { programType: programType as ProgramType })
      },
      select: {
        id: true,
        fullName: true,
        applicationNumber: true,
        matricNumber: true,
        programType: true,
        course: true,
        currentLevel: true,
        currentSession: true,
        currentSemester: true,
        studentFees: {
          where: {
            session: session || undefined,
            feeType: feeType || undefined
          }
        }
      },
      orderBy: { fullName: 'asc' }
    })

    // Calculate fee status for each student
    const studentsWithStatus = students.map(student => ({
      ...student,
      hasPaidFee: student.studentFees.some(f => f.status === 'paid'),
      hasPendingFee: student.studentFees.some(f => f.status === 'pending'),
      feeCount: student.studentFees.length
    }))

    return NextResponse.json({
      students: studentsWithStatus,
      total: students.length
    })

  } catch (error) {
    console.error('Error fetching students for fee assignment:', error)
    return NextResponse.json(
      { error: 'Failed to fetch students' },
      { status: 500 }
    )
  }
}
