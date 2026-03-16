import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch student photo info
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get('studentId')

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID required' }, { status: 400 })
    }

    const student = await db.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        fullName: true,
        photoUrl: true,
        applicationNumber: true,
        matricNumber: true,
        idCard: {
          select: {
            photoUrl: true,
            status: true
          }
        }
      }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    return NextResponse.json({ student })
  } catch (error) {
    console.error('Error fetching student photo:', error)
    return NextResponse.json({ error: 'Failed to fetch student photo' }, { status: 500 })
  }
}

// POST - Upload student photo
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { studentId, photoUrl } = data

    if (!studentId || !photoUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify student exists
    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Update student photo URL
    const updatedStudent = await db.student.update({
      where: { id: studentId },
      data: { photoUrl }
    })

    // Also update ID card photo if exists
    const existingIdCard = await db.studentIDCard.findUnique({
      where: { studentId }
    })

    if (existingIdCard) {
      await db.studentIDCard.update({
        where: { studentId },
        data: { photoUrl }
      })
    }

    // Log activity
    await db.studentActivity.create({
      data: {
        studentId,
        activityType: 'photo_upload',
        title: 'Profile Photo Updated',
        description: 'Student uploaded a new profile photo'
      }
    })

    return NextResponse.json({ 
      success: true, 
      photoUrl: updatedStudent.photoUrl 
    })
  } catch (error) {
    console.error('Error uploading student photo:', error)
    return NextResponse.json({ error: 'Failed to upload student photo' }, { status: 500 })
  }
}

// DELETE - Remove student photo
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get('studentId')

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID required' }, { status: 400 })
    }

    // Update student photo URL to null
    await db.student.update({
      where: { id: studentId },
      data: { photoUrl: null }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing student photo:', error)
    return NextResponse.json({ error: 'Failed to remove student photo' }, { status: 500 })
  }
}
