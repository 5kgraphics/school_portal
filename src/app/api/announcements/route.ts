import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch announcements
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // draft, published, archived, all
    const type = searchParams.get('type') // announcement, news, important_notice
    const target = searchParams.get('target') // all, students, public
    const limit = searchParams.get('limit')
    
    const whereClause: any = {}
    
    if (status && status !== 'all') {
      whereClause.status = status
    }
    
    if (type && type !== 'all') {
      whereClause.type = type
    }
    
    if (target) {
      whereClause.targetAudience = { in: [target, 'all'] }
    }
    
    // Filter out expired announcements
    if (status === 'published' || !status) {
      whereClause.OR = [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ]
    }

    let query: any = {
      where: whereClause,
      orderBy: [
        { isPinned: 'desc' },
        { publishedAt: 'desc' },
        { createdAt: 'desc' }
      ]
    }
    
    if (limit) {
      query.take = parseInt(limit)
    }

    const announcements = await db.announcement.findMany(query)

    return NextResponse.json({ announcements })
  } catch (error) {
    console.error('Fetch announcements error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new announcement
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      title,
      content,
      type = 'announcement',
      priority = 'normal',
      targetAudience = 'all',
      showOnHomepage = true,
      showOnStudentPortal = true,
      isPinned = false,
      status = 'draft',
      authorId,
      authorName,
      expiresAt
    } = body

    if (!title || !content || !authorId || !authorName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const announcement = await db.announcement.create({
      data: {
        title,
        content,
        type,
        priority,
        targetAudience,
        showOnHomepage,
        showOnStudentPortal,
        isPinned,
        status,
        authorId,
        authorName,
        publishedAt: status === 'published' ? new Date() : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null
      }
    })

    return NextResponse.json({
      message: 'Announcement created successfully',
      announcement
    })
  } catch (error) {
    console.error('Create announcement error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update announcement
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, ...data } = body

    if (!id) {
      return NextResponse.json({ error: 'Announcement ID is required' }, { status: 400 })
    }

    // If publishing, set publishedAt
    if (data.status === 'published' && !data.publishedAt) {
      data.publishedAt = new Date()
    }

    // Handle date conversion
    if (data.expiresAt) {
      data.expiresAt = new Date(data.expiresAt)
    }

    const announcement = await db.announcement.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      message: 'Announcement updated successfully',
      announcement
    })
  } catch (error) {
    console.error('Update announcement error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Delete announcement
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Announcement ID is required' }, { status: 400 })
    }

    await db.announcement.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Announcement deleted successfully' })
  } catch (error) {
    console.error('Delete announcement error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
