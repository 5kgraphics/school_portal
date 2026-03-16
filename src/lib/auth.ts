import bcrypt from 'bcryptjs'
import { db } from './db'
import type { 
  ProgramType, 
  EntryMode 
} from './program-config'
import { 
  PROGRAM_CONFIGS, 
  LEVEL_CONFIGS,
  getEntryLevel,
  getNextLevel as getNextProgramLevel,
  GradingStrategyFactory
} from './program-config'

// ==========================================
// SECURITY: Password Hashing
// Equivalent to PHP's password_hash() and password_verify()
// Using bcrypt with cost factor 10 (same as PHP default)
// ==========================================

export async function hashPassword(password: string): Promise<string> {
  // Equivalent to: password_hash($password, PASSWORD_BCRYPT)
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  // Equivalent to: password_verify($password, $hash)
  return bcrypt.compare(password, hashedPassword)
}

// ==========================================
// RBAC: Role-Based Access Control
// ==========================================

export type Role = 'student' | 'admin' | 'super_admin'

export const PERMISSIONS = {
  student: [
    'view_own_profile',
    'update_own_profile',
    'make_payment',
    'view_own_payments',
    'download_invoices',
    'register_courses',
  ],
  admin: [
    'view_all_students',
    'approve_applications',
    'reject_applications',
    'view_all_payments',
    'generate_reports',
    'manage_sessions',
  ],
  super_admin: [
    'view_all_students',
    'approve_applications',
    'reject_applications',
    'view_all_payments',
    'generate_reports',
    'manage_sessions',
    'manage_admins',
    'system_settings',
  ],
} as const

export function hasPermission(role: Role, permission: string): boolean {
  const permissions = PERMISSIONS[role] || []
  return permissions.includes(permission as never)
}

// ==========================================
// PROGRAM TYPE EXPORTS
// ==========================================

export type { ProgramType, EntryMode } from './program-config'
export { PROGRAM_CONFIGS, LEVEL_CONFIGS, getEntryLevel, GradingStrategyFactory }

// ==========================================
// Nigerian Academic Structure
// ==========================================

export const NIGERIAN_SEMESTERS = [
  { value: '1st Semester', label: '1st Semester (October - February)' },
  { value: '2nd Semester', label: '2nd Semester (March - July)' },
] as const

// ==========================================
// NCE Level System (Nigerian College of Education)
// Students MUST progress: NCE I → NCE II → NCE III
// Each level has 2 semesters (1st & 2nd)
// Total: 3 years, 6 semesters
// ==========================================

export const NCE_LEVELS = [
  { 
    value: 'NCE I', 
    label: 'NCE I (Year One)', 
    year: 1,
    description: 'First Year - Foundation Level',
    semesters: ['1st Semester', '2nd Semester'],
    isEntry: true,
    canProgress: true
  },
  { 
    value: 'NCE II', 
    label: 'NCE II (Year Two)', 
    year: 2,
    description: 'Second Year - Intermediate Level',
    semesters: ['1st Semester', '2nd Semester'],
    isEntry: false,
    canProgress: true
  },
  { 
    value: 'NCE III', 
    label: 'NCE III (Year Three - Final)', 
    year: 3,
    description: 'Final Year - Advanced Level',
    semesters: ['1st Semester', '2nd Semester'],
    isEntry: false,
    canProgress: false
  },
] as const

export type NCELevel = typeof NCE_LEVELS[number]['value']

// Level progression order
export const NCE_LEVEL_ORDER: NCELevel[] = ['NCE I', 'NCE II', 'NCE III']

// Get level details
export function getLevelDetails(level: string) {
  return NCE_LEVELS.find(l => l.value === level) || NCE_LEVELS[0]
}

// Validate if level is valid
export function isValidNCELevel(level: string): level is NCELevel {
  return NCE_LEVEL_ORDER.includes(level as NCELevel)
}

// All new students MUST start at NCE I
export const ENTRY_LEVEL: NCELevel = 'NCE I'

// Final year level
export const FINAL_LEVEL: NCELevel = 'NCE III'

export const PAYMENT_PURPOSES = [
  { value: 'application_fee', label: 'Application Fee', amount: 1000 },
  { value: 'acceptance_fee', label: 'Acceptance Fee', amount: 5000 },
  { value: 'semester_registration', label: 'Semester Registration', amount: 50000 },
  { value: 'examination_fee', label: 'Examination Fee', amount: 10000 },
  { value: 'library_fee', label: 'Library Fee', amount: 5000 },
  { value: 'ict_fee', label: 'ICT Fee', amount: 5000 },
] as const

// ==========================================
// Application Number Generation (Program-Specific)
// ==========================================

// Program prefixes for application numbers
const PROGRAM_PREFIXES: Record<ProgramType, string> = {
  NCE: 'NCE',
  DIPLOMA: 'ND',
  B_ED: 'BED',
  B_SC: 'BSC',
}

export async function generateApplicationNumber(programType: ProgramType = 'NCE'): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = PROGRAM_PREFIXES[programType] || 'NCE'
  const count = await db.student.count({ 
    where: { programType } 
  })
  const sequence = (count + 1).toString().padStart(5, '0')
  return `${prefix}/${year}/${sequence}`
}

export async function generateInvoiceId(): Promise<string> {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `INV-${timestamp}-${random}`
}

export async function generateMatricNumber(): Promise<string> {
  const year = new Date().getFullYear().toString().slice(-2)
  const count = await db.student.count({ where: { matricNumber: { not: null } } })
  const sequence = (count + 1).toString().padStart(4, '0')
  return `TCE/${year}/${sequence}`
}

// ==========================================
// Academic Session Helpers
// ==========================================

export async function getCurrentSession() {
  return db.academicSession.findFirst({
    where: { isActive: true },
  })
}

export async function getCurrentSessionAndSemester() {
  const session = await getCurrentSession()
  return {
    session: session?.session || '2024/2025',
    semester: session?.currentSemester || '1st Semester',
  }
}

// ==========================================
// NCE Level Progression System
// Nigerian College of Education - 3 Year Program
// ==========================================

// Get next level in sequence (NCE I → NCE II → NCE III)
export function getNextLevel(currentLevel: string): NCELevel | null {
  const currentIndex = NCE_LEVEL_ORDER.indexOf(currentLevel as NCELevel)
  if (currentIndex === -1 || currentIndex === NCE_LEVEL_ORDER.length - 1) {
    return null // Already at highest level (NCE III) or invalid level
  }
  return NCE_LEVEL_ORDER[currentIndex + 1]
}

// Get previous level (for reference only, students don't go backward)
export function getPreviousLevel(currentLevel: string): NCELevel | null {
  const currentIndex = NCE_LEVEL_ORDER.indexOf(currentLevel as NCELevel)
  if (currentIndex <= 0) {
    return null // Already at entry level (NCE I) or invalid
  }
  return NCE_LEVEL_ORDER[currentIndex - 1]
}

// Check if student can progress to next level
// Rule: Must complete 2nd semester of current level
export function canProgressToNextLevel(
  currentLevel: string, 
  currentSemester: string
): { canProgress: boolean; reason: string; nextLevel: NCELevel | null } {
  const levelDetails = getLevelDetails(currentLevel)
  
  if (!levelDetails) {
    return { canProgress: false, reason: 'Invalid level', nextLevel: null }
  }
  
  if (!levelDetails.canProgress) {
    return { canProgress: false, reason: 'Already at final year (NCE III)', nextLevel: null }
  }
  
  // Must complete 2nd semester before progressing
  if (currentSemester !== '2nd Semester') {
    return { 
      canProgress: false, 
      reason: 'Must complete 2nd Semester before progressing to next level', 
      nextLevel: null 
    }
  }
  
  const nextLevel = getNextLevel(currentLevel)
  return { 
    canProgress: true, 
    reason: `Completed ${currentLevel}, ready for ${nextLevel}`, 
    nextLevel 
  }
}

// Progress student to next level
// Returns new level and resets semester to 1st Semester
export function progressToNextLevel(currentLevel: string): { 
  newLevel: NCELevel; 
  newSemester: string;
  success: boolean;
  message: string;
} {
  const nextLevel = getNextLevel(currentLevel)
  
  if (!nextLevel) {
    return { 
      newLevel: currentLevel as NCELevel, 
      newSemester: '2nd Semester',
      success: false, 
      message: 'Cannot progress - already at final year (NCE III)' 
    }
  }
  
  return { 
    newLevel: nextLevel, 
    newSemester: '1st Semester', // Reset to 1st semester of new level
    success: true, 
    message: `Progressed from ${currentLevel} to ${nextLevel}` 
  }
}

// Get semester progression (1st → 2nd, or level change)
export function getNextSemester(
  currentLevel: string, 
  currentSemester: string
): { 
  newLevel: string; 
  newSemester: string;
  isLevelChange: boolean;
} {
  if (currentSemester === '1st Semester') {
    // Move to 2nd semester of same level
    return { 
      newLevel: currentLevel, 
      newSemester: '2nd Semester',
      isLevelChange: false
    }
  } else {
    // 2nd Semester complete - check for level progression
    const nextLevel = getNextLevel(currentLevel)
    if (nextLevel) {
      return { 
        newLevel: nextLevel, 
        newSemester: '1st Semester',
        isLevelChange: true
      }
    } else {
      // Final year - stay at NCE III 2nd Semester
      return { 
        newLevel: currentLevel, 
        newSemester: '2nd Semester',
        isLevelChange: false
      }
    }
  }
}

// Calculate level based on admission year (for migration/reference)
export function calculateLevelFromAdmissionYear(
  admissionYear: number, 
  currentYear: number = new Date().getFullYear()
): NCELevel {
  const yearDiff = currentYear - admissionYear
  if (yearDiff <= 0) return 'NCE I'
  if (yearDiff === 1) return 'NCE II'
  return 'NCE III'
}

// All new students MUST start at NCE I (this is enforced)
export function getInitialLevel(): NCELevel {
  return ENTRY_LEVEL
}

// Get academic progress summary
export function getAcademicProgress(
  currentLevel: string, 
  currentSemester: string
): {
  levelNumber: number;
  semesterNumber: number;
  totalSemestersCompleted: number;
  totalSemestersInProgram: number;
  progressPercentage: number;
  remainingSemesters: number;
} {
  const levelIndex = NCE_LEVEL_ORDER.indexOf(currentLevel as NCELevel)
  const semesterNumber = currentSemester === '2nd Semester' ? 2 : 1
  
  // Calculate completed semesters
  const completedLevelsSemesters = levelIndex * 2 // Each completed level = 2 semesters
  const currentLevelCompletedSemesters = semesterNumber === 2 ? 2 : 1 // Current semester
  const totalSemestersCompleted = completedLevelsSemesters + (semesterNumber === 2 ? 0 : 0)
  
  // Actually: if in NCE I 1st sem = 0 completed, NCE I 2nd = 1 completed
  const actualCompleted = (levelIndex * 2) + (semesterNumber - 1)
  
  const totalSemestersInProgram = 6 // 3 levels × 2 semesters
  const remainingSemesters = totalSemestersInProgram - actualCompleted
  const progressPercentage = Math.round((actualCompleted / totalSemestersInProgram) * 100)
  
  return {
    levelNumber: levelIndex + 1,
    semesterNumber,
    totalSemestersCompleted: actualCompleted,
    totalSemestersInProgram,
    progressPercentage,
    remainingSemesters
  }
}

// ==========================================
// Nigerian States
// ==========================================

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi',
  'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun',
  'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
]

// ==========================================
// NCE Programs
// ==========================================

export const NCE_COURSES = [
  { code: 'EDU-ARTS', name: 'NCE Arts Education' },
  { code: 'EDU-SCI', name: 'NCE Science Education' },
  { code: 'EDU-VOC', name: 'NCE Vocational Education' },
  { code: 'EDU-TECH', name: 'NCE Technical Education' },
  { code: 'EDU-PE', name: 'NCE Physical & Health Education' },
  { code: 'EDU-LANG', name: 'NCE Language Education' },
  { code: 'EDU-SOC', name: 'NCE Social Science Education' },
  { code: 'EDU-EARLY', name: 'NCE Early Childhood Education' },
  { code: 'EDU-PRIMARY', name: 'NCE Primary Education Studies' },
  { code: 'EDU-SPECIAL', name: 'NCE Special Education' },
  { code: 'EDU-ADULT', name: 'NCE Adult Education' },
  { code: 'EDU-IGL', name: 'NCE Islamic Studies Education' },
  { code: 'EDU-CHRIST', name: 'NCE Christian Religious Studies Education' },
  { code: 'EDU-MATH', name: 'NCE Mathematics Education' },
  { code: 'EDU-COMP', name: 'NCE Computer Science Education' },
  { code: 'EDU-BIO', name: 'NCE Biology Education' },
  { code: 'EDU-CHEM', name: 'NCE Chemistry Education' },
  { code: 'EDU-PHYS', name: 'NCE Physics Education' },
  { code: 'EDU-ENG', name: 'NCE English Language Education' },
  { code: 'EDU-HIST', name: 'NCE History Education' },
]

// ==========================================
// DIPLOMA Programs (NBTE)
// ==========================================

export const DIPLOMA_COURSES = [
  { code: 'ND-ACC', name: 'National Diploma in Accountancy' },
  { code: 'ND-BUS', name: 'National Diploma in Business Administration' },
  { code: 'ND-COMP', name: 'National Diploma in Computer Science' },
  { code: 'ND-STAT', name: 'National Diploma in Statistics' },
  { code: 'ND-EDU', name: 'National Diploma in Education' },
  { code: 'ND-SCIENCE', name: 'National Diploma in Science Laboratory Technology' },
  { code: 'ND-LIB', name: 'National Diploma in Library and Information Science' },
  { code: 'ND-PE', name: 'National Diploma in Physical Education' },
  { code: 'ND-AGRI', name: 'National Diploma in Agricultural Technology' },
  { code: 'ND-ICT', name: 'National Diploma in Information Technology' },
]

// ==========================================
// BACHELOR OF EDUCATION Programs (NUC)
// ==========================================

export const B_ED_COURSES = [
  { code: 'BED-ARTS', name: 'B.Ed. Arts Education' },
  { code: 'BED-SCI', name: 'B.Ed. Science Education' },
  { code: 'BED-MATH', name: 'B.Ed. Mathematics Education' },
  { code: 'BED-ENG', name: 'B.Ed. English Language Education' },
  { code: 'BED-COMP', name: 'B.Ed. Computer Science Education' },
  { code: 'BED-BIO', name: 'B.Ed. Biology Education' },
  { code: 'BED-CHEM', name: 'B.Ed. Chemistry Education' },
  { code: 'BED-PHYS', name: 'B.Ed. Physics Education' },
  { code: 'BED-PE', name: 'B.Ed. Physical & Health Education' },
  { code: 'BED-EARLY', name: 'B.Ed. Early Childhood Education' },
  { code: 'BED-PRIMARY', name: 'B.Ed. Primary Education' },
  { code: 'BED-SPECIAL', name: 'B.Ed. Special Education' },
  { code: 'BED-ADULT', name: 'B.Ed. Adult Education' },
  { code: 'BED-IGL', name: 'B.Ed. Islamic Studies Education' },
  { code: 'BED-CRS', name: 'B.Ed. Christian Religious Studies Education' },
  { code: 'BED-ADMIN', name: 'B.Ed. Educational Administration' },
]

// ==========================================
// BACHELOR OF SCIENCE Programs (NUC)
// ==========================================

export const B_SC_COURSES = [
  { code: 'BSC-COMP', name: 'B.Sc. Computer Science' },
  { code: 'BSC-MATH', name: 'B.Sc. Mathematics' },
  { code: 'BSC-STAT', name: 'B.Sc. Statistics' },
  { code: 'BSC-BIO', name: 'B.Sc. Biology' },
  { code: 'BSC-CHEM', name: 'B.Sc. Chemistry' },
  { code: 'BSC-PHYS', name: 'B.Sc. Physics' },
  { code: 'BSC-ACC', name: 'B.Sc. Accountancy' },
  { code: 'BSC-BUS', name: 'B.Sc. Business Administration' },
  { code: 'BSC-ECO', name: 'B.Sc. Economics' },
  { code: 'BSC-PUB', name: 'B.Sc. Public Administration' },
]

// ==========================================
// ALL COURSES BY PROGRAM TYPE
// ==========================================

export const COURSES_BY_PROGRAM: Record<ProgramType, { code: string; name: string }[]> = {
  NCE: NCE_COURSES,
  DIPLOMA: DIPLOMA_COURSES,
  B_ED: B_ED_COURSES,
  B_SC: B_SC_COURSES,
}

// Helper function to get courses for a program type
export function getCoursesByProgramType(programType: ProgramType): { code: string; name: string }[] {
  return COURSES_BY_PROGRAM[programType] || NCE_COURSES
}

// Get all courses for all programs (for admin use)
export function getAllCourses(): { programType: ProgramType; courses: { code: string; name: string }[] }[] {
  return Object.entries(COURSES_BY_PROGRAM).map(([type, courses]) => ({
    programType: type as ProgramType,
    courses
  }))
}

// ==========================================
// Grading System (Program-Aware using Strategy Pattern)
// ==========================================

// Legacy function for backward compatibility (uses NCE grading)
export function calculateGrade(score: number): { grade: string; gradePoint: number; remarks: string } {
  return GradingStrategyFactory.calculateGrade('NCE', score)
}

// Program-aware grade calculation
export function calculateGradeForProgram(programType: ProgramType, score: number): { grade: string; gradePoint: number; remarks: string } {
  return GradingStrategyFactory.calculateGrade(programType, score)
}

export function calculateGPA(results: { creditUnit: number; gradePoint: number }[]): { gpa: number; totalUnits: number; totalPoints: number } {
  const totalUnits = results.reduce((sum, r) => sum + r.creditUnit, 0)
  const totalPoints = results.reduce((sum, r) => sum + (r.creditUnit * r.gradePoint), 0)
  const gpa = totalUnits > 0 ? totalPoints / totalUnits : 0
  return { gpa: Math.round(gpa * 100) / 100, totalUnits, totalPoints }
}

// Program-aware GPA calculation
export function calculateGPAForProgram(
  programType: ProgramType, 
  results: { score: number; creditUnit: number }[]
): { gpa: number; totalUnits: number; totalPoints: number } {
  const gpa = GradingStrategyFactory.calculateGPA(programType, results)
  const totalUnits = results.reduce((sum, r) => sum + r.creditUnit, 0)
  const totalPoints = results.reduce((sum, r) => {
    const { gradePoint } = calculateGradeForProgram(programType, r.score)
    return sum + (r.creditUnit * gradePoint)
  }, 0)
  return { gpa, totalUnits, totalPoints }
}

// Legacy function for backward compatibility (uses NCE classification)
export function getClassOfDegree(cgpa: number): string {
  return GradingStrategyFactory.getCGPAClassification('NCE', cgpa)
}

// Program-aware classification
export function getClassificationForProgram(programType: ProgramType, cgpa: number): string {
  return GradingStrategyFactory.getCGPAClassification(programType, cgpa)
}
