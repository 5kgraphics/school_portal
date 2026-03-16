import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

// POST: Submit assignment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { assignmentId, studentId, content, fileUrl, fileName, fileSize } = body

    if (!assignmentId || !studentId) {
      return NextResponse.json({
        error: 'Assignment ID and Student ID are required'
      }, { status: 400 })
    }

    // Check if assignment exists and is active
    const assignment = await db.assignment.findUnique({
      where: { id: assignmentId }
    })

    if (!assignment) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 })
    }

    if (assignment.status === 'closed') {
      return NextResponse.json({ error: 'Assignment is closed for submissions' }, { status: 400 })
    }

    // Check if already submitted
    const existingSubmission = await db.submission.findUnique({
      where: {
        assignmentId_studentId: { assignmentId, studentId }
      }
    })

    if (existingSubmission) {
      return NextResponse.json({
        error: 'You have already submitted this assignment',
        submission: existingSubmission
      }, { status: 400 })
    }

    // Check if late
    const now = new Date()
    const dueDate = new Date(assignment.dueDate)
    const isLate = now > dueDate

    // Calculate penalty if late
    let penaltyApplied = 0
    if (isLate && assignment.allowLateSubmission && assignment.latePenalty > 0) {
      const daysLate = Math.ceil((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24))
      penaltyApplied = Math.min(assignment.latePenalty * daysLate, 100) // Cap at 100%
    }

    // Create submission
    const submission = await db.submission.create({
      data: {
        assignmentId,
        studentId,
        content,
        fileUrl,
        fileName,
        fileSize,
        isLate,
        penaltyApplied,
        status: isLate ? 'late' : 'submitted'
      },
      include: {
        assignment: { include: { course: true } }
      }
    })

    return NextResponse.json({
      success: true,
      submission
    })

  } catch (error) {
    console.error('Submit assignment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT: Update submission (student updating before grading)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { submissionId, studentId, content, fileUrl, fileName, fileSize } = body

    if (!submissionId || !studentId) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
    }

    const submission = await db.submission.findUnique({
      where: { id: submissionId },
      include: { assignment: true }
    })

    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    if (submission.studentId !== studentId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    if (submission.status === 'graded') {
      return NextResponse.json({
        error: 'Cannot update a graded submission'
      }, { status: 400 })
    }

    const updated = await db.submission.update({
      where: { id: submissionId },
      data: {
        content,
        fileUrl,
        fileName,
        fileSize,
        submittedAt: new Date()
      }
    })

    return NextResponse.json({ success: true, submission: updated })

  } catch (error) {
    console.error('Update submission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
