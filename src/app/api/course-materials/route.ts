import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET: Fetch course materials
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get('courseId')
    const programType = searchParams.get('programType')
    const level = searchParams.get('level')
    const semester = searchParams.get('semester')
    const materialType = searchParams.get('materialType')
    const studentId = searchParams.get('studentId')

    // For students - get materials for their registered courses
    if (studentId) {
      const student = await db.student.findUnique({
        where: { id: studentId },
        include: {
          courseRegistrations: {
            where: { status: 'registered' },
            include: {
              course: {
                include: {
                  materials: {
                    where: { 
                      status: 'active',
                      isPublished: true 
                    },
                    orderBy: { createdAt: 'desc' }
                  }
                }
              }
            }
          }
        }
      })

      if (!student) {
        return NextResponse.json({ error: 'Student not found' }, { status: 404 })
      }

      // Group materials by course
      const materialsByCourse = student.courseRegistrations.map(reg => ({
        course: {
          id: reg.course.id,
          code: reg.course.code,
          title: reg.course.title,
          creditUnit: reg.course.creditUnit
        },
        materials: reg.course.materials
      }))

      // All materials flat list
      const allMaterials = student.courseRegistrations.flatMap(reg => 
        reg.course.materials.map(mat => ({
          ...mat,
          course: {
            id: reg.course.id,
            code: reg.course.code,
            title: reg.course.title
          }
        }))
      )

      return NextResponse.json({
        materialsByCourse,
        allMaterials,
        total: allMaterials.length
      })
    }

    // Admin view - all materials with filtering
    const where: Record<string, unknown> = {}
    
    if (courseId) where.courseId = courseId
    if (materialType) where.materialType = materialType
    
    // Build course relation filter if needed
    const courseFilter: Record<string, unknown> = {}
    if (programType) courseFilter.program = { type: programType }
    if (level) courseFilter.level = level
    if (semester) courseFilter.semester = semester
    if (Object.keys(courseFilter).length > 0) {
      where.course = courseFilter
    }

    const materials = await db.courseMaterial.findMany({
      where,
      include: {
        course: {
          select: {
            id: true,
            code: true,
            title: true,
            creditUnit: true,
            level: true,
            semester: true,
            program: {
              select: {
                id: true,
                type: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Statistics
    const totalMaterials = await db.courseMaterial.count()
    const activeMaterials = await db.courseMaterial.count({ where: { status: 'active' } })
    const documents = await db.courseMaterial.count({ where: { materialType: 'document' } })
    const videos = await db.courseMaterial.count({ where: { materialType: 'video' } })
    const links = await db.courseMaterial.count({ where: { materialType: 'link' } })
    const totalDownloads = await db.courseMaterial.aggregate({
      _sum: { downloadCount: true }
    })

    return NextResponse.json({
      materials,
      statistics: {
        total: totalMaterials,
        active: activeMaterials,
        documents,
        videos,
        links,
        totalDownloads: totalDownloads._sum.downloadCount || 0
      }
    })
  } catch (error) {
    console.error('Course materials API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST: Upload new course material
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      courseId,
      title,
      description,
      materialType,
      fileUrl,
      fileName,
      fileSize,
      externalUrl,
      weekNumber,
      topic,
      uploadedBy,
      uploaderName
    } = body

    if (!courseId || !title || !uploadedBy) {
      return NextResponse.json({ 
        error: 'Course ID, title, and uploader information are required' 
      }, { status: 400 })
    }

    // Verify course exists
    const course = await db.course.findUnique({
      where: { id: courseId }
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    const material = await db.courseMaterial.create({
      data: {
        courseId,
        title,
        description,
        materialType: materialType || 'document',
        fileUrl,
        fileName,
        fileSize,
        externalUrl,
        weekNumber,
        topic,
        uploadedBy,
        uploaderName,
        status: 'active',
        isPublished: true
      },
      include: {
        course: {
          select: {
            code: true,
            title: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Course material uploaded successfully',
      material
    })
  } catch (error) {
    console.error('Upload course material error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT: Update course material
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { materialId, title, description, materialType, weekNumber, topic, status, isPublished } = body

    if (!materialId) {
      return NextResponse.json({ error: 'Material ID is required' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}
    if (title) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (materialType) updateData.materialType = materialType
    if (weekNumber !== undefined) updateData.weekNumber = weekNumber
    if (topic !== undefined) updateData.topic = topic
    if (status) updateData.status = status
    if (isPublished !== undefined) updateData.isPublished = isPublished

    const updatedMaterial = await db.courseMaterial.update({
      where: { id: materialId },
      data: updateData,
      include: {
        course: {
          select: {
            code: true,
            title: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Course material updated successfully',
      material: updatedMaterial
    })
  } catch (error) {
    console.error('Update course material error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE: Delete course material
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const materialId = searchParams.get('materialId')

    if (!materialId) {
      return NextResponse.json({ error: 'Material ID is required' }, { status: 400 })
    }

    await db.courseMaterial.delete({
      where: { id: materialId }
    })

    return NextResponse.json({
      success: true,
      message: 'Course material deleted successfully'
    })
  } catch (error) {
    console.error('Delete course material error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
