import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET - Fetch attendance records
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const courseId = searchParams.get('courseId')
    const date = searchParams.get('date')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')
    const isAdmin = searchParams.get('admin') === 'true'

    if (studentId && !isAdmin) {
      // Student view - get their own attendance
      const attendance = await prisma.attendance.findMany({
        where: { studentId },
        include: {
          course: {
            select: {
              code: true,
              title: true,
              creditUnit: true
            }
          }
        },
        orderBy: { date: 'desc' }
      })

      // Calculate statistics
      const totalClasses = attendance.length
      const present = attendance.filter(a => a.status === 'present').length
      const absent = attendance.filter(a => a.status === 'absent').length
      const late = attendance.filter(a => a.status === 'late').length
      const excused = attendance.filter(a => a.status === 'excused').length
      const attendanceRate = totalClasses > 0 ? Math.round((present + late) / totalClasses * 100) : 0

      // Group by course
      const courseStats = await prisma.attendance.groupBy({
        by: ['courseId', 'status'],
        where: { studentId },
        _count: { status: true }
      })

      const courseMap = new Map<string, { present: number; absent: number; late: number; excused: number }>()
      courseStats.forEach(stat => {
        const courseIdKey = stat.courseId
        const current = courseMap.get(courseIdKey) || { present: 0, absent: 0, late: 0, excused: 0 }
        current[stat.status as keyof typeof current] = stat._count.status
        courseMap.set(courseIdKey, current)
      })

      // Get course details
      const courses = await prisma.course.findMany({
        where: { id: { in: Array.from(courseMap.keys()) } }
      })

      const courseAttendance = courses.map(course => {
        const stats = courseMap.get(course.id) || { present: 0, absent: 0, late: 0, excused: 0 }
        const total = stats.present + stats.absent + stats.late + stats.excused
        const rate = total > 0 ? Math.round((stats.present + stats.late) / total * 100) : 0
        return {
          courseId: course.id,
          courseCode: course.code,
          courseTitle: course.title,
          ...stats,
          total,
          rate
        }
      })

      return NextResponse.json({
        attendance,
        statistics: {
          totalClasses,
          present,
          absent,
          late,
          excused,
          attendanceRate
        },
        courseAttendance
      })
    }

    // Admin view - get all attendance records with filters
    const whereClause: any = {}
    
    if (courseId) whereClause.courseId = courseId
    if (date) whereClause.date = new Date(date)
    if (studentId) whereClause.studentId = studentId

    const attendance = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            matricNumber: true,
            applicationNumber: true,
            programType: true,
            currentLevel: true
          }
        },
        course: {
          select: {
            code: true,
            title: true
          }
        }
      },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }]
    })

    // Statistics
    const totalRecords = attendance.length
    const present = attendance.filter(a => a.status === 'present').length
    const absent = attendance.filter(a => a.status === 'absent').length
    const late = attendance.filter(a => a.status === 'late').length
    const excused = attendance.filter(a => a.status === 'excused').length

    // Get courses for selection
    const courses = await prisma.course.findMany({
      where: { isActive: true },
      select: { id: true, code: true, title: true, level: true, semester: true },
      orderBy: { code: 'asc' }
    })

    // Get students for selection
    const students = await prisma.student.findMany({
      where: { status: 'approved' },
      select: { 
        id: true, 
        fullName: true, 
        matricNumber: true, 
        applicationNumber: true,
        programType: true,
        currentLevel: true
      },
      orderBy: { fullName: 'asc' }
    })

    // Course-wise attendance summary
    const courseStats = await prisma.attendance.groupBy({
      by: ['courseId', 'status'],
      _count: { status: true }
    })

    const courseMap = new Map<string, { present: number; absent: number; late: number; excused: number }>()
    courseStats.forEach(stat => {
      const current = courseMap.get(stat.courseId) || { present: 0, absent: 0, late: 0, excused: 0 }
      current[stat.status as keyof typeof current] = stat._count.status
      courseMap.set(stat.courseId, current)
    })

    const courseSummary = courses.map(course => {
      const stats = courseMap.get(course.id) || { present: 0, absent: 0, late: 0, excused: 0 }
      const total = stats.present + stats.absent + stats.late + stats.excused
      const rate = total > 0 ? Math.round((stats.present + stats.late) / total * 100) : 0
      return {
        courseId: course.id,
        courseCode: course.code,
        courseTitle: course.title,
        ...stats,
        total,
        rate
      }
    }).filter(c => c.total > 0)

    return NextResponse.json({
      attendance,
      statistics: { totalRecords, present, absent, late, excused },
      courses,
      students,
      courseSummary
    })
  } catch (error) {
    console.error('Error fetching attendance:', error)
    return NextResponse.json({ error: 'Failed to fetch attendance records' }, { status: 500 })
  }
}

// POST - Create attendance record(s)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      courseId, 
      date, 
      records, // Array of { studentId, status, remarks }
      recordedBy,
      recorderName
    } = body

    if (!courseId || !date || !records || !Array.isArray(records)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const attendanceDate = new Date(date)

    // Create attendance records
    const createdRecords: Array<{
      id: string;
      createdAt: Date;
      updatedAt: Date;
      status: string;
      studentId: string;
      remarks: string | null;
      courseId: string;
      date: Date;
      recordedBy: string;
      recorderName: string;
    }> = []
    
    for (const record of records) {
      // Check if attendance already exists for this student/course/date
      const existing = await prisma.attendance.findUnique({
        where: {
          studentId_courseId_date: {
            studentId: record.studentId,
            courseId,
            date: attendanceDate
          }
        }
      })

      if (existing) {
        // Update existing record
        const updated = await prisma.attendance.update({
          where: { id: existing.id },
          data: {
            status: record.status,
            remarks: record.remarks,
            recordedBy,
            recorderName
          }
        })
        createdRecords.push(updated)
      } else {
        // Create new record
        const created = await prisma.attendance.create({
          data: {
            studentId: record.studentId,
            courseId,
            date: attendanceDate,
            status: record.status || 'present',
            remarks: record.remarks,
            recordedBy,
            recorderName
          }
        })
        createdRecords.push(created)
      }
    }

    return NextResponse.json({
      message: `Recorded attendance for ${createdRecords.length} students`,
      records: createdRecords
    })
  } catch (error) {
    console.error('Error creating attendance:', error)
    return NextResponse.json({ error: 'Failed to create attendance records' }, { status: 500 })
  }
}

// PUT - Update single attendance record
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, status, remarks } = body

    if (!id) {
      return NextResponse.json({ error: 'Attendance ID is required' }, { status: 400 })
    }

    const updated = await prisma.attendance.update({
      where: { id },
      data: { status, remarks }
    })

    return NextResponse.json({
      message: 'Attendance updated successfully',
      record: updated
    })
  } catch (error) {
    console.error('Error updating attendance:', error)
    return NextResponse.json({ error: 'Failed to update attendance record' }, { status: 500 })
  }
}

// DELETE - Delete attendance record
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Attendance ID is required' }, { status: 400 })
    }

    await prisma.attendance.delete({ where: { id } })

    return NextResponse.json({ message: 'Attendance record deleted successfully' })
  } catch (error) {
    console.error('Error deleting attendance:', error)
    return NextResponse.json({ error: 'Failed to delete attendance record' }, { status: 500 })
  }
}
