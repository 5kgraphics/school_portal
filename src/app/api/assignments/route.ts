import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

// GET: Fetch assignments
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const courseId = searchParams.get('courseId')
    const status = searchParams.get('status')
    const assignmentId = searchParams.get('assignmentId')

    // If assignmentId provided, get specific assignment with submissions
    if (assignmentId) {
      const assignment = await db.assignment.findUnique({
        where: { id: assignmentId },
        include: {
          course: true,
          submissions: {
            include: {
              student: {
                select: {
                  id: true,
                  fullName: true,
                  matricNumber: true,
                  applicationNumber: true,
                  email: true
                }
              }
            }
          }
        }
      })

      if (!assignment) {
        return NextResponse.json({ error: 'Assignment not found' }, { status: 404 })
      }

      // Statistics
      const stats = {
        totalSubmissions: assignment.submissions.length,
        graded: assignment.submissions.filter(s => s.status === 'graded').length,
        pending: assignment.submissions.filter(s => s.status === 'submitted' || s.status === 'late').length,
        averageScore: assignment.submissions.filter(s => s.score !== null).length > 0
          ? assignment.submissions.filter(s => s.score !== null).reduce((sum, s) => sum + (s.score || 0), 0) / assignment.submissions.filter(s => s.score !== null).length
          : 0
      }

      return NextResponse.json({ assignment, stats })
    }

    // If studentId provided, get assignments for student's registered courses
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
        status: { not: 'closed' }
      }

      if (status) whereClause.status = status

      const assignments = await db.assignment.findMany({
        where: whereClause,
        include: {
          course: true,
          submissions: {
            where: { studentId },
            select: {
              id: true,
              status: true,
              score: true,
              submittedAt: true,
              isLate: true
            }
          }
        },
        orderBy: { dueDate: 'asc' }
      })

      // Get submissions for this student
      const submissions = await db.submission.findMany({
        where: { studentId },
        include: {
          assignment: {
            include: { course: true }
          }
        },
        orderBy: { submittedAt: 'desc' }
      })

      // Statistics
      const now = new Date()
      const upcoming = assignments.filter(a => new Date(a.dueDate) > now && !a.submissions.length)
      const overdue = assignments.filter(a => new Date(a.dueDate) < now && !a.submissions.length)
      const submitted = assignments.filter(a => a.submissions.length > 0)

      return NextResponse.json({
        assignments,
        submissions,
        stats: {
          total: assignments.length,
          upcoming: upcoming.length,
          overdue: overdue.length,
          submitted: submitted.length,
          graded: submissions.filter(s => s.status === 'graded').length
        }
      })
    }

    // Admin view - get all assignments
    const whereClause: Record<string, unknown> = {}
    if (courseId) whereClause.courseId = courseId
    if (status) whereClause.status = status

    const assignments = await db.assignment.findMany({
      where: whereClause,
      include: {
        course: {
          include: {
            program: true
          }
        },
        _count: {
          select: { submissions: true }
        }
      },
      orderBy: { dueDate: 'desc' }
    })

    // Statistics
    const stats = {
      total: assignments.length,
      active: assignments.filter(a => a.status === 'active').length,
      closed: assignments.filter(a => a.status === 'closed').length,
      totalSubmissions: assignments.reduce((sum, a) => sum + a._count.submissions, 0)
    }

    return NextResponse.json({ assignments, stats })

  } catch (error) {
    console.error('Assignment API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST: Create new assignment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      courseId,
      title,
      description,
      assignmentType,
      maxScore,
      dueDate,
      allowLateSubmission,
      latePenalty,
      createdBy,
      creatorName
    } = body

    if (!courseId || !title || !dueDate) {
      return NextResponse.json({
        error: 'Course, title, and due date are required'
      }, { status: 400 })
    }

    const assignment = await db.assignment.create({
      data: {
        courseId,
        title,
        description,
        assignmentType: assignmentType || 'homework',
        maxScore: maxScore || 100,
        dueDate: new Date(dueDate),
        allowLateSubmission: allowLateSubmission || false,
        latePenalty: latePenalty || 0,
        createdBy: createdBy || 'admin',
        creatorName: creatorName || 'Admin'
      },
      include: {
        course: true
      }
    })

    return NextResponse.json({
      success: true,
      assignment
    })

  } catch (error) {
    console.error('Create assignment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT: Update assignment or submission
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { assignmentId, submissionId, action, data } = body

    // Update assignment
    if (assignmentId && !submissionId) {
      const assignment = await db.assignment.findUnique({
        where: { id: assignmentId }
      })

      if (!assignment) {
        return NextResponse.json({ error: 'Assignment not found' }, { status: 404 })
      }

      let updateData: Record<string, unknown> = {}

      switch (action) {
        case 'update':
          updateData = {
            title: data?.title || assignment.title,
            description: data?.description ?? assignment.description,
            maxScore: data?.maxScore || assignment.maxScore,
            dueDate: data?.dueDate ? new Date(data.dueDate) : assignment.dueDate,
            allowLateSubmission: data?.allowLateSubmission ?? assignment.allowLateSubmission,
            latePenalty: data?.latePenalty ?? assignment.latePenalty
          }
          break

        case 'close':
          updateData = { status: 'closed' }
          break

        case 'reopen':
          updateData = { status: 'active' }
          break

        default:
          return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
      }

      const updated = await db.assignment.update({
        where: { id: assignmentId },
        data: updateData,
        include: { course: true }
      })

      return NextResponse.json({ success: true, assignment: updated })
    }

    // Update submission (grading)
    if (submissionId) {
      const submission = await db.submission.findUnique({
        where: { id: submissionId }
      })

      if (!submission) {
        return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
      }

      const updated = await db.submission.update({
        where: { id: submissionId },
        data: {
          score: data?.score,
          feedback: data?.feedback,
          gradedBy: data?.gradedBy,
          graderName: data?.graderName,
          gradedAt: new Date(),
          status: 'graded'
        },
        include: {
          assignment: { include: { course: true } },
          student: { select: { fullName: true, matricNumber: true } }
        }
      })

      return NextResponse.json({ success: true, submission: updated })
    }

    return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })

  } catch (error) {
    console.error('Update assignment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE: Delete assignment
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const assignmentId = searchParams.get('id')

    if (!assignmentId) {
      return NextResponse.json({ error: 'Assignment ID required' }, { status: 400 })
    }

    // Delete submissions first
    await db.submission.deleteMany({
      where: { assignmentId }
    })

    // Delete assignment
    await db.assignment.delete({
      where: { id: assignmentId }
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Delete assignment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
