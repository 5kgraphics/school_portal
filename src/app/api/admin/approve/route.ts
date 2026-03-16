import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateMatricNumber } from '@/lib/auth'
import { sendEmail, EmailTemplates } from '@/lib/email'
import { ProgramType } from '@/lib/program-config'

// ==========================================
// RBAC: Role-Based Access Control
// This route should only be accessible by admin users
// ==========================================

// Function to automatically assign fees to a newly approved student
async function assignFeesToStudent(student: any, session: string) {
  const programType = student.programType as ProgramType
  
  // Find applicable fee structures for this student
  const feeStructures = await db.feeStructure.findMany({
    where: {
      OR: [
        { programType: programType },
        { programType: null } // General fees applicable to all
      ],
      isActive: true
    }
  })

  const assignedFees: Array<{ id: string; studentId: string; feeName: string; feeType: string; amount: number }> = []
  const semester = student.currentSemester || '1st Semester'
  const level = student.currentLevel || getEntryLevel(programType, student.entryMode)

  for (const fee of feeStructures) {
    // Skip if already assigned
    const existingFee = await db.studentFee.findFirst({
      where: {
        studentId: student.id,
        feeType: fee.feeType,
        session
      }
    })

    if (!existingFee) {
      // For one-time fees (application, acceptance) or recurring fees
      const isOneTimeFee = fee.feeType === 'application' || fee.feeType === 'acceptance'
      
      if (isOneTimeFee || fee.isRecurring) {
        const studentFee = await db.studentFee.create({
          data: {
            studentId: student.id,
            feeStructureId: fee.id,
            feeName: fee.feeName,
            feeType: fee.feeType,
            amount: fee.amount,
            originalAmount: fee.amount,
            session,
            semester: fee.isRecurring ? semester : null,
            level: fee.isRecurring ? level : null,
            status: 'pending',
            amountPaid: 0,
            balance: fee.amount
          }
        })
        assignedFees.push(studentFee)
      }
    }
  }

  return assignedFees
}

// Helper function to get entry level based on program type and entry mode
function getEntryLevel(programType: ProgramType, entryMode?: string): string {
  if (entryMode === 'DIRECT_ENTRY' && (programType === 'B_ED' || programType === 'B_SC')) {
    return '200L'
  }
  
  switch (programType) {
    case 'NCE':
      return 'NCE I'
    case 'DIPLOMA':
      return 'ND I'
    case 'B_ED':
    case 'B_SC':
      return '100L'
    default:
      return 'NCE I'
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { studentId, action, sendAdmissionEmail, rejectionReason } = body

    if (!studentId || !action) {
      return NextResponse.json(
        { error: 'Student ID and action are required' },
        { status: 400 }
      )
    }

    // Validate action
    if (!['approved', 'rejected'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be approved or rejected' },
        { status: 400 }
      )
    }

    // Check if student exists (Prisma uses prepared statements)
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    let updateData: Record<string, unknown> = { status: action }
    let matricNumber = student.matricNumber

    // If approving, generate matric number and create admission letter
    if (action === 'approved') {
      if (!matricNumber) {
        matricNumber = await generateMatricNumber()
        updateData.matricNumber = matricNumber
      }
    }

    // Update student (Prisma uses prepared statements)
    const updatedStudent = await db.student.update({
      where: { id: studentId },
      data: updateData
    })

    // Update application status too
    await db.application.updateMany({
      where: { studentId },
      data: { status: action }
    })

    // Generate admission letter and send email if approved
    let admissionLetterCreated = false
    let emailSent = false
    let feesAssigned = false

    if (action === 'approved') {
      try {
        // Auto-assign fees to the student
        const session = student.currentSession || student.admissionSession || '2024/2025'
        const assignedFees = await assignFeesToStudent(student, session)
        feesAssigned = assignedFees.length > 0
        console.log(`Assigned ${assignedFees.length} fees to student ${student.applicationNumber}`)
      } catch (feeError) {
        console.error('Failed to assign fees:', feeError)
      }
      
      try {
        // Check if admission letter already exists
        const existingLetter = await db.admissionLetter.findUnique({
          where: { studentId }
        })

        if (!existingLetter) {
          // Generate letter number
          const year = new Date().getFullYear()
          const count = await db.admissionLetter.count()
          const sequence = (count + 1).toString().padStart(4, '0')
          const letterNumber = `TCE/ADM/${year}/${sequence}`

          // Create admission letter
          const admissionLetter = await db.admissionLetter.create({
            data: {
              studentId,
              letterNumber,
              session: student.currentSession || '2024/2025',
              program: student.course
            }
          })

          admissionLetterCreated = true

          // Send approval email
          if (sendAdmissionEmail !== false) {
            const emailTemplate = EmailTemplates.applicationApproved({
              fullName: student.fullName,
              applicationNumber: student.applicationNumber,
              matricNumber: matricNumber || '',
              course: student.course
            })
            
            const result = await sendEmail({
              to: student.email,
              subject: emailTemplate.subject,
              html: emailTemplate.html,
              recipientName: student.fullName,
              recipientType: 'student',
              studentId: student.id,
              template: 'application_approved'
            })
            
            emailSent = result.success
            
            if (emailSent) {
              await db.admissionLetter.update({
                where: { id: admissionLetter.id },
                data: { emailSent: true, emailSentAt: new Date() }
              })
            }
          }
        }
      } catch (letterError) {
        console.error('Failed to create admission letter:', letterError)
      }
    } else if (action === 'rejected') {
      // Send rejection email
      const emailTemplate = EmailTemplates.applicationRejected({
        fullName: student.fullName,
        applicationNumber: student.applicationNumber,
        reason: rejectionReason
      })
      
      await sendEmail({
        to: student.email,
        subject: emailTemplate.subject,
        html: emailTemplate.html,
        recipientName: student.fullName,
        recipientType: 'student',
        studentId: student.id,
        template: 'application_rejected'
      }).catch(err => console.error('Failed to send rejection email:', err))
    }

    // Remove password from response (security)
    const { password: _, ...studentData } = updatedStudent

    return NextResponse.json({
      message: `Student ${action} successfully`,
      student: studentData,
      admissionLetter: admissionLetterCreated ? {
        created: true,
        emailSent
      } : null,
      feesAssigned: feesAssigned ? true : false
    })
  } catch (error) {
    console.error('Approve student error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
