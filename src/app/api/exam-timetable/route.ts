import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

// GET: Fetch exam timetables
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')
    const courseId = searchParams.get('courseId')

    // If studentId provided, get exams for student's registered courses
    if (studentId) {
      const student = await db.student.findUnique({
        where: { id: studentId },
        include: {
          courseRegistrations: {
            where: { status: 'registered' },
            include: { course: true }
          }
        }
      })

      if (!student) {
        return NextResponse.json({ error: 'Student not found' }, { status: 404 })
      }

      const courseIds = student.courseRegistrations.map(cr => cr.courseId)

      const whereClause: Record<string, unknown> = {
        courseId: { in: courseIds },
        status: { not: 'cancelled' }
      }

      if (session) whereClause.session = session
      if (semester) whereClause.semester = semester

      const timetables = await db.examTimetable.findMany({
        where: whereClause,
        include: {
          course: true
        },
        orderBy: { examDate: 'asc' }
      })

      // Group by date
      const groupedByDate = timetables.reduce((acc, exam) => {
        const date = new Date(exam.examDate).toDateString()
        if (!acc[date]) {
          acc[date] = []
        }
        acc[date].push(exam)
        return acc
      }, {} as Record<string, typeof timetables>)

      return NextResponse.json({
        timetables,
        groupedByDate,
        totalExams: timetables.length,
        upcomingCount: timetables.filter(e => new Date(e.examDate) >= new Date()).length
      })
    }

    // Admin view - get all timetables
    const whereClause: Record<string, unknown> = {}
    if (session) whereClause.session = session
    if (semester) whereClause.semester = semester
    if (courseId) whereClause.courseId = courseId

    const timetables = await db.examTimetable.findMany({
      where: whereClause,
      include: {
        course: {
          include: {
            program: true
          }
        }
      },
      orderBy: [
        { examDate: 'asc' },
        { startTime: 'asc' }
      ]
    })

    // Statistics
    const stats = {
      total: timetables.length,
      scheduled: timetables.filter(t => t.status === 'scheduled').length,
      ongoing: timetables.filter(t => t.status === 'ongoing').length,
      completed: timetables.filter(t => t.status === 'completed').length,
      postponed: timetables.filter(t => t.status === 'postponed').length
    }

    return NextResponse.json({ timetables, stats })

  } catch (error) {
    console.error('Exam timetable error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST: Create new exam timetable entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      courseId,
      examType,
      session,
      semester,
      examDate,
      startTime,
      endTime,
      venue,
      instructions,
      createdBy,
      creatorName
    } = body

    // Validate required fields
    if (!courseId || !session || !semester || !examDate || !startTime || !endTime) {
      return NextResponse.json({
        error: 'Missing required fields'
      }, { status: 400 })
    }

    // Check for conflicts
    const existingExam = await db.examTimetable.findFirst({
      where: {
        courseId,
        session,
        semester,
        examType: examType || 'regular',
        status: { not: 'cancelled' }
      }
    })

    if (existingExam) {
      return NextResponse.json({
        error: 'An exam already exists for this course in this session/semester'
      }, { status: 400 })
    }

    // Check venue conflict on same date and time
    if (venue) {
      const venueConflict = await db.examTimetable.findFirst({
        where: {
          venue,
          examDate: new Date(examDate),
          status: { not: 'cancelled' },
          OR: [
            {
              AND: [
                { startTime: { lte: startTime } },
                { endTime: { gt: startTime } }
              ]
            },
            {
              AND: [
                { startTime: { lt: endTime } },
                { endTime: { gte: endTime } }
              ]
            }
          ]
        }
      })

      if (venueConflict) {
        return NextResponse.json({
          error: 'Venue conflict detected at this time slot'
        }, { status: 400 })
      }
    }

    const timetable = await db.examTimetable.create({
      data: {
        courseId,
        examType: examType || 'regular',
        session,
        semester,
        examDate: new Date(examDate),
        startTime,
        endTime,
        venue,
        instructions,
        createdBy: createdBy || 'admin',
        creatorName: creatorName || 'Admin'
      },
      include: {
        course: true
      }
    })

    return NextResponse.json({
      success: true,
      timetable
    })

  } catch (error) {
    console.error('Create exam timetable error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT: Update exam timetable
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { timetableId, action, data } = body

    if (!timetableId) {
      return NextResponse.json({ error: 'Timetable ID required' }, { status: 400 })
    }

    const existing = await db.examTimetable.findUnique({
      where: { id: timetableId }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Timetable not found' }, { status: 404 })
    }

    let updateData: Record<string, unknown> = {}

    switch (action) {
      case 'update':
        updateData = {
          examDate: data?.examDate ? new Date(data.examDate) : existing.examDate,
          startTime: data?.startTime || existing.startTime,
          endTime: data?.endTime || existing.endTime,
          venue: data?.venue ?? existing.venue,
          instructions: data?.instructions ?? existing.instructions
        }
        break

      case 'postpone':
        updateData = {
          status: 'postponed',
          examDate: data?.newDate ? new Date(data.newDate) : existing.examDate,
          instructions: data?.reason 
            ? `${existing.instructions || ''}\nPostponed: ${data.reason}`.trim()
            : existing.instructions
        }
        break

      case 'cancel':
        updateData = { status: 'cancelled' }
        break

      case 'complete':
        updateData = { status: 'completed' }
        break

      case 'start':
        updateData = { status: 'ongoing' }
        break

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    const updated = await db.examTimetable.update({
      where: { id: timetableId },
      data: updateData,
      include: { course: true }
    })

    return NextResponse.json({ success: true, timetable: updated })

  } catch (error) {
    console.error('Update exam timetable error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE: Delete exam timetable
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const timetableId = searchParams.get('id')

    if (!timetableId) {
      return NextResponse.json({ error: 'Timetable ID required' }, { status: 400 })
    }

    await db.examTimetable.delete({
      where: { id: timetableId }
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Delete exam timetable error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
