/**
 * Multimodal Academic Program Configuration
 * 
 * This module defines the program-aware architecture for:
 * - NCE (Nigerian Certificate in Education) - NCCE Standard
 * - Diploma (ND - National Diploma) - NBTE Standard
 * - Degree (B.Ed, B.Sc) - NUC Standard
 */

// Program Types (match Prisma schema)
export type ProgramType = 'NCE' | 'DIPLOMA' | 'B_ED' | 'B_SC'

// Course Categories (match Prisma schema)
export type CourseCategory = 'GSE' | 'GST' | 'COMMON' | 'CORE' | 'ELECTIVE'

// Entry Modes (match Prisma schema)
export type EntryMode = 'UTME' | 'DIRECT_ENTRY' | 'JAMB'

// Grading Standards (match Prisma schema)
export type GradingStandard = 'NCCE' | 'NUC' | 'NBTE'

// Program Configuration Interface
export interface ProgramConfig {
  type: ProgramType
  name: string
  fullName: string
  award: string
  duration: number // years
  totalSemesters: number
  levels: string[]
  entryModes: EntryMode[]
  gradingStandard: 'NCCE' | 'NUC' | 'NBTE'
  minPassMark: number
  passGrade: string
  regulatoryBody: string
  description: string
}

// Grading Scale Interface
export interface GradingScale {
  grade: string
  minScore: number
  maxScore: number
  gradePoint: number
  remarks: string
  classification?: string // For degrees: First Class, 2:1, etc.
}

// Level Configuration Interface
export interface LevelConfig {
  code: string
  name: string
  year: number
  semesters: string[]
  description: string
}

// ============================================
// PROGRAM CONFIGURATIONS
// ============================================

export const PROGRAM_CONFIGS: Record<ProgramType, ProgramConfig> = {
  NCE: {
    type: 'NCE',
    name: 'NCE',
    fullName: 'Nigeria Certificate in Education',
    award: 'NCE Certificate',
    duration: 3,
    totalSemesters: 6,
    levels: ['NCE I', 'NCE II', 'NCE III'],
    entryModes: ['UTME', 'JAMB'],
    gradingStandard: 'NCCE',
    minPassMark: 40,
    passGrade: 'E',
    regulatoryBody: 'National Commission for Colleges of Education (NCCE)',
    description: 'Three-year teacher education program leading to the Nigeria Certificate in Education'
  },
  DIPLOMA: {
    type: 'DIPLOMA',
    name: 'Diploma',
    fullName: 'National Diploma',
    award: 'ND Certificate',
    duration: 2,
    totalSemesters: 4,
    levels: ['ND I', 'ND II'],
    entryModes: ['UTME', 'JAMB'],
    gradingStandard: 'NBTE',
    minPassMark: 40,
    passGrade: 'D',
    regulatoryBody: 'National Board for Technical Education (NBTE)',
    description: 'Two-year technical education program leading to National Diploma'
  },
  B_ED: {
    type: 'B_ED',
    name: 'B.Ed',
    fullName: 'Bachelor of Education',
    award: 'B.Ed Degree',
    duration: 4,
    totalSemesters: 8,
    levels: ['100L', '200L', '300L', '400L'],
    entryModes: ['UTME', 'DIRECT_ENTRY'],
    gradingStandard: 'NUC',
    minPassMark: 45,
    passGrade: 'D',
    regulatoryBody: 'National Universities Commission (NUC)',
    description: 'Four-year education degree program for teacher education'
  },
  B_SC: {
    type: 'B_SC',
    name: 'B.Sc',
    fullName: 'Bachelor of Science',
    award: 'B.Sc Degree',
    duration: 4,
    totalSemesters: 8,
    levels: ['100L', '200L', '300L', '400L'],
    entryModes: ['UTME', 'DIRECT_ENTRY'],
    gradingStandard: 'NUC',
    minPassMark: 45,
    passGrade: 'D',
    regulatoryBody: 'National Universities Commission (NUC)',
    description: 'Four-year science degree program'
  }
}

// ============================================
// GRADING SCALES (Nigerian Standards)
// ============================================

/**
 * NCCE Grading Scale (NCE Programs)
 * 5-point scale, Pass mark = 40% (E)
 */
export const NCCE_GRADING_SCALE: GradingScale[] = [
  { grade: 'A', minScore: 70, maxScore: 100, gradePoint: 5.0, remarks: 'Distinction' },
  { grade: 'B', minScore: 60, maxScore: 69, gradePoint: 4.0, remarks: 'Credit' },
  { grade: 'C', minScore: 50, maxScore: 59, gradePoint: 3.0, remarks: 'Credit' },
  { grade: 'D', minScore: 45, maxScore: 49, gradePoint: 2.0, remarks: 'Merit' },
  { grade: 'E', minScore: 40, maxScore: 44, gradePoint: 1.0, remarks: 'Pass' },
  { grade: 'F', minScore: 0, maxScore: 39, gradePoint: 0.0, remarks: 'Fail' }
]

/**
 * NUC Grading Scale (Degree Programs - B.Ed, B.Sc)
 * 5-point scale, Pass mark = 45% (D)
 */
export const NUC_GRADING_SCALE: GradingScale[] = [
  { grade: 'A', minScore: 70, maxScore: 100, gradePoint: 5.0, remarks: 'Excellent', classification: 'First Class' },
  { grade: 'B', minScore: 60, maxScore: 69, gradePoint: 4.0, remarks: 'Very Good', classification: 'Second Class Upper (2:1)' },
  { grade: 'C', minScore: 50, maxScore: 59, gradePoint: 3.0, remarks: 'Good', classification: 'Second Class Lower (2:2)' },
  { grade: 'D', minScore: 45, maxScore: 49, gradePoint: 2.0, remarks: 'Pass', classification: 'Third Class' },
  { grade: 'F', minScore: 0, maxScore: 44, gradePoint: 0.0, remarks: 'Fail' }
]

/**
 * NBTE Grading Scale (Diploma Programs)
 * 4-point scale, Pass mark = 40%
 */
export const NBTE_GRADING_SCALE: GradingScale[] = [
  { grade: 'A', minScore: 70, maxScore: 100, gradePoint: 4.0, remarks: 'Distinction' },
  { grade: 'B', minScore: 60, maxScore: 69, gradePoint: 3.0, remarks: 'Upper Credit' },
  { grade: 'C', minScore: 50, maxScore: 59, gradePoint: 2.0, remarks: 'Lower Credit' },
  { grade: 'D', minScore: 40, maxScore: 49, gradePoint: 1.0, remarks: 'Pass' },
  { grade: 'F', minScore: 0, maxScore: 39, gradePoint: 0.0, remarks: 'Fail' }
]

// ============================================
// GRADING STRATEGY PATTERN
// ============================================

/**
 * Grading Strategy Interface
 */
export interface GradingStrategy {
  calculateGrade(score: number): { grade: string; gradePoint: number; remarks: string }
  calculateGPA(results: { score: number; creditUnit: number }[]): number
  getCGPAClassification(cgpa: number): string
  getPassMark(): number
  getGradingScale(): GradingScale[]
}

/**
 * NCCE Grading Strategy (NCE Programs)
 */
export class NCCEGradingStrategy implements GradingStrategy {
  private scale = NCCE_GRADING_SCALE

  calculateGrade(score: number): { grade: string; gradePoint: number; remarks: string } {
    const gradeInfo = this.scale.find(g => score >= g.minScore && score <= g.maxScore)
    return gradeInfo 
      ? { grade: gradeInfo.grade, gradePoint: gradeInfo.gradePoint, remarks: gradeInfo.remarks }
      : { grade: 'F', gradePoint: 0.0, remarks: 'Fail' }
  }

  calculateGPA(results: { score: number; creditUnit: number }[]): number {
    let totalPoints = 0
    let totalCredits = 0

    for (const result of results) {
      const { gradePoint } = this.calculateGrade(result.score)
      totalPoints += gradePoint * result.creditUnit
      totalCredits += result.creditUnit
    }

    return totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0
  }

  getCGPAClassification(cgpa: number): string {
    if (cgpa >= 4.5) return 'Distinction'
    if (cgpa >= 3.5) return 'Credit'
    if (cgpa >= 2.5) return 'Merit'
    if (cgpa >= 1.0) return 'Pass'
    return 'Fail'
  }

  getPassMark(): number {
    return 40
  }

  getGradingScale(): GradingScale[] {
    return this.scale
  }
}

/**
 * NUC Grading Strategy (Degree Programs - B.Ed, B.Sc)
 */
export class NUCGradingStrategy implements GradingStrategy {
  private scale = NUC_GRADING_SCALE

  calculateGrade(score: number): { grade: string; gradePoint: number; remarks: string } {
    const gradeInfo = this.scale.find(g => score >= g.minScore && score <= g.maxScore)
    return gradeInfo 
      ? { grade: gradeInfo.grade, gradePoint: gradeInfo.gradePoint, remarks: gradeInfo.remarks }
      : { grade: 'F', gradePoint: 0.0, remarks: 'Fail' }
  }

  calculateGPA(results: { score: number; creditUnit: number }[]): number {
    let totalPoints = 0
    let totalCredits = 0

    for (const result of results) {
      const { gradePoint } = this.calculateGrade(result.score)
      totalPoints += gradePoint * result.creditUnit
      totalCredits += result.creditUnit
    }

    return totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0
  }

  getCGPAClassification(cgpa: number): string {
    if (cgpa >= 4.5) return 'First Class'
    if (cgpa >= 3.5) return 'Second Class Upper (2:1)'
    if (cgpa >= 2.4) return 'Second Class Lower (2:2)'
    if (cgpa >= 1.5) return 'Third Class'
    if (cgpa >= 1.0) return 'Pass'
    return 'Fail'
  }

  getPassMark(): number {
    return 45
  }

  getGradingScale(): GradingScale[] {
    return this.scale
  }
}

/**
 * NBTE Grading Strategy (Diploma Programs)
 */
export class NBTEGradingStrategy implements GradingStrategy {
  private scale = NBTE_GRADING_SCALE

  calculateGrade(score: number): { grade: string; gradePoint: number; remarks: string } {
    const gradeInfo = this.scale.find(g => score >= g.minScore && score <= g.maxScore)
    return gradeInfo 
      ? { grade: gradeInfo.grade, gradePoint: gradeInfo.gradePoint, remarks: gradeInfo.remarks }
      : { grade: 'F', gradePoint: 0.0, remarks: 'Fail' }
  }

  calculateGPA(results: { score: number; creditUnit: number }[]): number {
    let totalPoints = 0
    let totalCredits = 0

    for (const result of results) {
      const { gradePoint } = this.calculateGrade(result.score)
      totalPoints += gradePoint * result.creditUnit
      totalCredits += result.creditUnit
    }

    return totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0
  }

  getCGPAClassification(cgpa: number): string {
    if (cgpa >= 3.5) return 'Distinction'
    if (cgpa >= 2.5) return 'Upper Credit'
    if (cgpa >= 2.0) return 'Lower Credit'
    if (cgpa >= 1.0) return 'Pass'
    return 'Fail'
  }

  getPassMark(): number {
    return 40
  }

  getGradingScale(): GradingScale[] {
    return this.scale
  }
}

// ============================================
// GRADING STRATEGY FACTORY
// ============================================

/**
 * Factory for creating grading strategies based on program type
 */
export class GradingStrategyFactory {
  private static strategies: Record<string, GradingStrategy> = {
    NCE: new NCCEGradingStrategy(),
    DIPLOMA: new NBTEGradingStrategy(),
    B_ED: new NUCGradingStrategy(),
    B_SC: new NUCGradingStrategy()
  }

  static getStrategy(programType: ProgramType): GradingStrategy {
    const strategy = this.strategies[programType]
    if (!strategy) {
      throw new Error(`Unknown program type: ${programType}`)
    }
    return strategy
  }

  static getGradingScale(programType: ProgramType): GradingScale[] {
    return this.getStrategy(programType).getGradingScale()
  }

  static calculateGrade(programType: ProgramType, score: number) {
    return this.getStrategy(programType).calculateGrade(score)
  }

  static calculateGPA(programType: ProgramType, results: { score: number; creditUnit: number }[]): number {
    return this.getStrategy(programType).calculateGPA(results)
  }

  static getPassMark(programType: ProgramType): number {
    return this.getStrategy(programType).getPassMark()
  }

  static getCGPAClassification(programType: ProgramType, cgpa: number): string {
    return this.getStrategy(programType).getCGPAClassification(cgpa)
  }
}

// ============================================
// LEVEL MANAGEMENT
// ============================================

/**
 * Level configurations by program type
 */
export const LEVEL_CONFIGS: Record<ProgramType, LevelConfig[]> = {
  NCE: [
    { code: 'NCE I', name: 'NCE Year One', year: 1, semesters: ['1st Semester', '2nd Semester'], description: 'First year of NCE program' },
    { code: 'NCE II', name: 'NCE Year Two', year: 2, semesters: ['1st Semester', '2nd Semester'], description: 'Second year of NCE program' },
    { code: 'NCE III', name: 'NCE Year Three', year: 3, semesters: ['1st Semester', '2nd Semester'], description: 'Final year of NCE program' }
  ],
  DIPLOMA: [
    { code: 'ND I', name: 'National Diploma Year One', year: 1, semesters: ['1st Semester', '2nd Semester'], description: 'First year of National Diploma' },
    { code: 'ND II', name: 'National Diploma Year Two', year: 2, semesters: ['1st Semester', '2nd Semester'], description: 'Final year of National Diploma' }
  ],
  B_ED: [
    { code: '100L', name: 'Year One', year: 1, semesters: ['1st Semester', '2nd Semester'], description: 'First year of Bachelor of Education' },
    { code: '200L', name: 'Year Two', year: 2, semesters: ['1st Semester', '2nd Semester'], description: 'Second year of Bachelor of Education' },
    { code: '300L', name: 'Year Three', year: 3, semesters: ['1st Semester', '2nd Semester'], description: 'Third year of Bachelor of Education' },
    { code: '400L', name: 'Year Four', year: 4, semesters: ['1st Semester', '2nd Semester'], description: 'Final year of Bachelor of Education' }
  ],
  B_SC: [
    { code: '100L', name: 'Year One', year: 1, semesters: ['1st Semester', '2nd Semester'], description: 'First year of Bachelor of Science' },
    { code: '200L', name: 'Year Two', year: 2, semesters: ['1st Semester', '2nd Semester'], description: 'Second year of Bachelor of Science' },
    { code: '300L', name: 'Year Three', year: 3, semesters: ['1st Semester', '2nd Semester'], description: 'Third year of Bachelor of Science' },
    { code: '400L', name: 'Year Four', year: 4, semesters: ['1st Semester', '2nd Semester'], description: 'Final year of Bachelor of Science' }
  ]
}

/**
 * Get entry level for a program based on entry mode
 */
export function getEntryLevel(programType: ProgramType, entryMode: EntryMode): string {
  const config = PROGRAM_CONFIGS[programType]
  
  if (entryMode === 'DIRECT_ENTRY' && (programType === 'B_ED' || programType === 'B_SC')) {
    return '200L' // Direct entry starts at 200 level for degrees
  }
  
  return config.levels[0] // Start at first level for UTME
}

/**
 * Get next level in progression
 */
export function getNextLevel(programType: ProgramType, currentLevel: string): string | null {
  const levels = PROGRAM_CONFIGS[programType].levels
  const currentIndex = levels.indexOf(currentLevel)
  
  if (currentIndex === -1 || currentIndex === levels.length - 1) {
    return null // Invalid level or already at final level
  }
  
  return levels[currentIndex + 1]
}

/**
 * Check if level is valid for program type
 */
export function isValidLevel(programType: ProgramType, level: string): boolean {
  return PROGRAM_CONFIGS[programType].levels.includes(level)
}

/**
 * Get program type from level code
 */
export function getProgramTypeFromLevel(level: string): ProgramType | null {
  if (level.startsWith('NCE')) return 'NCE'
  if (level.startsWith('ND')) return 'DIPLOMA'
  if (level.match(/^\d{3}L$/)) return 'B_ED' // Default to B_ED for degree levels
  
  return null
}

// ============================================
// COURSE CATEGORIZATION
// ============================================

/**
 * Course category descriptions
 */
export const COURSE_CATEGORY_INFO: Record<CourseCategory, { name: string; description: string; forPrograms: ProgramType[] }> = {
  GSE: {
    name: 'General Studies in Education',
    description: 'General education courses for NCE programs',
    forPrograms: ['NCE']
  },
  GST: {
    name: 'General Studies',
    description: 'General studies courses for degree programs',
    forPrograms: ['B_ED', 'B_SC']
  },
  COMMON: {
    name: 'Common Courses',
    description: 'Courses common to all program types',
    forPrograms: ['NCE', 'DIPLOMA', 'B_ED', 'B_SC']
  },
  CORE: {
    name: 'Core Courses',
    description: 'Essential courses for the specific program',
    forPrograms: ['NCE', 'DIPLOMA', 'B_ED', 'B_SC']
  },
  ELECTIVE: {
    name: 'Elective Courses',
    description: 'Optional courses for specialization',
    forPrograms: ['NCE', 'DIPLOMA', 'B_ED', 'B_SC']
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get all active program types
 */
export function getActiveProgramTypes(): ProgramType[] {
  return ['NCE', 'DIPLOMA', 'B_ED', 'B_SC']
}

/**
 * Check if program type is a degree program
 */
export function isDegreeProgram(programType: ProgramType): boolean {
  return programType === 'B_ED' || programType === 'B_SC'
}

/**
 * Get program display name
 */
export function getProgramDisplayName(programType: ProgramType): string {
  return PROGRAM_CONFIGS[programType].fullName
}

/**
 * Get program by type
 */
export function getProgramByType(programType: ProgramType): ProgramConfig {
  return PROGRAM_CONFIGS[programType]
}

/**
 * Validate score for program type
 */
export function isValidScore(programType: ProgramType, score: number): boolean {
  return score >= 0 && score <= 100
}

/**
 * Check if score is passing for program type
 */
export function isPassingScore(programType: ProgramType, score: number): boolean {
  const passMark = GradingStrategyFactory.getPassMark(programType)
  return score >= passMark
}

/**
 * Get grading strategy for program type
 */
export function getGradingStrategy(programType: ProgramType): GradingStrategy {
  return GradingStrategyFactory.getStrategy(programType)
}

/**
 * Get program configuration (alias for getProgramByType)
 */
export function getProgramConfig(programType: ProgramType): ProgramConfig {
  return PROGRAM_CONFIGS[programType]
}

/**
 * Get classification for CGPA based on program type
 */
export function getClassificationForProgram(programType: ProgramType, cgpa: number): string {
  const strategy = GradingStrategyFactory.getStrategy(programType)
  return strategy.getCGPAClassification(cgpa)
}
