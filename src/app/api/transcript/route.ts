import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getGradingStrategy, getProgramConfig } from '@/lib/program-config'

// GET: Fetch transcript requests or generate transcript data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const requestId = searchParams.get('requestId')
    const action = searchParams.get('action')

    // Get specific transcript request
    if (requestId) {
      const transcriptRequest = await db.transcriptRequest.findUnique({
        where: { id: requestId },
        include: {
          student: {
            include: {
              results: {
                orderBy: [{ session: 'asc' }, { semester: 'asc' }]
              },
              program: true
            }
          }
        }
      })

      if (!transcriptRequest) {
        return NextResponse.json({ error: 'Transcript request not found' }, { status: 404 })
      }

      return NextResponse.json({ transcriptRequest })
    }

    // Get all transcript requests for a student
    if (studentId) {
      // If action is 'generate', return the transcript data
      if (action === 'generate') {
        const student = await db.student.findUnique({
          where: { id: studentId },
          include: {
            results: {
              orderBy: [{ session: 'asc' }, { semester: 'asc' }],
              include: {
                course: true
              }
            },
            program: true
          }
        })

        if (!student) {
          return NextResponse.json({ error: 'Student not found' }, { status: 404 })
        }

        // Calculate CGPA using program-specific grading
        const programType = student.programType
        const gradingStrategy = getGradingStrategy(programType)
        const programConfig = getProgramConfig(programType)

        // Group results by session and semester
        const resultsBySession: Record<string, Record<string, typeof student.results>> = {}
        
        student.results.forEach(result => {
          if (!resultsBySession[result.session]) {
            resultsBySession[result.session] = {}
          }
          if (!resultsBySession[result.session][result.semester]) {
            resultsBySession[result.session][result.semester] = []
          }
          resultsBySession[result.session][result.semester].push(result)
        })

        // Calculate GPA for each semester
        const semesterRecords: Array<{
          session: string
          semester: string
          level: string
          courses: Array<{
            code: string
            title: string
            creditUnit: number
            score: number
            grade: string
            gradePoint: number
            remarks: string
          }>
          totalCredits: number
          totalPoints: number
          gpa: number
          coursesPassed: number
          coursesFailed: number
        }> = []

        let totalCredits = 0
        let totalPoints = 0
        let totalCoursesPassed = 0
        let totalCoursesFailed = 0

        for (const [session, semesters] of Object.entries(resultsBySession)) {
          for (const [semester, results] of Object.entries(semesters)) {
            const semesterCourses = results.map(r => ({
              code: r.courseCode,
              title: r.courseTitle,
              creditUnit: r.creditUnit,
              score: r.score,
              grade: r.grade,
              gradePoint: r.gradePoint,
              remarks: r.remarks || (r.score >= (programConfig?.minPassMark || 40) ? 'Passed' : 'Failed')
            }))

            const semesterCredits = results.reduce((sum, r) => sum + r.creditUnit, 0)
            const semesterPoints = results.reduce((sum, r) => sum + (r.gradePoint * r.creditUnit), 0)
            const semesterGPA = semesterCredits > 0 ? semesterPoints / semesterCredits : 0

            const passed = results.filter(r => r.score >= (programConfig?.minPassMark || 40)).length
            const failed = results.filter(r => r.score < (programConfig?.minPassMark || 40)).length

            totalCredits += semesterCredits
            totalPoints += semesterPoints
            totalCoursesPassed += passed
            totalCoursesFailed += failed

            semesterRecords.push({
              session,
              semester,
              level: results[0]?.level || student.currentLevel || 'NCE I',
              courses: semesterCourses,
              totalCredits: semesterCredits,
              totalPoints: semesterPoints,
              gpa: semesterGPA,
              coursesPassed: passed,
              coursesFailed: failed
            })
          }
        }

        const cgpa = totalCredits > 0 ? totalPoints / totalCredits : 0
        const classification = gradingStrategy.getCGPAClassification(cgpa)

        const transcriptData = {
          student: {
            name: student.fullName,
            matricNumber: student.matricNumber,
            applicationNumber: student.applicationNumber,
            program: student.program?.name || programConfig?.name || 'NCE',
            programType: student.programType,
            course: student.course,
            entryMode: student.entryMode,
            admissionSession: student.admissionSession,
            currentLevel: student.currentLevel
          },
          academicRecord: {
            semesters: semesterRecords,
            summary: {
              totalCredits,
              totalPoints,
              cgpa: cgpa.toFixed(2),
              classification,
              totalCoursesPassed,
              totalCoursesFailed,
              gradingScale: gradingStrategy.getGradingScale(),
              minPassMark: programConfig?.minPassMark || 40
            }
          },
          generatedAt: new Date().toISOString()
        }

        return NextResponse.json({ transcript: transcriptData })
      }

      // Otherwise, return list of transcript requests
      const requests = await db.transcriptRequest.findMany({
        where: { studentId },
        orderBy: { requestedAt: 'desc' }
      })

      return NextResponse.json({ requests })
    }

    return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
  } catch (error) {
    console.error('Transcript API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST: Create a new transcript request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      studentId,
      requestType = 'official',
      purpose,
      recipientName,
      recipientEmail,
      recipientPhone,
      recipientAddress,
      institutionName
    } = body

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 })
    }

    // Check if student exists
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Check if student is approved
    if (student.status !== 'approved') {
      return NextResponse.json({ 
        error: 'Only approved students can request transcripts' 
      }, { status: 400 })
    }

    // Check for pending requests
    const pendingRequest = await db.transcriptRequest.findFirst({
      where: {
        studentId,
        status: { in: ['pending', 'processing'] }
      }
    })

    if (pendingRequest) {
      return NextResponse.json({ 
        error: 'You already have a pending transcript request',
        pendingRequest 
      }, { status: 400 })
    }

    // Create transcript request
    const transcriptRequest = await db.transcriptRequest.create({
      data: {
        studentId,
        requestType,
        purpose,
        recipientName,
        recipientEmail,
        recipientPhone,
        recipientAddress,
        institutionName,
        status: 'pending',
        paymentStatus: 'pending',
        processingFee: 5000 // Default fee, can be configured
      }
    })

    return NextResponse.json({ 
      success: true,
      message: 'Transcript request submitted successfully',
      request: transcriptRequest 
    })
  } catch (error) {
    console.error('Transcript request error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT: Update transcript request status (admin)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { requestId, status, paymentStatus, processedBy, remarks, trackingNumber } = body

    if (!requestId) {
      return NextResponse.json({ error: 'Request ID is required' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}
    
    if (status) {
      updateData.status = status
      if (status === 'processing') {
        updateData.processedAt = new Date()
        if (processedBy) updateData.processedBy = processedBy
      }
      if (status === 'dispatched') {
        updateData.dispatchedAt = new Date()
      }
    }
    
    if (paymentStatus) updateData.paymentStatus = paymentStatus
    if (remarks) updateData.remarks = remarks
    if (trackingNumber) updateData.trackingNumber = trackingNumber

    const updatedRequest = await db.transcriptRequest.update({
      where: { id: requestId },
      data: updateData
    })

    return NextResponse.json({ 
      success: true,
      message: 'Transcript request updated successfully',
      request: updatedRequest 
    })
  } catch (error) {
    console.error('Update transcript error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
