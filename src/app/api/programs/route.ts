import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { PROGRAM_CONFIGS, LEVEL_CONFIGS, GradingStrategyFactory } from '@/lib/program-config'

// Type for program with relations
interface ProgramWithRelations {
  id: string
  type: string
  name: string
  fullName: string
  award: string
  duration: number
  totalSemesters: number
  gradingStandard: string
  minPassMark: number
  passGrade: string
  regulatoryBody: string
  description: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  levels: Array<{
    id: string
    programId: string
    code: string
    name: string
    year: number
    sequence: number
    description: string | null
  }>
  _count?: {
    students: number
    courses?: number
  }
}

// GET /api/programs - Get all programs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const includeLevels = searchParams.get('includeLevels') === 'true'
    const includeCourses = searchParams.get('includeCourses') === 'true'

    // Try to get programs from database
    let programs: ProgramWithRelations[] = []
    try {
      programs = await db.program.findMany({
        where: { isActive: true },
        include: {
          levels: {
            orderBy: { sequence: 'asc' }
          },
          _count: {
            select: {
              students: true,
              courses: includeCourses
            }
          }
        },
        orderBy: { name: 'asc' }
      }) as ProgramWithRelations[]
    } catch (dbError) {
      console.log('Database not initialized, using static config')
    }

    // If no programs in database, return static config
    if (programs.length === 0) {
      const staticPrograms = Object.entries(PROGRAM_CONFIGS).map(([type, config]) => ({
        id: type,
        type: type,
        name: config.name,
        fullName: config.fullName,
        award: config.award,
        duration: config.duration,
        totalSemesters: config.totalSemesters,
        gradingStandard: config.gradingStandard,
        minPassMark: config.minPassMark,
        passGrade: config.passGrade,
        regulatoryBody: config.regulatoryBody,
        description: config.description,
        isActive: true,
        levels: LEVEL_CONFIGS[type as keyof typeof LEVEL_CONFIGS]?.map((level, idx) => ({
          id: `${type}-${level.code}`,
          code: level.code,
          name: level.name,
          year: level.year,
          sequence: idx + 1,
          description: level.description
        })) || [],
        gradingScale: GradingStrategyFactory.getGradingScale(type as any)
      }))

      return NextResponse.json({
        programs: staticPrograms,
        total: staticPrograms.length,
        source: 'static'
      })
    }

    // Enrich with grading scale
    const enrichedPrograms = programs.map(program => ({
      ...program,
      studentCount: program._count?.students || 0,
      courseCount: includeCourses ? program._count?.courses : undefined,
      gradingScale: GradingStrategyFactory.getGradingScale(program.type as any)
    }))

    return NextResponse.json({
      programs: enrichedPrograms,
      total: programs.length,
      source: 'database'
    })
  } catch (error) {
    console.error('Error fetching programs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch programs' },
      { status: 500 }
    )
  }
}

// POST /api/programs - Initialize programs in database
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === 'initialize') {
      const results = {
        created: [] as string[],
        existing: [] as string[],
        errors: [] as string[]
      }

      for (const [type, config] of Object.entries(PROGRAM_CONFIGS)) {
        try {
          const existingProgram = await db.program.findUnique({
            where: { type: type as any }
          })

          if (existingProgram) {
            results.existing.push(config.fullName)
            
            // Ensure levels exist
            const levels = LEVEL_CONFIGS[type as keyof typeof LEVEL_CONFIGS] || []
            for (const [idx, levelConfig] of levels.entries()) {
              await db.programLevel.upsert({
                where: {
                  programId_code: {
                    programId: existingProgram.id,
                    code: levelConfig.code
                  }
                },
                update: {
                  name: levelConfig.name,
                  year: levelConfig.year,
                  sequence: idx + 1,
                  description: levelConfig.description
                },
                create: {
                  programId: existingProgram.id,
                  code: levelConfig.code,
                  name: levelConfig.name,
                  year: levelConfig.year,
                  sequence: idx + 1,
                  description: levelConfig.description
                }
              })
            }
            continue
          }

          const program = await db.program.create({
            data: {
              type: type as any,
              name: config.name,
              fullName: config.fullName,
              award: config.award,
              duration: config.duration,
              totalSemesters: config.totalSemesters,
              gradingStandard: config.gradingStandard as any,
              minPassMark: config.minPassMark,
              passGrade: config.passGrade,
              regulatoryBody: config.regulatoryBody,
              description: config.description,
              isActive: true
            }
          })

          // Create levels
          const levels = LEVEL_CONFIGS[type as keyof typeof LEVEL_CONFIGS] || []
          for (const [idx, levelConfig] of levels.entries()) {
            await db.programLevel.create({
              data: {
                programId: program.id,
                code: levelConfig.code,
                name: levelConfig.name,
                year: levelConfig.year,
                sequence: idx + 1,
                description: levelConfig.description
              }
            })
          }

          results.created.push(config.fullName)
        } catch (error) {
          results.errors.push(`${config.fullName}: ${error instanceof Error ? error.message : 'Unknown error'}`)
        }
      }

      return NextResponse.json({
        message: 'Programs initialization completed',
        results
      })
    }

    return NextResponse.json(
      { error: 'Invalid action. Use action: "initialize" to set up programs.' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error initializing programs:', error)
    return NextResponse.json(
      { error: 'Failed to initialize programs' },
      { status: 500 }
    )
  }
}
