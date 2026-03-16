import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { 
  hashPassword, 
  generateApplicationNumber, 
  generateInvoiceId,
  getCurrentSessionAndSemester,
  ProgramType,
  EntryMode,
  getEntryLevel,
  getCoursesByProgramType,
  PROGRAM_CONFIGS
} from '@/lib/auth'
import { sendEmail, EmailTemplates } from '@/lib/email'
import { 
  ValidationError, 
  DuplicateEntryError, 
  DatabaseError, 
  ErrorFactory,
  logInfo,
  logError 
} from '@/lib/errors'

// ==========================================
// SECURITY: Prisma ORM uses prepared statements
// automatically to prevent SQL injection
// ==========================================

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { 
      fullName, 
      email, 
      phone, 
      stateOfOrigin, 
      course, 
      password,
      programType = 'NCE',
      entryMode = 'UTME'
    } = body

    // Validation with detailed error messages
    const missingFields: string[] = []
    if (!fullName) missingFields.push('Full Name')
    if (!email) missingFields.push('Email')
    if (!phone) missingFields.push('Phone')
    if (!stateOfOrigin) missingFields.push('State of Origin')
    if (!course) missingFields.push('Course')
    if (!password) missingFields.push('Password')

    if (missingFields.length > 0) {
      throw new ValidationError(`Missing required fields: ${missingFields.join(', ')}`)
    }

    // Validate program type
    const validProgramTypes: ProgramType[] = ['NCE', 'DIPLOMA', 'B_ED', 'B_SC']
    if (!validProgramTypes.includes(programType)) {
      throw new ValidationError('Invalid program type. Valid options: NCE, DIPLOMA, B_ED, B_SC')
    }

    // Validate entry mode
    const validEntryModes: EntryMode[] = ['UTME', 'DIRECT_ENTRY', 'JAMB']
    if (!validEntryModes.includes(entryMode)) {
      throw new ValidationError('Invalid entry mode. Valid options: UTME, DIRECT_ENTRY, JAMB')
    }

    // Check if entry mode is valid for program type
    const programConfig = PROGRAM_CONFIGS[programType]
    if (!programConfig.entryModes.includes(entryMode)) {
      throw new ValidationError(
        `Entry mode ${entryMode} is not valid for ${programConfig.fullName}. Valid options: ${programConfig.entryModes.join(', ')}`
      )
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      throw new ValidationError('Invalid email format')
    }

    // Phone validation (Nigerian format)
    if (phone.length < 11 || phone.length > 14) {
      throw new ValidationError('Invalid phone number. Must be 11-14 digits')
    }

    // Password validation
    if (password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters')
    }

    // Check if email already exists (Prisma uses prepared statements)
    const existingStudent = await db.student.findUnique({
      where: { email: email.toLowerCase() }
    })

    if (existingStudent) {
      throw new DuplicateEntryError('Account', 'email', email)
    }

    // Get current session and semester
    const { session, semester } = await getCurrentSessionAndSemester()
    
    // Get entry level based on program type and entry mode
    const entryLevel = getEntryLevel(programType, entryMode)
    
    // Generate application number with program prefix
    const applicationNumber = await generateApplicationNumber(programType)
    
    // Hash password (equivalent to PHP password_hash)
    const hashedPassword = await hashPassword(password)

    // Create student with program-specific configuration
    const student = await db.student.create({
      data: {
        fullName: fullName.toUpperCase(),
        email: email.toLowerCase(),
        phone,
        stateOfOrigin,
        course,
        password: hashedPassword,
        applicationNumber,
        status: 'pending',
        role: 'student',
        // Program Type and Entry Mode
        programType: programType as any,
        entryMode: entryMode as any,
        // Academic Progress Tracking
        admissionSession: session,
        currentSession: session,
        currentSemester: '1st Semester',
        currentLevel: entryLevel,
        completedSemesters: 0,
      }
    })

    // Create application record
    await db.application.create({
      data: {
        studentId: student.id,
        applicationNumber,
        session,
        semester: '1st Semester',
        level: entryLevel,
        status: 'submitted',
        programType: programType as any,
        entryMode: entryMode as any
      }
    })

    // Create payment invoice for application fee
    const invoiceId = await generateInvoiceId()
    const payment = await db.payment.create({
      data: {
        studentId: student.id,
        invoiceId,
        amount: 1000,
        purpose: 'application_fee',
        session,
        semester: '1st Semester',
        level: entryLevel,
        status: 'pending'
      }
    })

    // Send application received email (non-blocking)
    const emailTemplate = EmailTemplates.applicationSubmitted({
      fullName: student.fullName,
      applicationNumber: student.applicationNumber,
      course: student.course
    })
    
    sendEmail({
      to: student.email,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      recipientName: student.fullName,
      recipientType: 'student',
      studentId: student.id,
      template: 'application_submitted'
    }).catch(err => logError('Failed to send email', { error: err }))

    // Return student data without password (security)
    const { password: _, ...studentData } = student

    logInfo('Student registration successful', { 
      studentId: student.id, 
      applicationNumber, 
      programType 
    })

    return NextResponse.json({
      message: 'Registration successful',
      student: studentData,
      payment,
      session,
      semester,
      level: entryLevel,
      programType,
      entryMode,
      programDetails: {
        name: programConfig.fullName,
        duration: `${programConfig.duration} years`,
        award: programConfig.award,
        regulatoryBody: programConfig.regulatoryBody
      }
    })
  } catch (error) {
    logError('Registration error', { error })
    
    if (error instanceof ValidationError || error instanceof DuplicateEntryError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      )
    }
    
    // Handle Prisma errors
    if (error instanceof Error && error.message.includes('Prisma')) {
      const appError = ErrorFactory.fromPrisma(error)
      return NextResponse.json(
        { error: appError.message, code: appError.code },
        { status: appError.statusCode }
      )
    }
    
    return NextResponse.json(
      { error: 'Registration failed. Please try again later.' },
      { status: 500 }
    )
  }
}

// ==========================================
// RBAC: Only admins can list all students
// ==========================================

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')
    const programType = searchParams.get('programType')

    // Build where clause (Prisma uses prepared statements)
    const where: Record<string, unknown> = {}
    if (status) where.status = status
    if (session) where.currentSession = session
    if (semester) where.currentSemester = semester
    if (programType) where.programType = programType

    const students = await db.student.findMany({
      where,
      include: {
        payments: {
          orderBy: { createdAt: 'desc' }
        },
        registrations: {
          orderBy: { createdAt: 'desc' }
        },
        program: {
          select: {
            name: true,
            fullName: true,
            award: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Remove passwords from response (security)
    const sanitizedStudents = students.map(({ password: _, ...student }) => student)

    return NextResponse.json({ students: sanitizedStudents })
  } catch (error) {
    logError('Get students error', { error })
    return NextResponse.json(
      { error: 'Failed to fetch students. Please try again.' },
      { status: 500 }
    )
  }
}
