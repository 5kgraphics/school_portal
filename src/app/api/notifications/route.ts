import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch student notifications
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get('studentId')
    const limit = parseInt(searchParams.get('limit') || '10')
    const unreadOnly = searchParams.get('unreadOnly') === 'true'

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID required' }, { status: 400 })
    }

    const where: any = { studentId }
    if (unreadOnly) {
      where.isRead = false
    }

    const notifications = await db.studentNotification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    const unreadCount = await db.studentNotification.count({
      where: { studentId, isRead: false }
    })

    return NextResponse.json({ notifications, unreadCount })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
  }
}

// PUT - Mark notification as read
export async function PUT(request: NextRequest) {
  try {
    const data = await request.json()
    const { notificationId, studentId, markAllRead } = data

    if (markAllRead && studentId) {
      // Mark all notifications as read for a student
      await db.studentNotification.updateMany({
        where: { studentId, isRead: false },
        data: { isRead: true, readAt: new Date() }
      })

      return NextResponse.json({ success: true, message: 'All notifications marked as read' })
    }

    if (!notificationId) {
      return NextResponse.json({ error: 'Notification ID required' }, { status: 400 })
    }

    const notification = await db.studentNotification.update({
      where: { id: notificationId },
      data: { isRead: true, readAt: new Date() }
    })

    return NextResponse.json({ success: true, notification })
  } catch (error) {
    console.error('Error updating notification:', error)
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 })
  }
}

// POST - Create a new notification
export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { studentId, type, title, message, relatedId, relatedType, actionUrl, actionLabel } = data

    if (!studentId || !type || !title || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const notification = await db.studentNotification.create({
      data: {
        studentId,
        type,
        title,
        message,
        relatedId,
        relatedType,
        actionUrl,
        actionLabel
      }
    })

    return NextResponse.json({ success: true, notification })
  } catch (error) {
    console.error('Error creating notification:', error)
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 })
  }
}
