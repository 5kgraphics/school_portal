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

// GET - Fetch courses for registration
export async function GET(request: NextRequest) {
  let studentId: string | null = null
  try {
    const { searchParams } = new URL(request.url)
    studentId = searchParams.get('studentId')
    const level = searchParams.get('level')
    const semester = searchParams.get('semester')

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 })
    }

    // Get student info
    const student = await db.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        programType: true,
        currentLevel: true,
        currentSession: true,
        currentSemester: true,
        status: true,
        programId: true
      }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    const studentProgramType = student.programType as ProgramType
    const studentLevel = level || student.currentLevel || 'NCE I'
    const studentSemester = semester || student.currentSemester || '1st Semester'
    const studentSession = student.currentSession || '2024/2025'

    // Get courses for this program, level, and semester
    const courses = await db.course.findMany({
      where: {
        OR: [
          { programId: student.programId },
          { programId: null } // Common courses
        ],
        level: studentLevel,
        semester: studentSemester,
        isActive: true
      },
      orderBy: [
        { category: 'asc' },
        { code: 'asc' }
      ]
    })

    // Get student's semester registration
    const semesterRegistration = await db.semesterRegistration.findUnique({
      where: {
        studentId_session_semester: {
          studentId,
          session: studentSession,
          semester: studentSemester
        }
      },
      include: {
        courseRegistrations: {
          include: {
            course: true
          }
        }
      }
    })

    // Get results for already passed/failed courses
    const results = await db.result.findMany({
      where: {
        studentId,
        level: studentLevel
      },
      select: {
        courseCode: true,
        score: true,
        grade: true,
        session: true,
        semester: true
      }
    })

    // Get carryover courses (failed courses from previous semesters)
    const failedCourses = results
      .filter(r => r.grade === 'F')
      .map(r => r.courseCode)

    // Calculate total credit units
    const totalCreditUnits = courses.reduce((sum, c) => sum + c.creditUnit, 0)

    // Group courses by category
    const coursesByCategory = courses.reduce((acc, course) => {
      const category = course.category
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(course)
      return acc
    }, {} as Record<string, typeof courses>)

    // Get registered course IDs
    const registeredCourseIds = semesterRegistration?.courseRegistrations
      .filter(cr => cr.status === 'registered')
      .map(cr => cr.courseId) || []

    // Determine registration status
    let registrationStatus = 'not_registered'
    if (semesterRegistration) {
      registrationStatus = semesterRegistration.status
    }

    return NextResponse.json({
      courses,
      coursesByCategory,
      totalCreditUnits,
      semesterRegistration,
      registeredCourseIds,
      previousResults: results,
      failedCourses,
      registrationStatus,
      studentInfo: {
        level: studentLevel,
        semester: studentSemester,
        session: studentSession,
        programType: studentProgramType
      }
    })

  } catch (error: unknown) {
    logError('Error fetching courses', { error, studentId })
    
    if (error instanceof DatabaseError) {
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

// POST - Register for courses
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, session, semester, level, courseIds } = body

    if (!studentId || !session || !semester || !level || !courseIds || !Array.isArray(courseIds)) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    if (courseIds.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one course' },
        { status: 400 }
      )
    }

    // Verify student
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    if (student.status !== 'approved') {
      return NextResponse.json(
        { error: 'Only approved students can register for courses' },
        { status: 403 }
      )
    }

    // Check if already registered for this session/semester
    const existingRegistration = await db.semesterRegistration.findUnique({
      where: {
        studentId_session_semester: {
          studentId,
          session,
          semester
        }
      }
    })

    if (existingRegistration && existingRegistration.status === 'approved') {
      return NextResponse.json(
        { error: 'Registration already approved for this semester' },
        { status: 409 }
      )
    }

    // Get courses to register
    const courses = await db.course.findMany({
      where: {
        id: { in: courseIds }
      }
    })

    if (courses.length !== courseIds.length) {
      return NextResponse.json(
        { error: 'Some selected courses were not found' },
        { status: 400 }
      )
    }

    // Calculate total credit units
    const totalCreditUnits = courses.reduce((sum, c) => sum + c.creditUnit, 0)

    // Use transaction to create/update registration and course registrations
    const result = await db.$transaction(async (tx) => {
      // Create or update semester registration
      const semesterReg = existingRegistration
        ? await tx.semesterRegistration.update({
            where: { id: existingRegistration.id },
            data: {
              level,
              totalCreditUnits,
              status: 'submitted',
              updatedAt: new Date()
            }
          })
        : await tx.semesterRegistration.create({
            data: {
              studentId,
              session,
              semester,
              level,
              totalCreditUnits,
              status: 'submitted'
            }
          })

      // Delete existing course registrations if updating
      if (existingRegistration) {
        await tx.courseRegistration.deleteMany({
          where: { semesterRegistrationId: semesterReg.id }
        })
      }

      // Create course registrations
      const courseRegistrations = await Promise.all(
        courses.map(course =>
          tx.courseRegistration.create({
            data: {
              studentId,
              courseId: course.id,
              semesterRegistrationId: semesterReg.id,
              session,
              semester,
              level,
              courseCode: course.code,
              courseTitle: course.title,
              creditUnit: course.creditUnit,
              status: 'registered'
            }
          })
        )
      )

      return { semesterReg, courseRegistrations }
    })

    logInfo('Course registration successful', { 
      studentId, 
      session, 
      semester, 
      totalCourses: courses.length,
      totalCreditUnits 
    })

    return NextResponse.json({
      message: 'Course registration successful',
      registration: {
        id: result.semesterReg.id,
        session,
        semester,
        level,
        totalCourses: courses.length,
        totalCreditUnits,
        status: result.semesterReg.status,
        courses: courses.map(c => ({
          id: c.id,
          code: c.code,
          title: c.title,
          creditUnit: c.creditUnit,
          category: c.category
        }))
      }
    }, { status: 201 })

  } catch (error: unknown) {
    logError('Error registering courses', { error })
    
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

// PUT - Update registration status (for admin approval)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { registrationId, status, approvedBy } = body

    if (!registrationId || !status) {
      return NextResponse.json(
        { error: 'Registration ID and status are required' },
        { status: 400 }
      )
    }

    const registration = await db.semesterRegistration.update({
      where: { id: registrationId },
      data: {
        status,
        approvedAt: status === 'approved' ? new Date() : null,
        approvedBy: status === 'approved' ? approvedBy : null
      },
      include: {
        courseRegistrations: true
      }
    })

    // If approved, update all course registrations to completed when results are uploaded
    if (status === 'approved') {
      await db.courseRegistration.updateMany({
        where: { semesterRegistrationId: registrationId },
        data: { status: 'registered' }
      })
    }

    logInfo('Course registration updated', { registrationId, status })

    return NextResponse.json({
      message: 'Registration updated',
      registration
    })

  } catch (error: unknown) {
    logError('Error updating registration', { error })
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}

// DELETE - Cancel registration (drop all courses)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const registrationId = searchParams.get('registrationId')

    if (!registrationId) {
      return NextResponse.json(
        { error: 'Registration ID is required' },
        { status: 400 }
      )
    }

    // Check if registration exists and is not approved
    const registration = await db.semesterRegistration.findUnique({
      where: { id: registrationId }
    })

    if (!registration) {
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      )
    }

    if (registration.status === 'approved') {
      return NextResponse.json(
        { error: 'Cannot cancel an approved registration' },
        { status: 400 }
      )
    }

    // Delete course registrations and semester registration
    await db.$transaction([
      db.courseRegistration.deleteMany({
        where: { semesterRegistrationId: registrationId }
      }),
      db.semesterRegistration.delete({
        where: { id: registrationId }
      })
    ])

    logInfo('Course registration cancelled', { registrationId })

    return NextResponse.json({
      message: 'Registration cancelled successfully'
    })

  } catch (error: unknown) {
    logError('Error cancelling registration', { error })
    
    const appError = ErrorFactory.fromUnknown(error)
    return NextResponse.json(
      { error: appError.message, code: appError.code },
      { status: appError.statusCode }
    )
  }
}
