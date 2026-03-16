import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import * as XLSX from 'xlsx'

// Helper function to calculate grade and grade point
function calculateGrade(score: number): { grade: string; gradePoint: number; remarks: string } {
  if (score >= 70) return { grade: 'A', gradePoint: 5.0, remarks: 'Excellent' }
  if (score >= 60) return { grade: 'B', gradePoint: 4.0, remarks: 'Very Good' }
  if (score >= 50) return { grade: 'C', gradePoint: 3.0, remarks: 'Good' }
  if (score >= 45) return { grade: 'D', gradePoint: 2.0, remarks: 'Pass' }
  if (score >= 40) return { grade: 'E', gradePoint: 1.0, remarks: 'Weak Pass' }
  return { grade: 'F', gradePoint: 0.0, remarks: 'Fail' }
}

// Helper function to find student by matric or application number
async function findStudent(identifier: string) {
  return await db.student.findFirst({
    where: {
      OR: [
        { matricNumber: identifier },
        { applicationNumber: identifier }
      ]
    }
  })
}

// POST - Upload results from Excel/CSV
export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const session = formData.get('session') as string
    const semester = formData.get('semester') as string
    const level = formData.get('level') as string
    const adminId = formData.get('adminId') as string
    const adminName = formData.get('adminName') as string

    if (!file || !session || !semester || !level || !adminId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Read file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Parse Excel/CSV
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const data = XLSX.utils.sheet_to_json(sheet)

    if (data.length === 0) {
      return NextResponse.json({ error: 'No data found in file' }, { status: 400 })
    }

    // Create batch record
    const batch = await db.resultUploadBatch.create({
      data: {
        fileName: file.name,
        uploadedBy: adminId,
        uploaderName: adminName,
        session,
        semester,
        level,
        totalRecords: data.length,
        status: 'processing'
      }
    })

    const errors: string[] = []
    let successCount = 0

    // Process each row
    for (let i = 0; i < data.length; i++) {
      const row = data[i] as Record<string, any>
      const rowNum = i + 2 // Excel row number (1-indexed + header)

      try {
        // Support various column name formats
        const studentIdentifier = row['Student ID'] || row['Matric Number'] || row['MatricNumber'] || row['Application Number'] || row['StudentID'] || row['student_id']
        const courseCode = row['Course Code'] || row['CourseCode'] || row['course_code'] || row['Code']
        const courseTitle = row['Course Title'] || row['CourseTitle'] || row['course_title'] || row['Title']
        const creditUnit = parseInt(row['Credit Unit'] || row['CreditUnit'] || row['credit_unit'] || row['Credits'] || '3')
        const score = parseInt(row['Score'] || row['score'] || row['Mark'] || '0')

        if (!studentIdentifier || !courseCode || !courseTitle) {
          errors.push(`Row ${rowNum}: Missing required fields (Student ID, Course Code, or Course Title)`)
          continue
        }

        // Find student
        const student = await findStudent(studentIdentifier)
        if (!student) {
          errors.push(`Row ${rowNum}: Student "${studentIdentifier}" not found`)
          continue
        }

        // Calculate grade
        const { grade, gradePoint, remarks } = calculateGrade(score)

        // Check if result already exists
        const existingResult = await db.result.findFirst({
          where: {
            studentId: student.id,
            session,
            semester,
            level,
            courseCode
          }
        })

        if (existingResult) {
          // Update existing result
          await db.result.update({
            where: { id: existingResult.id },
            data: {
              courseTitle,
              creditUnit,
              score,
              grade,
              gradePoint,
              remarks,
              uploadedBy: adminId,
              updatedAt: new Date()
            }
          })
        } else {
          // Create new result
          await db.result.create({
            data: {
              studentId: student.id,
              session,
              semester,
              level,
              courseCode,
              courseTitle,
              creditUnit,
              score,
              grade,
              gradePoint,
              remarks,
              uploadedBy: adminId
            }
          })
        }

        successCount++
      } catch (err) {
        errors.push(`Row ${rowNum}: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    }

    // Update batch record
    await db.resultUploadBatch.update({
      where: { id: batch.id },
      data: {
        successCount,
        errorCount: errors.length,
        status: 'completed',
        errors: errors.length > 0 ? JSON.stringify(errors) : null,
        completedAt: new Date()
      }
    })

    return NextResponse.json({
      message: 'Results uploaded successfully',
      batch: {
        id: batch.id,
        totalRecords: data.length,
        successCount,
        errorCount: errors.length,
        errors: errors.slice(0, 20) // Return first 20 errors
      }
    })
  } catch (error) {
    console.error('Upload results error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET - Get upload batch history
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')

    const batches = await db.resultUploadBatch.findMany({
      take: limit,
      orderBy: { uploadedAt: 'desc' }
    })

    return NextResponse.json({ batches })
  } catch (error) {
    console.error('Fetch batch history error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
