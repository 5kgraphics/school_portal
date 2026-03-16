import { NextRequest, NextResponse } from 'next/server'
import { jsPDF } from 'jspdf'
import { db } from '@/lib/db'
import { readFile } from 'fs/promises'
import path from 'path'

// School brand colors
const BRAND_COLORS = {
  primary: '#166534',      // Green-800
  secondary: '#15803d',    // Green-700
  accent: '#22c55e',       // Green-500
  gold: '#ca8a04',         // Yellow-600
  text: '#1f2937',         // Gray-800
  lightGray: '#f3f4f6',    // Gray-100
}

interface InvoiceData {
  invoiceId: string
  studentName: string
  applicationNumber: string
  matricNumber?: string | null
  email: string
  phone: string
  course: string
  stateOfOrigin: string
  amount: number
  purpose: string
  session?: string | null
  semester?: string | null
  status: string
  paymentDate?: string | null
  createdAt: string
  type: 'invoice' | 'receipt'
}

async function generatePDF(data: InvoiceData): Promise<Buffer> {
  const doc = new jsPDF()
  
  // Read logo file
  let logoBase64: string | null = null
  let logoFormat: 'PNG' | 'JPEG' = 'PNG'
  try {
    const logoPath = path.join(process.cwd(), 'public', 'logo.png')
    const logoBuffer = await readFile(logoPath)
    // The AI generator outputs JPEG even with .png extension
    logoFormat = 'JPEG'
    logoBase64 = `data:image/jpeg;base64,${logoBuffer.toString('base64')}`
  } catch (error) {
    console.log('Logo not found, proceeding without it')
  }

  // Header with brand color background
  doc.setFillColor(22, 101, 52) // Green-800
  doc.rect(0, 0, 210, 45, 'F')

  // Add logo on the left
  if (logoBase64) {
    try {
      doc.addImage(logoBase64, logoFormat, 10, 5, 35, 35)
    } catch (e) {
      console.log('Could not add logo image')
    }
  } else {
    // Draw a placeholder circle if logo not available
    doc.setFillColor(255, 255, 255)
    doc.circle(27, 22, 15, 'F')
    doc.setFontSize(20)
    doc.setTextColor(22, 101, 52)
    doc.text('TCE', 27, 25, { align: 'center' })
  }

  // School name and details
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('TURATH COLLEGE OF EDUCATION', 55, 15)
  
  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('Kano, Nigeria', 55, 22)
  doc.text('Email: info@turathcollege.edu.ng', 55, 28)
  doc.text('Tel: +234 (0) 000 000 0000', 55, 34)

  // Document type banner
  doc.setFillColor(202, 138, 4) // Gold/Yellow
  doc.rect(0, 45, 210, 12, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(data.type === 'receipt' ? 'PAYMENT RECEIPT' : 'INVOICE', 105, 53, { align: 'center' })

  // Document info section
  doc.setTextColor(31, 41, 55) // Gray-800
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  // Left column - Document details
  doc.setFillColor(243, 244, 246) // Light gray background
  doc.roundedRect(10, 62, 90, 30, 3, 3, 'F')
  
  doc.setFont('helvetica', 'bold')
  doc.text(`${data.type === 'receipt' ? 'Receipt' : 'Invoice'} ID:`, 15, 70)
  doc.text('Date Issued:', 15, 78)
  doc.text('Status:', 15, 86)
  
  doc.setFont('helvetica', 'normal')
  doc.text(data.invoiceId, 55, 70)
  doc.text(new Date(data.createdAt).toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }), 55, 78)
  
  // Status badge
  if (data.status === 'paid') {
    doc.setFillColor(34, 197, 94) // Green
    doc.roundedRect(55, 81, 25, 8, 2, 2, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(9)
    doc.text('PAID', 67.5, 86.5, { align: 'center' })
  } else {
    doc.setFillColor(234, 179, 8) // Yellow
    doc.roundedRect(55, 81, 30, 8, 2, 2, 'F')
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(9)
    doc.text('PENDING', 70, 86.5, { align: 'center' })
  }

  // Right column - Session/Semester
  doc.setTextColor(31, 41, 55)
  doc.setFillColor(243, 244, 246)
  doc.roundedRect(110, 62, 90, 30, 3, 3, 'F')
  
  doc.setFont('helvetica', 'bold')
  doc.text('Academic Session:', 115, 70)
  doc.text('Semester:', 115, 78)
  doc.text('Purpose:', 115, 86)
  
  doc.setFont('helvetica', 'normal')
  doc.text(data.session || '2024/2025', 160, 70)
  doc.text(data.semester || '1st Semester', 160, 78)
  doc.text(data.purpose.replace(/_/g, ' ').toUpperCase(), 160, 86)

  // Student Details Section
  doc.setFillColor(22, 101, 52) // Green header
  doc.roundedRect(10, 98, 190, 10, 3, 3, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('STUDENT DETAILS', 105, 105, { align: 'center' })

  // Student info box
  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(22, 101, 52)
  doc.setLineWidth(0.5)
  doc.roundedRect(10, 108, 190, 45, 3, 3, 'FD')

  doc.setTextColor(31, 41, 55)
  doc.setFontSize(10)
  
  // Left column
  doc.setFont('helvetica', 'bold')
  doc.text('Full Name:', 15, 118)
  doc.text('Application No:', 15, 128)
  doc.text('Email:', 15, 138)
  
  doc.setFont('helvetica', 'normal')
  doc.text(data.studentName, 55, 118)
  doc.text(data.applicationNumber, 55, 128)
  doc.text(data.email, 55, 138)
  
  // Right column
  doc.setFont('helvetica', 'bold')
  doc.text('Matric No:', 115, 118)
  doc.text('Phone:', 115, 128)
  doc.text('Course:', 115, 138)
  
  doc.setFont('helvetica', 'normal')
  doc.text(data.matricNumber || 'Not Assigned', 150, 118)
  doc.text(data.phone, 150, 128)
  
  // Course name might be long, truncate if needed
  const courseText = data.course.length > 25 ? data.course.substring(0, 25) + '...' : data.course
  doc.text(courseText, 150, 138)

  // Payment Details Section
  doc.setFillColor(22, 101, 52)
  doc.roundedRect(10, 160, 190, 10, 3, 3, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('PAYMENT DETAILS', 105, 167, { align: 'center' })

  // Payment info box
  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(22, 101, 52)
  doc.roundedRect(10, 170, 190, 40, 3, 3, 'FD')

  doc.setTextColor(31, 41, 55)
  doc.setFontSize(10)

  // Description
  doc.setFont('helvetica', 'bold')
  doc.text('Description:', 15, 182)
  doc.setFont('helvetica', 'normal')
  doc.text(data.purpose.replace(/_/g, ' ').charAt(0).toUpperCase() + data.purpose.replace(/_/g, ' ').slice(1), 50, 182)

  // Amount in a highlighted box
  doc.setFillColor(243, 244, 246)
  doc.roundedRect(10, 188, 190, 18, 3, 3, 'F')
  
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('Amount:', 15, 200)
  
  doc.setTextColor(22, 101, 52)
  doc.setFontSize(16)
  doc.text(`N${data.amount.toLocaleString()}`, 105, 200, { align: 'center' })

  // Payment method (for receipts)
  if (data.type === 'receipt' && data.paymentDate) {
    doc.setTextColor(31, 41, 55)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(`Payment Method: Online Payment (Paystack)`, 15, 215)
    doc.text(`Payment Date: ${new Date(data.paymentDate).toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`, 115, 215)
  }

  // Footer
  doc.setFillColor(22, 101, 52)
  doc.rect(0, 250, 210, 47, 'F')
  
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  
  if (data.type === 'invoice') {
    doc.text('PAYMENT INSTRUCTIONS:', 15, 260)
    doc.setFontSize(8)
    doc.text('1. Visit any bank branch or use online banking', 15, 267)
    doc.text('2. Make payment to the college account', 15, 273)
    doc.text('3. Return to the portal to confirm payment', 15, 279)
    doc.text('For enquiries, contact: admissions@turathcollege.edu.ng | Tel: +234 907 717 7717', 15, 288)
  } else {
    doc.text('Thank you for your payment!', 105, 260, { align: 'center' })
    doc.setFontSize(8)
    doc.text('This is an official receipt from Turath College of Education, Kano, Nigeria', 105, 268, { align: 'center' })
    doc.text('For enquiries, contact: bursary@turathcollege.edu.ng | Tel: +234 907 717 7717', 105, 275, { align: 'center' })
  }
  
  doc.setFontSize(7)
  doc.text('Powered by Turath College Portal System', 105, 290, { align: 'center' })

  // Generate PDF buffer
  const pdfBytes = doc.output('arraybuffer')
  return Buffer.from(pdfBytes)
}

// POST /api/invoice - Generate PDF invoice or receipt
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { paymentId, studentId, type } = body

    // Validate required fields
    if (!paymentId || !studentId) {
      return NextResponse.json(
        { error: 'Payment ID and Student ID are required' },
        { status: 400 }
      )
    }

    // Fetch payment details
    const payment = await db.payment.findUnique({
      where: { id: paymentId },
      include: {
        student: true
      }
    })

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    // Verify student owns this payment
    if (payment.studentId !== studentId) {
      return NextResponse.json(
        { error: 'Unauthorized access to payment record' },
        { status: 403 }
      )
    }

    // For receipts, payment must be paid
    if (type === 'receipt' && payment.status !== 'paid') {
      return NextResponse.json(
        { error: 'Cannot generate receipt for unpaid invoice' },
        { status: 400 }
      )
    }

    // Generate PDF
    const invoiceData: InvoiceData = {
      invoiceId: payment.invoiceId,
      studentName: payment.student.fullName,
      applicationNumber: payment.student.applicationNumber,
      matricNumber: payment.student.matricNumber,
      email: payment.student.email,
      phone: payment.student.phone,
      course: payment.student.course,
      stateOfOrigin: payment.student.stateOfOrigin,
      amount: payment.amount,
      purpose: payment.purpose,
      session: payment.session,
      semester: payment.semester,
      status: payment.status,
      paymentDate: payment.paymentDate ? payment.paymentDate.toISOString() : null,
      createdAt: payment.createdAt.toISOString(),
      type: type || (payment.status === 'paid' ? 'receipt' : 'invoice')
    }

    const pdfBuffer = await generatePDF(invoiceData)

    // Return PDF as response
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${type === 'receipt' ? 'Receipt' : 'Invoice'}_${payment.invoiceId}.pdf"`,
        'Content-Length': pdfBuffer.length.toString()
      }
    })

  } catch (error) {
    console.error('Error generating PDF:', error)
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    )
  }
}
