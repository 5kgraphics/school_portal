import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, studentId } = body

    const updateData: Record<string, unknown> = { status }
    if (status === 'paid') {
      updateData.paymentDate = new Date()
    }

    const payment = await db.payment.update({
      where: { id },
      data: updateData
    })

    // If payment is for application fee and is paid, we could approve the student
    if (status === 'paid' && payment.purpose === 'application_fee' && studentId) {
      // Auto approve after payment (you might want to keep this manual)
      // await db.student.update({
      //   where: { id: studentId },
      //   data: { status: 'approved' }
      // })
    }

    return NextResponse.json({
      message: 'Payment updated successfully',
      payment
    })
  } catch (error) {
    console.error('Update payment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
