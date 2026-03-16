import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { 
  canProgressToNextLevel, 
  progressToNextLevel,
  getNextSemester,
  getAcademicProgress,
  isValidNCELevel,
  NCE_LEVEL_ORDER,
  ENTRY_LEVEL,
  FINAL_LEVEL
} from '@/lib/auth'

// ==========================================
// NCE Level Progression API
// Manages student progression: NCE I → NCE II → NCE III
// ==========================================

// GET - Get progression status for a student
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')

    if (!studentId) {
      return NextResponse.json(
        { error: 'Student ID is required' },
        { status: 400 }
      )
    }

    const student = await db.student.findUnique({
      where: { id: studentId },
      include: {
        levelProgressions: {
          orderBy: { createdAt: 'desc' }
        },
        registrations: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    // Calculate progression status
    const progressionCheck = canProgressToNextLevel(
      student.currentLevel || ENTRY_LEVEL,
      student.currentSemester || '1st Semester'
    )

    const academicProgress = getAcademicProgress(
      student.currentLevel || ENTRY_LEVEL,
      student.currentSemester || '1st Semester'
    )

    return NextResponse.json({
      student: {
        id: student.id,
        fullName: student.fullName,
        applicationNumber: student.applicationNumber,
        matricNumber: student.matricNumber,
        currentLevel: student.currentLevel,
        currentSemester: student.currentSemester,
        currentSession: student.currentSession,
        admissionSession: student.admissionSession,
        completedSemesters: student.completedSemesters,
        status: student.status
      },
      progression: {
        canProgress: progressionCheck.canProgress,
        reason: progressionCheck.reason,
        nextLevel: progressionCheck.nextLevel,
        isFinalYear: student.currentLevel === FINAL_LEVEL,
        isEntryLevel: student.currentLevel === ENTRY_LEVEL
      },
      academicProgress,
      levelHistory: student.levelProgressions,
      recentRegistrations: student.registrations
    })

  } catch (error) {
    console.error('Error fetching progression status:', error)
    return NextResponse.json(
      { error: 'Failed to fetch progression status' },
      { status: 500 }
    )
  }
}

// POST - Promote student to next level or advance semester
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentId, action, promotedBy } = body

    if (!studentId || !action) {
      return NextResponse.json(
        { error: 'Student ID and action are required' },
        { status: 400 }
      )
    }

    // Validate action
    if (!['advance_semester', 'promote_level'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Use "advance_semester" or "promote_level"' },
        { status: 400 }
      )
    }

    const student = await db.student.findUnique({
      where: { id: studentId }
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    if (student.status !== 'approved') {
      return NextResponse.json(
        { error: 'Student must be approved before progression' },
        { status: 400 }
      )
    }

    const currentLevel = student.currentLevel || ENTRY_LEVEL
    const currentSemester = student.currentSemester || '1st Semester'

    // Handle level promotion
    if (action === 'promote_level') {
      const progressionCheck = canProgressToNextLevel(currentLevel, currentSemester)
      
      if (!progressionCheck.canProgress) {
        return NextResponse.json(
          { error: progressionCheck.reason },
          { status: 400 }
        )
      }

      const progression = progressToNextLevel(currentLevel)
      
      if (!progression.success) {
        return NextResponse.json(
          { error: progression.message },
          { status: 400 }
        )
      }

      // Use transaction to update student and create history
      const result = await db.$transaction(async (tx) => {
        // Update student
        const updatedStudent = await tx.student.update({
          where: { id: studentId },
          data: {
            currentLevel: progression.newLevel,
            currentSemester: progression.newSemester,
            completedSemesters: student.completedSemesters + 1
          }
        })

        // Create progression history
        const historyEntry = await tx.levelProgression.create({
          data: {
            studentId,
            previousLevel: currentLevel,
            newLevel: progression.newLevel,
            previousSemester: currentSemester,
            session: student.currentSession || '2024/2025',
            promotedBy
          }
        })

        return { updatedStudent, historyEntry }
      })

      return NextResponse.json({
        message: `Student promoted from ${currentLevel} to ${progression.newLevel}`,
        previousLevel: currentLevel,
        newLevel: progression.newLevel,
        newSemester: progression.newSemester,
        student: result.updatedStudent,
        historyEntry: result.historyEntry
      })
    }

    // Handle semester advancement
    if (action === 'advance_semester') {
      const nextSem = getNextSemester(currentLevel, currentSemester)
      
      // If level change is needed, require explicit promote_level action
      if (nextSem.isLevelChange) {
        return NextResponse.json({
          error: 'Semester advancement would result in level change. Use "promote_level" action instead.',
          currentLevel,
          currentSemester,
          wouldChangeTo: {
            level: nextSem.newLevel,
            semester: nextSem.newSemester
          }
        }, { status: 400 })
      }

      const updatedStudent = await db.student.update({
        where: { id: studentId },
        data: {
          currentSemester: nextSem.newSemester,
          completedSemesters: student.completedSemesters + 1
        }
      })

      return NextResponse.json({
        message: `Semester advanced from ${currentSemester} to ${nextSem.newSemester}`,
        level: currentLevel,
        previousSemester: currentSemester,
        newSemester: nextSem.newSemester,
        student: updatedStudent
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

  } catch (error) {
    console.error('Error processing progression:', error)
    return NextResponse.json(
      { error: 'Failed to process progression' },
      { status: 500 }
    )
  }
}

// PUT - Batch promote multiple students
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { studentIds, action, promotedBy } = body

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json(
        { error: 'Array of student IDs is required' },
        { status: 400 }
      )
    }

    if (!action || !['advance_semester', 'promote_level'].includes(action)) {
      return NextResponse.json(
        { error: 'Valid action is required (advance_semester or promote_level)' },
        { status: 400 }
      )
    }

    // Get all students
    const students = await db.student.findMany({
      where: { 
        id: { in: studentIds },
        status: 'approved'
      }
    })

    if (students.length === 0) {
      return NextResponse.json(
        { error: 'No approved students found with provided IDs' },
        { status: 404 }
      )
    }

    const results = {
      success: [] as Array<{ id: string; name: string; from: string; to: string }>,
      failed: [] as Array<{ id: string; name: string; reason: string }>
    }

    for (const student of students) {
      const currentLevel = student.currentLevel || ENTRY_LEVEL
      const currentSemester = student.currentSemester || '1st Semester'

      if (action === 'promote_level') {
        const check = canProgressToNextLevel(currentLevel, currentSemester)
        
        if (check.canProgress && check.nextLevel) {
          try {
            await db.$transaction(async (tx) => {
              await tx.student.update({
                where: { id: student.id },
                data: {
                  currentLevel: check.nextLevel,
                  currentSemester: '1st Semester',
                  completedSemesters: student.completedSemesters + 1
                }
              })

              await tx.levelProgression.create({
                data: {
                  studentId: student.id,
                  previousLevel: currentLevel,
                  newLevel: check.nextLevel!,
                  previousSemester: currentSemester,
                  session: student.currentSession || '2024/2025',
                  promotedBy
                }
              })
            })

            results.success.push({
              id: student.id,
              name: student.fullName,
              from: `${currentLevel} ${currentSemester}`,
              to: `${check.nextLevel} 1st Semester`
            })
          } catch {
            results.failed.push({
              id: student.id,
              name: student.fullName,
              reason: 'Database error during promotion'
            })
          }
        } else {
          results.failed.push({
            id: student.id,
            name: student.fullName,
            reason: check.reason
          })
        }
      } else if (action === 'advance_semester') {
        const nextSem = getNextSemester(currentLevel, currentSemester)
        
        if (!nextSem.isLevelChange) {
          try {
            await db.student.update({
              where: { id: student.id },
              data: {
                currentSemester: nextSem.newSemester,
                completedSemesters: student.completedSemesters + 1
              }
            })

            results.success.push({
              id: student.id,
              name: student.fullName,
              from: `${currentLevel} ${currentSemester}`,
              to: `${currentLevel} ${nextSem.newSemester}`
            })
          } catch {
            results.failed.push({
              id: student.id,
              name: student.fullName,
              reason: 'Database error during semester advancement'
            })
          }
        } else {
          results.failed.push({
            id: student.id,
            name: student.fullName,
            reason: 'Requires level promotion, not just semester advancement'
          })
        }
      }
    }

    return NextResponse.json({
      message: `Processed ${studentIds.length} students`,
      successful: results.success.length,
      failed: results.failed.length,
      results
    })

  } catch (error) {
    console.error('Error batch processing progression:', error)
    return NextResponse.json(
      { error: 'Failed to batch process progression' },
      { status: 500 }
    )
  }
}
