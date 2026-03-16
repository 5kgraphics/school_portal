import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { GradingStrategyFactory, ProgramType } from '@/lib/program-config'
import {
  apiSuccess,
  apiError,
  apiNotFound,
} from '@/lib/errors/api-utils'
import {
  ValidationError,
  StudentNotFoundError,
  DuplicateEntryError,
  ErrorFactory,
} from '@/lib/errors/index'
import { logInfo, logError } from '@/lib/errors/logger'

// GET - Fetch results with program-specific grading
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get('studentId')
    const session = searchParams.get('session')
    const semester = searchParams.get('semester')

    if (!studentId) {
      throw new ValidationError('Student ID is required')
    }

    // Get student with program type
    const student = await db.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        fullName: true,
        matricNumber: true,
        applicationNumber: true,
        course: true,
        programType: true,
        currentLevel: true
      }
    })

    if (!student) {
      throw new StudentNotFoundError(studentId)
    }

    const programType = (student.programType as ProgramType) || 'NCE'

    const whereClause: Record<string, unknown> = { studentId }
    if (session) whereClause.session = session
    if (semester) whereClause.semester = semester

    const results = await db.result.findMany({
      where: whereClause,
      orderBy: [
        { session: 'desc' },
        { semester: 'asc' },
        { courseCode: 'asc' }
      ]
    })

    // Get grading strategy for this program
    const gradingStrategy = GradingStrategyFactory.getStrategy(programType)
    const gradingScale = gradingStrategy.getGradingScale()

    // Calculate GPA for each semester using program-specific grading
    const semesterStats: Record<string, { 
      results: typeof results; 
      gpa: number; 
      totalUnits: number;
      totalPoints: number;
      passedCourses: number;
      failedCourses: number;
    }> = {}
    
    results.forEach((result) => {
      const key = `${result.session}-${result.semester}`
      if (!semesterStats[key]) {
        semesterStats[key] = { 
          results: [], 
          gpa: 0, 
          totalUnits: 0,
          totalPoints: 0,
          passedCourses: 0,
          failedCourses: 0
        }
      }
      semesterStats[key].results.push(result)
    })

    // Calculate GPA for each semester
    Object.keys(semesterStats).forEach((key) => {
      const semesterResults = semesterStats[key].results
      const totalUnits = semesterResults.reduce((sum, r) => sum + r.creditUnit, 0)
      
      // Use program-specific grading for GPA calculation
      const gpaResults = semesterResults.map(r => ({
        score: r.score,
        creditUnit: r.creditUnit
      }))
      
      const gpa = gradingStrategy.calculateGPA(gpaResults)
      const totalPoints = semesterResults.reduce((sum, r) => sum + (r.creditUnit * r.gradePoint), 0)
      
      // Count passed/failed courses
      const passMark = gradingStrategy.getPassMark()
      const passedCourses = semesterResults.filter(r => r.score >= passMark).length
      const failedCourses = semesterResults.filter(r => r.score < passMark).length
      
      semesterStats[key].gpa = gpa
      semesterStats[key].totalUnits = totalUnits
      semesterStats[key].totalPoints = totalPoints
      semesterStats[key].passedCourses = passedCourses
      semesterStats[key].failedCourses = failedCourses
    })

    // Calculate CGPA
    const allResults = results.map(r => ({
      score: r.score,
      creditUnit: r.creditUnit
    }))
    const cgpa = gradingStrategy.calculateGPA(allResults)
    const classification = gradingStrategy.getCGPAClassification(cgpa)
    const totalCreditUnits = results.reduce((sum, r) => sum + r.creditUnit, 0)

    logInfo('Results fetched successfully', { studentId, resultCount: results.length })

    return apiSuccess({
      student: {
        ...student,
        programConfig: {
          type: programType,
          gradingStandard: programType === 'NCE' ? 'NCCE' : programType === 'DIPLOMA' ? 'NBTE' : 'NUC',
          passMark: gradingStrategy.getPassMark()
        }
      },
      results,
      semesterStats,
      summary: {
        cgpa,
        classification,
        totalCreditUnits,
        totalCourses: results.length,
        gradingScale
      },
      totalResults: results.length
    })

  } catch (error) {
    logError('Error fetching results', { error })
    
    if (error instanceof ValidationError || error instanceof StudentNotFoundError) {
      return apiError(error)
    }
    
    return apiError(ErrorFactory.fromUnknown(error))
  }
}

// POST - Add new result with program-specific grading
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      studentId,
      session,
      semester,
      level,
      courseCode,
      courseTitle,
      creditUnit,
      score,
      uploadedBy,
      courseCategory
    } = body

    // Validate required fields
    if (!studentId || !session || !semester || !level || !courseCode || !courseTitle || !creditUnit || score === undefined) {
      throw new ValidationError('All fields are required', {
        missing: [!studentId && 'studentId', !session && 'session', !semester && 'semester', 
                  !level && 'level', !courseCode && 'courseCode', !courseTitle && 'courseTitle',
                  !creditUnit && 'creditUnit', score === undefined && 'score'].filter(Boolean)
      })
    }

    // Validate score range
    if (score < 0 || score > 100) {
      throw new ValidationError('Score must be between 0 and 100', { score })
    }

    // Check if student exists and get program type
    const student = await db.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        fullName: true,
        matricNumber: true,
        applicationNumber: true,
        programType: true,
        currentLevel: true
      }
    })

    if (!student) {
      throw new StudentNotFoundError(studentId)
    }

    // Get program type for grading
    const programType = (student.programType as ProgramType) || 'NCE'

    // Check for duplicate result
    const existingResult = await db.result.findFirst({
      where: {
        studentId,
        session,
        semester,
        courseCode
      }
    })

    if (existingResult) {
      throw new DuplicateEntryError('Result', 'courseCode', `${courseCode} for ${session} ${semester}`)
    }

    // Calculate grade using program-specific grading
    const { grade, gradePoint, remarks } = GradingStrategyFactory.calculateGrade(programType, score)
    const passMark = GradingStrategyFactory.getPassMark(programType)
    const isPassed = score >= passMark

    // Create result
    const result = await db.result.create({
      data: {
        studentId,
        session,
        semester,
        level,
        courseCode: courseCode.toUpperCase(),
        courseTitle,
        creditUnit: parseInt(creditUnit),
        score: parseInt(score),
        grade,
        gradePoint,
        remarks,
        uploadedBy: uploadedBy || 'system',
        programType
      },
      include: {
        student: {
          select: {
            fullName: true,
            matricNumber: true,
            applicationNumber: true,
            programType: true
          }
        }
      }
    })

    logInfo('Result added successfully', { 
      studentId, 
      courseCode, 
      score, 
      grade,
      programType 
    })

    return apiSuccess({
      message: 'Result added successfully',
      result,
      grading: {
        programType,
        passMark,
        isPassed,
        gradingScale: GradingStrategyFactory.getGradingScale(programType)
      }
    }, 201)

  } catch (error) {
    logError('Error adding result', { error })
    
    if (error instanceof ValidationError || 
        error instanceof StudentNotFoundError || 
        error instanceof DuplicateEntryError) {
      return apiError(error)
    }
    
    return apiError(ErrorFactory.fromUnknown(error))
  }
}

// PUT - Update result with program-specific grading
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { resultId, score, creditUnit, courseCode, courseTitle } = body

    if (!resultId) {
      throw new ValidationError('Result ID is required')
    }

    // Check if result exists
    const existingResult = await db.result.findUnique({
      where: { id: resultId },
      include: {
        student: {
          select: {
            programType: true
          }
        }
      }
    })

    if (!existingResult) {
      return apiNotFound('Result', resultId)
    }

    // Get program type for grading
    const programType = (existingResult.student.programType as ProgramType) || 
                        (existingResult.programType as ProgramType) || 
                        'NCE'

    // Calculate new grade if score is updated
    let updateData: Record<string, unknown> = {}
    
    if (score !== undefined) {
      if (score < 0 || score > 100) {
        throw new ValidationError('Score must be between 0 and 100')
      }
      const { grade, gradePoint, remarks } = GradingStrategyFactory.calculateGrade(programType, score)
      updateData = { score, grade, gradePoint, remarks }
    }

    if (creditUnit !== undefined) {
      updateData.creditUnit = parseInt(creditUnit)
    }

    if (courseCode !== undefined) {
      updateData.courseCode = courseCode.toUpperCase()
    }

    if (courseTitle !== undefined) {
      updateData.courseTitle = courseTitle
    }

    const result = await db.result.update({
      where: { id: resultId },
      data: updateData,
      include: {
        student: {
          select: {
            fullName: true,
            matricNumber: true,
            programType: true
          }
        }
      }
    })

    logInfo('Result updated successfully', { resultId, updateData })

    return apiSuccess({
      message: 'Result updated successfully',
      result,
      grading: {
        programType,
        gradingScale: GradingStrategyFactory.getGradingScale(programType)
      }
    })

  } catch (error) {
    logError('Error updating result', { error })
    return apiError(ErrorFactory.fromUnknown(error))
  }
}

// DELETE - Delete result
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { resultId } = body

    if (!resultId) {
      throw new ValidationError('Result ID is required')
    }

    // Check if result exists
    const result = await db.result.findUnique({
      where: { id: resultId }
    })

    if (!result) {
      return apiNotFound('Result', resultId)
    }

    await db.result.delete({
      where: { id: resultId }
    })

    logInfo('Result deleted successfully', { resultId })

    return apiSuccess({
      message: 'Result deleted successfully'
    })

  } catch (error) {
    logError('Error deleting result', { error })
    return apiError(ErrorFactory.fromUnknown(error))
  }
}
