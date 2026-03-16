import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProgramType } from '@/lib/program-config'

// GET - Fetch fee structures
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const programType = searchParams.get('programType')
    const feeType = searchParams.get('feeType')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')
    const activeOnly = searchParams.get('activeOnly') === 'true'

    const where: any = {}

    if (programType) {
      where.programType = programType
    }
    if (feeType) {
      where.feeType = feeType
    }
    if (session) {
      where.session = session
    }
    if (semester) {
      where.semester = semester
    }
    if (activeOnly) {
      where.isActive = true
    }

    const feeStructures = await db.feeStructure.findMany({
      where,
      include: {
        _count: {
          select: { studentFees: true }
        }
      },
      orderBy: [
        { programType: 'asc' },
        { feeType: 'asc' }
      ]
    })

    // Calculate total potential revenue
    const totalPotential = feeStructures.reduce((sum, fee) => sum + fee.amount, 0)

    return NextResponse.json({
      feeStructures,
      total: feeStructures.length,
      totalPotential
    })

  } catch (error) {
    console.error('Error fetching fee structures:', error)
    return NextResponse.json(
      { error: 'Failed to fetch fee structures' },
      { status: 500 }
    )
  }
}

// POST - Create a new fee structure
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      programType,
      feeName,
      feeType,
      amount,
      session,
      semester,
      level,
      isMandatory = true,
      isRecurring = false,
      dueDate,
      lateFee = 0,
      description
    } = body

    // Validate required fields
    if (!feeName || !feeType || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields: feeName, feeType, amount' },
        { status: 400 }
      )
    }

    // Check for duplicate
    const existing = await db.feeStructure.findFirst({
      where: {
        programType: programType || null,
        feeType,
        session: session || null,
        semester: semester || null,
        level: level || null
      }
    })

    if (existing) {
      return NextResponse.json(
        { error: 'A fee structure with these parameters already exists' },
        { status: 409 }
      )
    }

    const feeStructure = await db.feeStructure.create({
      data: {
        programType: programType || null,
        feeName,
        feeType,
        amount: parseFloat(amount),
        session: session || null,
        semester: semester || null,
        level: level || null,
        isMandatory,
        isRecurring,
        dueDate: dueDate ? new Date(dueDate) : null,
        lateFee: parseFloat(lateFee) || 0,
        description,
        isActive: true
      }
    })

    return NextResponse.json({
      message: 'Fee structure created successfully',
      feeStructure
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating fee structure:', error)
    return NextResponse.json(
      { error: 'Failed to create fee structure' },
      { status: 500 }
    )
  }
}

// PUT - Update a fee structure
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Fee structure ID is required' },
        { status: 400 }
      )
    }

    // Check if fee structure exists
    const existing = await db.feeStructure.findUnique({
      where: { id }
    })

    if (!existing) {
      return NextResponse.json(
        { error: 'Fee structure not found' },
        { status: 404 }
      )
    }

    // Prepare update data
    const data: any = {}
    if (updateData.feeName) data.feeName = updateData.feeName
    if (updateData.feeType) data.feeType = updateData.feeType
    if (updateData.amount !== undefined) data.amount = parseFloat(updateData.amount)
    if (updateData.session !== undefined) data.session = updateData.session || null
    if (updateData.semester !== undefined) data.semester = updateData.semester || null
    if (updateData.level !== undefined) data.level = updateData.level || null
    if (updateData.programType !== undefined) data.programType = updateData.programType || null
    if (updateData.isMandatory !== undefined) data.isMandatory = updateData.isMandatory
    if (updateData.isRecurring !== undefined) data.isRecurring = updateData.isRecurring
    if (updateData.dueDate !== undefined) data.dueDate = updateData.dueDate ? new Date(updateData.dueDate) : null
    if (updateData.lateFee !== undefined) data.lateFee = parseFloat(updateData.lateFee) || 0
    if (updateData.description !== undefined) data.description = updateData.description
    if (updateData.isActive !== undefined) data.isActive = updateData.isActive

    const feeStructure = await db.feeStructure.update({
      where: { id },
      data
    })

    return NextResponse.json({
      message: 'Fee structure updated successfully',
      feeStructure
    })

  } catch (error) {
    console.error('Error updating fee structure:', error)
    return NextResponse.json(
      { error: 'Failed to update fee structure' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a fee structure
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Fee structure ID is required' },
        { status: 400 }
      )
    }

    // Check if fee structure has associated student fees
    const studentFeesCount = await db.studentFee.count({
      where: { feeStructureId: id }
    })

    if (studentFeesCount > 0) {
      // Soft delete - just mark as inactive
      await db.feeStructure.update({
        where: { id },
        data: { isActive: false }
      })

      return NextResponse.json({
        message: 'Fee structure deactivated (has associated student fees)',
        deactivated: true
      })
    }

    // Hard delete if no associations
    await db.feeStructure.delete({
      where: { id }
    })

    return NextResponse.json({
      message: 'Fee structure deleted successfully',
      deleted: true
    })

  } catch (error) {
    console.error('Error deleting fee structure:', error)
    return NextResponse.json(
      { error: 'Failed to delete fee structure' },
      { status: 500 }
    )
  }
}
