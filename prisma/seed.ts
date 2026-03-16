import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Running comprehensive seed script...\n')

  // 1. Create Admin User
  console.log('1. Creating admin user...')
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.admin.upsert({
    where: { email: 'admin@turathcollege.edu.ng' },
    update: {},
    create: {
      email: 'admin@turathcollege.edu.ng',
      password: hashedPassword,
      name: 'System Administrator',
      role: 'super_admin'
    }
  })
  console.log(`   ✅ Admin created: ${admin.email}\n`)

  // 2. Create Academic Session
  console.log('2. Creating academic session...')
  const session = await prisma.academicSession.upsert({
    where: { session: '2024/2025' },
    update: {},
    create: {
      session: '2024/2025',
      currentSemester: '1st Semester',
      isActive: true,
      startDate: new Date('2024-10-01'),
      endDate: new Date('2025-06-30')
    }
  })
  console.log(`   ✅ Session: ${session.session}\n`)

  // 3. Create Programs
  console.log('3. Creating programs...')
  const programs = [
    {
      type: 'NCE',
      name: 'NCE',
      fullName: 'Nigeria Certificate in Education',
      award: 'NCE',
      duration: 3,
      totalSemesters: 6,
      gradingStandard: 'NCCE',
      minPassMark: 40,
      passGrade: 'E',
      regulatoryBody: 'NCCE'
    },
    {
      type: 'DIPLOMA',
      name: 'Diploma',
      fullName: 'National Diploma in Education',
      award: 'ND',
      duration: 2,
      totalSemesters: 4,
      gradingStandard: 'NBTE',
      minPassMark: 40,
      passGrade: 'D',
      regulatoryBody: 'NBTE'
    },
    {
      type: 'B_ED',
      name: 'B.Ed',
      fullName: 'Bachelor of Education',
      award: 'B.Ed',
      duration: 4,
      totalSemesters: 8,
      gradingStandard: 'NUC',
      minPassMark: 45,
      passGrade: 'D',
      regulatoryBody: 'NUC'
    },
    {
      type: 'B_SC',
      name: 'B.Sc',
      fullName: 'Bachelor of Science in Education',
      award: 'B.Sc(Ed)',
      duration: 4,
      totalSemesters: 8,
      gradingStandard: 'NUC',
      minPassMark: 45,
      passGrade: 'D',
      regulatoryBody: 'NUC'
    }
  ]

  for (const program of programs) {
    await prisma.program.upsert({
      where: { type: program.type },
      update: program,
      create: program
    })
  }
  console.log(`   ✅ ${programs.length} programs created\n`)

  // 4. Create Sample Courses (with program relation)
  console.log('4. Creating courses...')
  const nceProgram = await prisma.program.findUnique({ where: { type: 'NCE' } })
  const bedProgram = await prisma.program.findUnique({ where: { type: 'B_ED' } })
  const diplomaProgram = await prisma.program.findUnique({ where: { type: 'DIPLOMA' } })
  
  const courses = [
    // NCE Courses
    { code: 'EDU101', title: 'Introduction to Education', creditUnit: 2, category: 'CORE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU102', title: 'Educational Psychology', creditUnit: 2, category: 'CORE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU201', title: 'Curriculum Development', creditUnit: 2, category: 'CORE', level: 'NCE II', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'GSE101', title: 'Use of English', creditUnit: 2, category: 'GSE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'GSE102', title: 'Computer Education', creditUnit: 2, category: 'GSE', level: 'NCE I', semester: '2nd Semester', programId: nceProgram?.id },
    // B.Ed Courses
    { code: 'BED101', title: 'Foundations of Education', creditUnit: 3, category: 'CORE', level: '100L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'BED201', title: 'Educational Psychology', creditUnit: 3, category: 'CORE', level: '200L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'GST101', title: 'Use of English', creditUnit: 2, category: 'GST', level: '100L', semester: '1st Semester', programId: bedProgram?.id },
    // Diploma Courses
    { code: 'COM101', title: 'Introduction to Computing', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '1st Semester', programId: diplomaProgram?.id },
    { code: 'COM102', title: 'Computer Programming', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '2nd Semester', programId: diplomaProgram?.id }
  ].filter(c => c.programId)

  for (const course of courses) {
    await prisma.course.upsert({
      where: { code: course.code },
      update: course,
      create: course as any
    })
  }
  console.log(`   ✅ ${courses.length} courses created\n`)

  // 5. Create Fee Structures
  console.log('5. Creating fee structures...')
  const feeStructures = [
    { feeName: 'Application Fee', feeType: 'application', amount: 2000, isMandatory: true },
    { feeName: 'Acceptance Fee', feeType: 'acceptance', amount: 15000, isMandatory: true },
    { feeName: 'NCE Tuition', feeType: 'tuition', amount: 45000, programType: 'NCE', isMandatory: true, isRecurring: true },
    { feeName: 'NCE Registration', feeType: 'registration', amount: 5000, programType: 'NCE', isMandatory: true, isRecurring: true },
    { feeName: 'Diploma Tuition', feeType: 'tuition', amount: 55000, programType: 'DIPLOMA', isMandatory: true, isRecurring: true },
    { feeName: 'B.Ed Tuition', feeType: 'tuition', amount: 75000, programType: 'B_ED', isMandatory: true, isRecurring: true },
    { feeName: 'B.Sc Tuition', feeType: 'tuition', amount: 85000, programType: 'B_SC', isMandatory: true, isRecurring: true },
    { feeName: 'Library Fee', feeType: 'library', amount: 5000, isMandatory: true, isRecurring: true },
    { feeName: 'Examination Fee', feeType: 'exam', amount: 7000, isMandatory: true, isRecurring: true }
  ]

  for (const fee of feeStructures) {
    await prisma.feeStructure.upsert({
      where: {
        programType_feeType_session_semester_level: {
          programType: fee.programType || 'ALL',
          feeType: fee.feeType,
          session: '2024/2025',
          semester: '1st Semester',
          level: 'ALL'
        }
      },
      update: fee,
      create: {
        ...fee,
        programType: fee.programType || null,
        session: '2024/2025',
        semester: '1st Semester'
      }
    })
  }
  console.log(`   ✅ ${feeStructures.length} fee structures created\n`)

  // 6. Create Sample Announcements
  console.log('6. Creating announcements...')
  const announcements = [
    {
      id: 'ann-1',
      title: 'First Semester Examination Schedule Released',
      content: 'The examination schedule for the first semester has been released. All students are advised to check their exam timetables through the student portal.',
      type: 'important_notice',
      priority: 'urgent',
      targetAudience: 'all',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: true,
      status: 'published',
      authorId: admin.id,
      authorName: admin.name,
      publishedAt: new Date()
    },
    {
      id: 'ann-2',
      title: 'Course Registration Deadline Extended',
      content: 'The deadline for course registration has been extended. Students who have not completed their registration are advised to do so immediately.',
      type: 'announcement',
      priority: 'high',
      targetAudience: 'students',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: true,
      status: 'published',
      authorId: admin.id,
      authorName: admin.name,
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    },
    {
      id: 'ann-3',
      title: 'ID Card Collection Notice',
      content: 'All students who have paid their school fees can now collect their ID cards from the Student Affairs office.',
      type: 'announcement',
      priority: 'normal',
      targetAudience: 'students',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: false,
      status: 'published',
      authorId: admin.id,
      authorName: admin.name,
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    },
    {
      id: 'ann-4',
      title: 'Library Extended Hours',
      content: 'The College Library will operate extended hours during the examination period from 8:00 AM to 10:00 PM.',
      type: 'announcement',
      priority: 'normal',
      targetAudience: 'students',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: false,
      status: 'published',
      authorId: admin.id,
      authorName: admin.name,
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    }
  ]

  for (const announcement of announcements) {
    await prisma.announcement.upsert({
      where: { id: announcement.id },
      update: announcement,
      create: announcement
    })
  }
  console.log(`   ✅ ${announcements.length} announcements created\n`)

  // 7. Create Sample Students
  console.log('7. Creating sample students...')
  const studentPassword = await bcrypt.hash('password123', 10)
  const sampleStudents = [
    { fullName: 'Ahmad Mohammed', email: 'ahmad.mohammed@student.turath.edu.ng', phone: '+2348012345678', stateOfOrigin: 'Kano', course: 'Computer Science Education', programType: 'NCE', currentLevel: 'NCE I', status: 'approved', matricNumber: 'NCE/2024/001' },
    { fullName: 'Fatima Ibrahim', email: 'fatima.ibrahim@student.turath.edu.ng', phone: '+2348023456789', stateOfOrigin: 'Kaduna', course: 'Islamic Studies Education', programType: 'NCE', currentLevel: 'NCE II', status: 'approved', matricNumber: 'NCE/2024/002' },
    { fullName: 'Usman Abdullahi', email: 'usman.abdullahi@student.turath.edu.ng', phone: '+2348034567890', stateOfOrigin: 'Jigawa', course: 'Mathematics Education', programType: 'B_ED', currentLevel: '200L', status: 'approved', matricNumber: 'BED/2024/001' },
    { fullName: 'Aisha Musa', email: 'aisha.musa@student.turath.edu.ng', phone: '+2348045678901', stateOfOrigin: 'Katsina', course: 'English Language Education', programType: 'NCE', currentLevel: 'NCE I', status: 'pending', matricNumber: null },
    { fullName: 'Bello Yusuf', email: 'bello.yusuf@student.turath.edu.ng', phone: '+2348056789012', stateOfOrigin: 'Sokoto', course: 'Computer Science', programType: 'DIPLOMA', currentLevel: 'ND I', status: 'approved', matricNumber: 'ND/2024/001' }
  ]

  for (const student of sampleStudents) {
    await prisma.student.upsert({
      where: { email: student.email },
      update: student,
      create: {
        ...student,
        password: studentPassword,
        applicationNumber: student.matricNumber || `APP/${Date.now()}`,
        currentSession: '2024/2025',
        currentSemester: '1st Semester'
      }
    })
  }
  console.log(`   ✅ ${sampleStudents.length} sample students created\n`)

  // 8. Create Exam Timetables
  console.log('8. Creating exam timetables...')
  const examDate = new Date()
  examDate.setDate(examDate.getDate() + 7)

  const existingCourses = await prisma.course.findMany({ take: 5 })
  const venues = ['Main Hall A', 'Main Hall B', 'Lecture Theatre 1', 'Computer Lab']
  const times = [
    { start: '09:00', end: '12:00' },
    { start: '12:30', end: '15:30' }
  ]

  let examCount = 0
  for (let i = 0; i < Math.min(existingCourses.length, 4); i++) {
    const course = existingCourses[i]
    const date = new Date(examDate)
    date.setDate(date.getDate() + Math.floor(i / 2))
    
    // Skip weekends
    while (date.getDay() === 0 || date.getDay() === 6) {
      date.setDate(date.getDate() + 1)
    }

    await prisma.examTimetable.create({
      data: {
        courseId: course.id,
        examType: 'regular',
        session: '2024/2025',
        semester: '1st Semester',
        examDate: date,
        startTime: times[i % 2].start,
        endTime: times[i % 2].end,
        venue: venues[i % venues.length],
        status: 'scheduled',
        instructions: 'Bring your ID card and writing materials. Mobile phones are not allowed.',
        createdBy: admin.id,
        creatorName: admin.name
      }
    })
    examCount++
  }
  console.log(`   ✅ ${examCount} exam schedules created\n`)

  // 9. Create Sample Assignments
  console.log('9. Creating assignments...')
  const assignments = [
    {
      title: 'Educational Psychology Essay',
      description: 'Write a 1500-word essay on cognitive development theories in Nigerian schools.',
      assignmentType: 'homework',
      maxScore: 100,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      allowLateSubmission: true,
      latePenalty: 5,
      status: 'active',
      createdBy: admin.id,
      creatorName: 'Dr. Adebayo'
    },
    {
      title: 'Curriculum Development Project',
      description: 'Design a comprehensive curriculum for a subject of your choice.',
      assignmentType: 'project',
      maxScore: 100,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      allowLateSubmission: false,
      latePenalty: 0,
      status: 'active',
      createdBy: admin.id,
      creatorName: 'Prof. Ibrahim'
    }
  ]

  for (let i = 0; i < Math.min(existingCourses.length, assignments.length); i++) {
    await prisma.assignment.create({
      data: {
        ...assignments[i],
        courseId: existingCourses[i].id
      }
    })
  }
  console.log(`   ✅ ${assignments.length} assignments created\n`)

  console.log('🎉 Comprehensive seed completed successfully!\n')
  console.log('📋 Summary:')
  console.log('   - 1 Admin user (admin@turathcollege.edu.ng / admin123)')
  console.log('   - 4 Programs (NCE, Diploma, B.Ed, B.Sc)')
  console.log('   - 12 Courses')
  console.log('   - 9 Fee structures')
  console.log('   - 4 Announcements')
  console.log('   - 5 Sample students (password: password123)')
  console.log('   - 4 Exam schedules')
  console.log('   - 2 Assignments')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
