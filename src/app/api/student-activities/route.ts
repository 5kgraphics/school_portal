import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch student activities
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get('studentId')
    const limit = parseInt(searchParams.get('limit') || '10')
    const activityType = searchParams.get('type')

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID required' }, { status: 400 })
    }

    const where: any = { studentId }
    if (activityType) {
      where.activityType = activityType
    }

    const activities = await db.studentActivity.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    return NextResponse.json({ activities })
  } catch (error) {
    console.error('Error fetching activities:', error)
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 })
  }
}

// POST - Create a new activity log
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { studentId, activityType, title, description, relatedId, relatedType } = data

    if (!studentId || !activityType || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const activity = await db.studentActivity.create({
      data: {
        studentId,
        activityType,
        title,
        description,
        relatedId,
        relatedType
      }
    })

    return NextResponse.json({ success: true, activity })
  } catch (error) {
    console.error('Error creating activity:', error)
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 })
  }
}
