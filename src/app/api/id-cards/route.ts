import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Fetch ID cards or generate ID for students
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const cardId = searchParams.get('cardId')
    const action = searchParams.get('action')

    // Get specific ID card
    if (cardId) {
      const idCard = await db.studentIDCard.findUnique({
        where: { id: cardId },
        include: {
          student: {
            include: {
              program: true
            }
          }
        }
      })

      if (!idCard) {
        return NextResponse.json({ error: 'ID card not found' }, { status: 404 })
      }

      return NextResponse.json({ idCard })
    }

    // Get ID card for student
    if (studentId) {
      const idCard = await db.studentIDCard.findUnique({
        where: { studentId },
        include: {
          student: {
            include: {
              program: true
            }
          }
        }
      })

      return NextResponse.json({ idCard })
    }

    // Get all ID cards with statistics
    const cards = await db.studentIDCard.findMany({
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            matricNumber: true,
            applicationNumber: true,
            programType: true,
            course: true,
            currentLevel: true,
            status: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Statistics
    const totalCards = await db.studentIDCard.count()
    const activeCards = await db.studentIDCard.count({ where: { status: 'active' } })
    const expiredCards = await db.studentIDCard.count({ where: { status: 'expired' } })
    const lostCards = await db.studentIDCard.count({ where: { status: 'lost' } })
    const printedCards = await db.studentIDCard.count({ where: { isPrinted: true } })
    const unprintedCards = await db.studentIDCard.count({ where: { isPrinted: false } })

    // Students without ID cards
    const studentsWithoutCards = await db.student.count({
      where: {
        status: 'approved',
        idCard: null
      }
    })

    return NextResponse.json({
      cards,
      statistics: {
        total: totalCards,
        active: activeCards,
        expired: expiredCards,
        lost: lostCards,
        printed: printedCards,
        unprinted: unprintedCards,
        studentsWithoutCards
      }
    })
  } catch (error) {
    console.error('ID cards API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST: Generate ID card for student
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, generateForAll } = body

    if (generateForAll) {
      // Generate ID cards for all approved students without cards
      const studentsWithoutCards = await db.student.findMany({
        where: {
          status: 'approved',
          idCard: null
        }
      })

      let generated = 0
      for (const student of studentsWithoutCards) {
        try {
          const cardNumber = generateCardNumber(student.programType, student.applicationNumber)
          await db.studentIDCard.create({
            data: {
              studentId: student.id,
              cardNumber,
              status: 'active',
              expiryDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000) // 2 years
            }
          })
          generated++
        } catch (e) {
          console.error(`Failed to create card for student ${student.id}:`, e)
        }
      }

      return NextResponse.json({
        success: true,
        message: `Generated ${generated} ID cards`,
        generated
      })
    }

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 })
    }

    // Check if student exists and is approved
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    if (student.status !== 'approved') {
      return NextResponse.json({ error: 'Only approved students can have ID cards' }, { status: 400 })
    }

    // Check if student already has an ID card
    const existingCard = await db.studentIDCard.findUnique({
      where: { studentId }
    })

    if (existingCard) {
      return NextResponse.json({ 
        error: 'Student already has an ID card',
        existingCard 
      }, { status: 400 })
    }

    // Generate unique card number
    const cardNumber = generateCardNumber(student.programType, student.applicationNumber)

    // Create ID card
    const idCard = await db.studentIDCard.create({
      data: {
        studentId,
        cardNumber,
        status: 'active',
        expiryDate: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000) // 2 years from now
      },
      include: {
        student: {
          include: {
            program: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: 'ID card generated successfully',
      idCard
    })
  } catch (error) {
    console.error('Generate ID card error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT: Update ID card status
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { cardId, status, isPrinted, printedBy } = body

    if (!cardId) {
      return NextResponse.json({ error: 'Card ID is required' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}
    
    if (status) updateData.status = status
    if (isPrinted !== undefined) {
      updateData.isPrinted = isPrinted
      if (isPrinted) {
        updateData.printedAt = new Date()
        if (printedBy) updateData.printedBy = printedBy
      }
    }

    const updatedCard = await db.studentIDCard.update({
      where: { id: cardId },
      data: updateData,
      include: {
        student: true
      }
    })

    return NextResponse.json({
      success: true,
      message: 'ID card updated successfully',
      idCard: updatedCard
    })
  } catch (error) {
    console.error('Update ID card error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Helper function to generate card number
function generateCardNumber(programType: string | null | undefined, applicationNumber: string): string {
  const prefix = programType === 'NCE' ? 'NCE' : 
                 programType === 'DIPLOMA' ? 'DIP' :
                 programType === 'B_ED' ? 'BED' :
                 programType === 'B_SC' ? 'BSC' : 'TC'
  
  const year = new Date().getFullYear().toString().slice(-2)
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  
  return `${prefix}/${year}/${random}`
}
