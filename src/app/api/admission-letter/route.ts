import { NextRequest, NextResponse } from 'next/server'
import { jsPDF } from 'jspdf'
import { db } from '@/lib/db'
import { readFile } from 'fs/promises'
import path from 'path'
import { generateMatricNumber } from '@/lib/auth'

interface AdmissionData {
  studentName: string
  applicationNumber: string
  matricNumber: string
  email: string
  phone: string
  course: string
  stateOfOrigin: string
  session: string
  letterNumber: string
  dateIssued: string
}

async function generateAdmissionLetterPDF(data: AdmissionData): Promise<Buffer> {
  const doc = new jsPDF()
  
  // Read logo file
  let logoBase64: string | null = null
  let logoFormat: 'PNG' | 'JPEG' = 'JPEG'
  try {
    const logoPath = path.join(process.cwd(), 'public', 'logo.png')
    const logoBuffer = await readFile(logoPath)
    logoBase64 = `data:image/jpeg;base64,${logoBuffer.toString('base64')}`
  } catch (error) {
    console.log('Logo not found, proceeding without it')
  }

  // Header with brand color background
  doc.setFillColor(22, 101, 52) // Green-800
  doc.rect(0, 0, 210, 40, 'F')

  // Add logo on the left
  if (logoBase64) {
    try {
      doc.addImage(logoBase64, logoFormat, 10, 5, 30, 30)
    } catch (e) {
      console.log('Could not add logo image')
    }
  }

  // School name
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('TURATH COLLEGE OF EDUCATION', 50, 15)
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Kano, Nigeria', 50, 22)
  doc.text('Email: admissions@turathcollege.edu.ng', 50, 28)
  doc.text('Website: www.turathcollege.edu.ng', 50, 34)

  // Document title banner
  doc.setFillColor(202, 138, 4) // Gold
  doc.rect(0, 40, 210, 15, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('ADMISSION LETTER', 105, 50, { align: 'center' })

  // Reference and Date
  doc.setTextColor(31, 41, 55)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Ref: ${data.letterNumber}`, 15, 65)
  doc.text(`Date: ${data.dateIssued}`, 150, 65)

  // Student Address Block
  doc.setFontSize(11)
  doc.text(data.studentName, 15, 80)
  doc.text(`Application No: ${data.applicationNumber}`, 15, 87)
  doc.text(`Email: ${data.email}`, 15, 94)
  doc.text(`Phone: ${data.phone}`, 15, 101)

  // Salutation
  doc.setFont('helvetica', 'bold')
  doc.text('Dear Prospective Student,', 15, 115)

  // Main content
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  
  const lineHeight = 7
  let yPos = 128

  doc.text('CONGRATULATIONS!', 15, yPos)
  yPos += lineHeight * 1.5

  doc.setFont('helvetica', 'normal')
  const message1 = `We are pleased to inform you that you have been offered provisional admission into the ${data.course} programme of Turath College of Education, Kano for the ${data.session} Academic Session.`
  const lines1 = doc.splitTextToSize(message1, 180)
  doc.text(lines1, 15, yPos)
  yPos += lines1.length * lineHeight + 5

  // Student details box
  doc.setFillColor(243, 244, 246)
  doc.roundedRect(15, yPos, 180, 45, 3, 3, 'F')
  
  doc.setFont('helvetica', 'bold')
  doc.text('ADMISSION DETAILS', 20, yPos + 10)
  
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`Matriculation Number: ${data.matricNumber}`, 20, yPos + 20)
  doc.text(`Programme: ${data.course}`, 20, yPos + 28)
  doc.text(`Session: ${data.session}`, 20, yPos + 36)
  doc.text(`State of Origin: ${data.stateOfOrigin}`, 110, yPos + 20)

  yPos += 55

  // Instructions
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('IMPORTANT INSTRUCTIONS:', 15, yPos)
  yPos += lineHeight
  
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  const instructions = [
    '1. Accept this offer by logging into the student portal within 2 weeks.',
    '2. Pay the acceptance fee of N5,000 to secure your admission.',
    '3. Complete your registration before the deadline.',
    '4. Bring all original documents for verification during registration.',
    '5. Report to the college on the resumption date as announced.'
  ]
  
  instructions.forEach((instruction) => {
    doc.text(instruction, 15, yPos)
    yPos += lineHeight
  })

  yPos += 10

  // Warning box
  doc.setFillColor(254, 243, 199) // Yellow-100
  doc.setDrawColor(202, 138, 4)
  doc.setLineWidth(0.5)
  doc.roundedRect(15, yPos, 180, 20, 3, 3, 'FD')
  doc.setFontSize(9)
  doc.setTextColor(146, 64, 14) // Yellow-800
  doc.text('Note: Failure to accept this offer and pay the acceptance fee within the stipulated', 20, yPos + 8)
  doc.text('period will result in the forfeiture of this admission.', 20, yPos + 14)

  yPos += 30

  // Acceptance
  doc.setTextColor(31, 41, 55)
  doc.setFontSize(11)
  doc.text('We congratulate you once again and look forward to welcoming you to', 15, yPos)
  doc.text('Turath College of Education, Kano.', 15, yPos + 6)

  yPos += 20

  // Signature
  doc.setFont('helvetica', 'bold')
  doc.text('Signed:', 15, yPos)
  yPos += 15
  doc.line(15, yPos, 80, yPos)
  doc.setFont('helvetica', 'normal')
  doc.text('Admission Officer', 15, yPos + 6)
  doc.text('Turath College of Education, Kano', 15, yPos + 12)

  // Footer
  doc.setFillColor(22, 101, 52)
  doc.rect(0, 260, 210, 37, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.text('This is an official admission letter from Turath College of Education, Kano, Nigeria.', 105, 272, { align: 'center' })
  doc.text('For enquiries, contact: admissions@turathcollege.edu.ng | Tel: +234 907 717 7717, +234 802 969 5230', 105, 280, { align: 'center' })
  doc.text('Powered by Turath College Portal System', 105, 290, { align: 'center' })

  // Generate PDF buffer
  const pdfBytes = doc.output('arraybuffer')
  return Buffer.from(pdfBytes)
}

// Generate letter number
async function generateLetterNumber(): Promise<string> {
  const year = new Date().getFullYear()
  const count = await db.admissionLetter.count()
  const sequence = (count + 1).toString().padStart(4, '0')
  return `TCE/ADM/${year}/${sequence}`
}

// GET - Download admission letter
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 })
    }

    // Get student with admission letter
    const student = await db.student.findUnique({
      where: { id: studentId },
      include: { admissionLetter: true }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    if (student.status !== 'approved') {
      return NextResponse.json({ error: 'Student is not approved' }, { status: 400 })
    }

    // Check if admission letter exists
    if (!student.admissionLetter) {
      return NextResponse.json({ error: 'Admission letter not found' }, { status: 404 })
    }

    // Generate PDF
    const admissionData: AdmissionData = {
      studentName: student.fullName,
      applicationNumber: student.applicationNumber,
      matricNumber: student.matricNumber || 'N/A',
      email: student.email,
      phone: student.phone,
      course: student.course,
      stateOfOrigin: student.stateOfOrigin,
      session: student.admissionLetter.session,
      letterNumber: student.admissionLetter.letterNumber,
      dateIssued: new Date(student.admissionLetter.generatedAt).toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }

    const pdfBuffer = await generateAdmissionLetterPDF(admissionData)

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Admission_Letter_${student.applicationNumber}.pdf"`,
        'Content-Length': pdfBuffer.length.toString()
      }
    })

  } catch (error) {
    console.error('Error generating admission letter:', error)
    return NextResponse.json({ error: 'Failed to generate admission letter' }, { status: 500 })
  }
}

// POST - Create admission letter (called when student is approved)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, session, sendEmail } = body

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 })
    }

    // Get student
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    if (student.status !== 'approved') {
      return NextResponse.json({ error: 'Student is not approved' }, { status: 400 })
    }

    // Check if admission letter already exists
    const existingLetter = await db.admissionLetter.findUnique({
      where: { studentId }
    })

    if (existingLetter) {
      return NextResponse.json({ 
        message: 'Admission letter already exists',
        admissionLetter: existingLetter
      })
    }

    // Generate matric number if not exists
    let matricNumber = student.matricNumber
    if (!matricNumber) {
      matricNumber = await generateMatricNumber()
      await db.student.update({
        where: { id: studentId },
        data: { matricNumber }
      })
    }

    // Generate letter number
    const letterNumber = await generateLetterNumber()

    // Create admission letter record
    const admissionLetter = await db.admissionLetter.create({
      data: {
        studentId,
        letterNumber,
        session: session || '2024/2025',
        program: student.course
      }
    })

    // Generate PDF
    const admissionData: AdmissionData = {
      studentName: student.fullName,
      applicationNumber: student.applicationNumber,
      matricNumber: matricNumber,
      email: student.email,
      phone: student.phone,
      course: student.course,
      stateOfOrigin: student.stateOfOrigin,
      session: admissionLetter.session,
      letterNumber: admissionLetter.letterNumber,
      dateIssued: new Date(admissionLetter.generatedAt).toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }

    const pdfBuffer = await generateAdmissionLetterPDF(admissionData)

    // Send email if requested
    let emailSent = false
    if (sendEmail) {
      try {
        const emailResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: student.email,
            subject: `Admission Letter - Turath College of Education (${admissionLetter.session})`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <div style="background: #166534; padding: 20px; text-align: center;">
                  <h1 style="color: white; margin: 0;">Turath College of Education</h1>
                  <p style="color: #86efac; margin: 5px 0;">Kano, Nigeria</p>
                </div>
                <div style="padding: 20px; background: #f9fafb;">
                  <h2 style="color: #166534;">Congratulations, ${student.fullName}!</h2>
                  <p>We are pleased to inform you that your application has been approved.</p>
                  <p>Your admission letter is attached to this email.</p>
                  <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="margin-top: 0; color: #166534;">Your Details:</h3>
                    <p><strong>Matric Number:</strong> ${matricNumber}</p>
                    <p><strong>Programme:</strong> ${student.course}</p>
                    <p><strong>Session:</strong> ${admissionLetter.session}</p>
                  </div>
                  <p><strong>Next Steps:</strong></p>
                  <ol>
                    <li>Log into the <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/student">Student Portal</a></li>
                    <li>Pay your acceptance fee (₦5,000)</li>
                    <li>Complete your registration</li>
                  </ol>
                  <p style="color: #666; font-size: 12px; margin-top: 30px;">
                    Turath College of Education, Kano<br>
                    Email: admissions@turathcollege.edu.ng
                  </p>
                </div>
              </div>
            `,
            attachment: {
              filename: `Admission_Letter_${student.applicationNumber}.pdf`,
              content: pdfBuffer.toString('base64'),
              contentType: 'application/pdf'
            }
          })
        })
        
        if (emailResponse.ok) {
          emailSent = true
          await db.admissionLetter.update({
            where: { id: admissionLetter.id },
            data: { emailSent: true, emailSentAt: new Date() }
          })
        }
      } catch (emailError) {
        console.error('Failed to send email:', emailError)
      }
    }

    return NextResponse.json({
      message: 'Admission letter generated successfully',
      admissionLetter: {
        ...admissionLetter,
        matricNumber,
        emailSent
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating admission letter:', error)
    return NextResponse.json({ error: 'Failed to create admission letter' }, { status: 500 })
  }
}
