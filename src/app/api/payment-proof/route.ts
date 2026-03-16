import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch payment proofs (for student or admin)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get('studentId')
    const status = searchParams.get('status')
    const adminView = searchParams.get('adminView') === 'true'

    if (adminView) {
      // Admin view - get all proofs with filtering
      const where: any = {}
      if (status && status !== 'all') {
        where.status = status
      }

      const proofs = await db.paymentProof.findMany({
        where,
        include: {
          student: {
            select: {
              id: true,
              fullName: true,
              applicationNumber: true,
              matricNumber: true,
              email: true,
              phone: true,
              course: true,
              programType: true
            }
          }
        },
        orderBy: { uploadedAt: 'desc' }
      })

      // Get statistics
      const statistics = {
        total: await db.paymentProof.count(),
        pending: await db.paymentProof.count({ where: { status: 'pending' } }),
        approved: await db.paymentProof.count({ where: { status: 'approved' } }),
        rejected: await db.paymentProof.count({ where: { status: 'rejected' } }),
        totalAmount: await db.paymentProof.aggregate({
          _sum: { amount: true }
        }).then(r => r._sum.amount || 0),
        pendingAmount: await db.paymentProof.aggregate({
          where: { status: 'pending' },
          _sum: { amount: true }
        }).then(r => r._sum.amount || 0),
        approvedAmount: await db.paymentProof.aggregate({
          where: { status: 'approved' },
          _sum: { amount: true }
        }).then(r => r._sum.amount || 0)
      }

      return NextResponse.json({ proofs, statistics })
    }

    // Student view - get their own proofs
    if (!studentId) {
      return NextResponse.json({ error: 'Student ID required' }, { status: 400 })
    }

    const proofs = await db.paymentProof.findMany({
      where: { studentId },
      orderBy: { uploadedAt: 'desc' }
    })

    // Get pending count for badge
    const pendingCount = await db.paymentProof.count({
      where: { studentId, status: 'pending' }
    })

    return NextResponse.json({ proofs, pendingCount })
  } catch (error) {
    console.error('Error fetching payment proofs:', error)
    return NextResponse.json({ error: 'Failed to fetch payment proofs' }, { status: 500 })
  }
}

// POST - Upload payment proof
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const {
      studentId,
      paymentId,
      paymentPurpose,
      amount,
      proofType,
      proofUrl,
      fileName,
      fileSize,
      bankName,
      accountNumber,
      accountName,
      transactionRef,
      paymentDate
    } = data

    if (!studentId || !paymentPurpose || !amount || !proofUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify student exists
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Create payment proof record
    const proof = await db.paymentProof.create({
      data: {
        studentId,
        paymentId,
        paymentPurpose,
        amount: parseFloat(amount),
        proofType: proofType || 'bank_transfer',
        proofUrl,
        fileName,
        fileSize,
        bankName,
        accountNumber,
        accountName,
        transactionRef,
        paymentDate: paymentDate ? new Date(paymentDate) : null,
        status: 'pending'
      }
    })

    // Create notification for admin
    await db.studentNotification.create({
      data: {
        studentId,
        type: 'payment_proof',
        title: 'Payment Proof Uploaded',
        message: `You have uploaded a payment proof for ${paymentPurpose} - ₦${parseFloat(amount).toLocaleString()}`
      }
    })

    // Log activity
    await db.studentActivity.create({
      data: {
        studentId,
        activityType: 'payment_proof_upload',
        title: 'Payment Proof Uploaded',
        description: `Uploaded proof for ${paymentPurpose} - ₦${parseFloat(amount).toLocaleString()}`,
        relatedId: proof.id,
        relatedType: 'payment_proof'
      }
    })

    return NextResponse.json({ success: true, proof })
  } catch (error) {
    console.error('Error uploading payment proof:', error)
    return NextResponse.json({ error: 'Failed to upload payment proof' }, { status: 500 })
  }
}

// PUT - Update payment proof status (admin)
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json()
    const { proofId, status, reviewedBy, rejectionReason, adminNotes } = data

    if (!proofId || !status || !reviewedBy) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const proof = await db.paymentProof.findUnique({
      where: { id: proofId },
      include: { student: true }
    })

    if (!proof) {
      return NextResponse.json({ error: 'Payment proof not found' }, { status: 404 })
    }

    // Update proof status
    const updatedProof = await db.paymentProof.update({
      where: { id: proofId },
      data: {
        status,
        reviewedBy,
        reviewedAt: new Date(),
        rejectionReason: status === 'rejected' ? rejectionReason : null,
        adminNotes
      }
    })

    // If approved, update related payment status if linked
    if (status === 'approved' && proof.paymentId) {
      await db.payment.update({
        where: { id: proof.paymentId },
        data: {
          status: 'paid',
          paymentDate: new Date()
        }
      })
    }

    // Create notification for student
    await db.studentNotification.create({
      data: {
        studentId: proof.studentId,
        type: 'payment',
        title: status === 'approved' ? 'Payment Proof Approved' : 'Payment Proof Rejected',
        message: status === 'approved' 
          ? `Your payment proof for ${proof.paymentPurpose} has been approved.`
          : `Your payment proof for ${proof.paymentPurpose} was rejected. ${rejectionReason || ''}`,
        relatedId: proof.id,
        relatedType: 'payment_proof'
      }
    })

    // Log activity
    await db.studentActivity.create({
      data: {
        studentId: proof.studentId,
        activityType: status === 'approved' ? 'payment_approved' : 'payment_rejected',
        title: status === 'approved' ? 'Payment Proof Approved' : 'Payment Proof Rejected',
        description: `Payment proof for ${proof.paymentPurpose} was ${status}`,
        relatedId: proof.id,
        relatedType: 'payment_proof'
      }
    })

    return NextResponse.json({ success: true, proof: updatedProof })
  } catch (error) {
    console.error('Error updating payment proof:', error)
    return NextResponse.json({ error: 'Failed to update payment proof' }, { status: 500 })
  }
}
