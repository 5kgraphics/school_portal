import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import PDFDocument from 'pdfkit'

// GET - Generate fee receipt PDF
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentFeeId = searchParams.get('studentFeeId')
    const studentId = searchParams.get('studentId')

    if (!studentFeeId && !studentId) {
      return NextResponse.json(
        { error: 'Student Fee ID or Student ID is required' },
        { status: 400 }
      )
    }

    let fees: any[] = []

    if (studentFeeId) {
      // Get single fee
      const fee = await db.studentFee.findUnique({
        where: { id: studentFeeId },
        include: {
          student: {
            select: {
              fullName: true,
              applicationNumber: true,
              matricNumber: true,
              programType: true,
              course: true,
              currentLevel: true,
              email: true
            }
          }
        }
      })
      
      if (!fee) {
        return NextResponse.json(
          { error: 'Fee record not found' },
          { status: 404 }
        )
      }

      if (fee.status !== 'paid') {
        return NextResponse.json(
          { error: 'Cannot generate receipt for unpaid fee' },
          { status: 400 }
        )
      }

      fees = [fee]
    } else if (studentId) {
      // Get all paid fees for student
      fees = await db.studentFee.findMany({
        where: {
          studentId,
          status: 'paid'
        },
        include: {
          student: {
            select: {
              fullName: true,
              applicationNumber: true,
              matricNumber: true,
              programType: true,
              course: true,
              currentLevel: true,
              email: true
            }
          }
        },
        orderBy: { paidAt: 'desc' }
      })

      if (fees.length === 0) {
        return NextResponse.json(
          { error: 'No paid fees found for this student' },
          { status: 404 }
        )
      }
    }

    const student = fees[0].student

    // Create PDF
    const doc = new PDFDocument({
      size: 'A4',
      margin: 50
    })

    // Set response headers
    const chunks: Buffer[] = []
    doc.on('data', (chunk) => chunks.push(chunk))

    const pdfPromise = new Promise<Buffer>((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)))
    })

    // Header
    doc.fontSize(20).font('Helvetica-Bold')
    doc.text('TURATH COLLEGE OF EDUCATION', { align: 'center' })
    doc.fontSize(12).font('Helvetica')
    doc.text('KM 5, Ilorin-Jebba Road, Ilorin, Kwara State', { align: 'center' })
    doc.text('Email: info@turathcollege.edu.ng | Phone: +234 803 XXX XXXX', { align: 'center' })
    doc.moveDown()

    // Receipt Title
    doc.fontSize(16).font('Helvetica-Bold')
    doc.text('FEE PAYMENT RECEIPT', { align: 'center' })
    doc.moveDown()

    // Receipt Box
    doc.rect(50, doc.y, 495, 100).stroke()
    const boxY = doc.y + 10

    doc.fontSize(10).font('Helvetica-Bold')
    doc.text(`Receipt No: TCE/REC/${new Date().getFullYear()}/${fees[0].id.slice(-6).toUpperCase()}`, 60, boxY)
    doc.text(`Date: ${fees[0].paidAt ? new Date(fees[0].paidAt).toLocaleDateString() : new Date().toLocaleDateString()}`, 350, boxY)

    doc.font('Helvetica')
    doc.text(`Student Name: ${student.fullName}`, 60, boxY + 20)
    doc.text(`Matric Number: ${student.matricNumber || student.applicationNumber}`, 60, boxY + 35)
    doc.text(`Program: ${student.programType} - ${student.course}`, 60, boxY + 50)
    doc.text(`Level: ${student.currentLevel || 'N/A'}`, 60, boxY + 65)
    doc.text(`Session: ${fees[0].session}`, 350, boxY + 20)
    doc.text(`Semester: ${fees[0].semester || 'N/A'}`, 350, boxY + 35)

    doc.y = boxY + 115

    // Fee Details Table
    doc.fontSize(12).font('Helvetica-Bold')
    doc.text('PAYMENT DETAILS', { underline: true })
    doc.moveDown()

    // Table Header
    const tableTop = doc.y
    const itemX = 60
    const descX = 120
    const sessionX = 280
    const amountX = 400
    const statusX = 480

    doc.fontSize(9).font('Helvetica-Bold')
    doc.text('S/N', itemX, tableTop)
    doc.text('Description', descX, tableTop)
    doc.text('Session', sessionX, tableTop)
    doc.text('Amount (₦)', amountX, tableTop)
    doc.text('Status', statusX, tableTop)

    doc.moveTo(50, tableTop + 15).lineTo(545, tableTop + 15).stroke()

    // Table Content
    doc.font('Helvetica')
    let rowY = tableTop + 25
    let totalAmount = 0
    let serial = 1

    for (const fee of fees) {
      if (rowY > 700) {
        doc.addPage()
        rowY = 50
      }

      doc.fontSize(9)
      doc.text(serial.toString(), itemX, rowY)
      doc.text(fee.feeName.substring(0, 35), descX, rowY)
      doc.text(fee.session, sessionX, rowY)
      doc.text(fee.amountPaid.toLocaleString(), amountX, rowY)
      doc.text('PAID', statusX, rowY)

      totalAmount += fee.amountPaid
      rowY += 20
      serial++
    }

    // Total Line
    doc.moveTo(50, rowY).lineTo(545, rowY).stroke()
    rowY += 10

    doc.fontSize(10).font('Helvetica-Bold')
    doc.text('TOTAL PAID:', sessionX, rowY)
    doc.text(`₦${totalAmount.toLocaleString()}`, amountX, rowY)

    // Footer
    rowY += 40
    doc.fontSize(8).font('Helvetica')
    doc.text('This is a computer generated receipt and does not require signature.', { align: 'center' })
    doc.text('For queries, please contact the Bursary Department.', { align: 'center' })
    doc.moveDown()
    doc.text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' })

    // Finalize PDF
    doc.end()

    const pdfBuffer = await pdfPromise

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="fee_receipt_${student.matricNumber || student.applicationNumber}.pdf"`
      }
    })

  } catch (error) {
    console.error('Error generating receipt:', error)
    return NextResponse.json(
      { error: 'Failed to generate receipt' },
      { status: 500 }
    )
  }
}
