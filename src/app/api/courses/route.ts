import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ProgramType, CourseCategory } from '@prisma/client'

// GET /api/courses - Get courses with optional filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const programType = searchParams.get('programType') as ProgramType | null
    const level = searchParams.get('level')
    const semester = searchParams.get('semester')
    const category = searchParams.get('category') as CourseCategory | null
    const search = searchParams.get('search')

    const where: any = { isActive: true }

    if (programType) {
      const program = await db.program.findUnique({
        where: { type: programType }
      })
      if (program) {
        where.OR = [
          { programId: program.id },
          { category: 'COMMON' } // Include common courses
        ]
      }
    }

    if (level) {
      where.level = level
    }

    if (semester) {
      where.semester = semester
    }

    if (category) {
      where.category = category
    }

    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } }
      ]
    }

    const courses = await db.course.findMany({
      where,
      include: {
        program: {
          select: {
            id: true,
            type: true,
            name: true,
            fullName: true
          }
        },
        _count: {
          select: { results: true }
        }
      },
      orderBy: [
        { level: 'asc' },
        { semester: 'asc' },
        { code: 'asc' }
      ]
    })

    return NextResponse.json({
      courses,
      total: courses.length
    })
  } catch (error) {
    console.error('Error fetching courses:', error)
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    )
  }
}

// POST /api/courses - Create a new course
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      code,
      title,
      creditUnit,
      category = 'CORE',
      programType,
      level,
      semester = '1st Semester',
      description
    } = body

    // Validate required fields
    if (!code || !title || !creditUnit || !level) {
      return NextResponse.json(
        { error: 'Missing required fields: code, title, creditUnit, level' },
        { status: 400 }
      )
    }

    // Check if course already exists
    const existingCourse = await db.course.findUnique({
      where: { code }
    })

    if (existingCourse) {
      return NextResponse.json(
        { error: 'Course with this code already exists' },
        { status: 409 }
      )
    }

    // Get program ID if programType is specified
    let programId: string | null = null
    if (programType && programType !== 'COMMON') {
      const program = await db.program.findUnique({
        where: { type: programType }
      })
      programId = program?.id || null
    }

    const course = await db.course.create({
      data: {
        code,
        title,
        creditUnit: parseInt(creditUnit),
        category: category as CourseCategory,
        programId,
        level,
        semester,
        description,
        isActive: true
      },
      include: {
        program: {
          select: {
            id: true,
            type: true,
            name: true,
            fullName: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Course created successfully',
      course
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating course:', error)
    return NextResponse.json(
      { error: 'Failed to create course' },
      { status: 500 }
    )
  }
}

// PUT /api/courses - Update a course
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      )
    }

    // Check if course exists
    const existingCourse = await db.course.findUnique({
      where: { id }
    })

    if (!existingCourse) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      )
    }

    // Prepare update data
    const data: any = {}
    if (updateData.title) data.title = updateData.title
    if (updateData.creditUnit) data.creditUnit = parseInt(updateData.creditUnit)
    if (updateData.category) data.category = updateData.category
    if (updateData.level) data.level = updateData.level
    if (updateData.semester) data.semester = updateData.semester
    if (updateData.description !== undefined) data.description = updateData.description
    if (updateData.isActive !== undefined) data.isActive = updateData.isActive

    // Handle program association
    if (updateData.programType === 'COMMON' || updateData.programType === null) {
      data.programId = null
    } else if (updateData.programType) {
      const program = await db.program.findUnique({
        where: { type: updateData.programType }
      })
      data.programId = program?.id || null
    }

    const course = await db.course.update({
      where: { id },
      data,
      include: {
        program: {
          select: {
            id: true,
            type: true,
            name: true,
            fullName: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Course updated successfully',
      course
    })
  } catch (error) {
    console.error('Error updating course:', error)
    return NextResponse.json(
      { error: 'Failed to update course' },
      { status: 500 }
    )
  }
}

// DELETE /api/courses - Soft delete a course
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      )
    }

    // Check if course has results
    const resultsCount = await db.result.count({
      where: { courseId: id }
    })

    if (resultsCount > 0) {
      // Soft delete - just mark as inactive
      await db.course.update({
        where: { id },
        data: { isActive: false }
      })

      return NextResponse.json({
        message: 'Course deactivated (has associated results)',
        deactivated: true
      })
    }

    // Hard delete if no results
    await db.course.delete({
      where: { id }
    })

    return NextResponse.json({
      message: 'Course deleted successfully',
      deleted: true
    })
  } catch (error) {
    console.error('Error deleting course:', error)
    return NextResponse.json(
      { error: 'Failed to delete course' },
      { status: 500 }
    )
  }
}
