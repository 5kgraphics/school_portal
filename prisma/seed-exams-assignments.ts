import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding exam timetable data...')

  // Get existing courses and students
  const courses = await prisma.course.findMany({
    where: { isActive: true },
    take: 10
  })

  console.log(`Found ${courses.length} courses`)

  if (courses.length === 0) {
    console.log('No courses found. Skipping exam timetable seeding.')
    return
  }

  // Clear existing exam timetables
  await prisma.examTimetable.deleteMany({})
  console.log('Cleared existing exam timetables')

  // Create sample exam timetables for the next 2 weeks
  const examSchedules = []
  const venues = ['Main Hall A', 'Main Hall B', 'Lecture Theatre 1', 'Lecture Theatre 2', 'Computer Lab', 'Science Lab']
  const times = [
    { start: '09:00', end: '12:00' },
    { start: '12:30', end: '15:30' },
    { start: '16:00', end: '19:00' }
  ]

  let examDate = new Date()
  examDate.setDate(examDate.getDate() + 7) // Start exams in 7 days

  for (let i = 0; i < Math.min(courses.length, 15); i++) {
    // Skip weekends
    while (examDate.getDay() === 0 || examDate.getDay() === 6) {
      examDate.setDate(examDate.getDate() + 1)
    }

    const course = courses[i]
    const venue = venues[i % venues.length]
    const time = times[i % times.length]

    examSchedules.push({
      courseId: course.id,
      examType: 'regular',
      session: '2024/2025',
      semester: '1st Semester',
      examDate: new Date(examDate),
      startTime: time.start,
      endTime: time.end,
      venue,
      status: 'scheduled',
      instructions: 'Students must bring their ID cards, examination docket, and writing materials. Mobile phones and electronic devices are not allowed in the examination hall. Arrive at least 30 minutes before the start of the examination.',
      createdBy: 'admin-001',
      creatorName: 'Examination Officer'
    })

    // Move to next slot
    if ((i + 1) % 3 === 0) {
      examDate.setDate(examDate.getDate() + 1)
    }
  }

  // Create exam timetables
  for (const schedule of examSchedules) {
    await prisma.examTimetable.create({
      data: schedule
    })
  }

  console.log(`✅ Created ${examSchedules.length} exam schedules`)

  // Create sample assignments
  console.log('Creating sample assignments...')
  
  await prisma.assignment.deleteMany({})
  
  const assignmentTypes = ['homework', 'project', 'quiz', 'test']
  const assignments = [
    {
      courseId: courses[0]?.id,
      title: 'Introduction to Educational Psychology - Essay',
      description: 'Write a 1500-word essay on the application of cognitive development theories in Nigerian secondary schools. Discuss Piaget\'s stages of development and how they apply to teaching strategies. Use APA 7th edition referencing format.',
      assignmentType: 'homework',
      maxScore: 100,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      allowLateSubmission: true,
      latePenalty: 5,
      status: 'active',
      createdBy: 'admin-001',
      creatorName: 'Dr. Adebayo'
    },
    {
      courseId: courses[1]?.id,
      title: 'Curriculum Development Project',
      description: 'Design a comprehensive curriculum for a subject of your choice at the senior secondary school level. Include objectives, content outline, teaching methods, and assessment strategies. Submit as a group project (maximum 4 members).',
      assignmentType: 'project',
      maxScore: 100,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      allowLateSubmission: false,
      latePenalty: 0,
      status: 'active',
      createdBy: 'admin-001',
      creatorName: 'Prof. Ibrahim'
    },
    {
      courseId: courses[2]?.id,
      title: 'Educational Technology Quiz',
      description: 'Online quiz covering modules 1-5. The quiz consists of 50 multiple choice questions on the integration of technology in education, including LMS platforms, digital assessment tools, and multimedia learning.',
      assignmentType: 'quiz',
      maxScore: 50,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      allowLateSubmission: false,
      latePenalty: 0,
      status: 'active',
      createdBy: 'admin-001',
      creatorName: 'Dr. Fatima'
    },
    {
      courseId: courses[3]?.id,
      title: 'Teaching Practice Report',
      description: 'Submit a comprehensive report of your 6-week teaching practice experience. Include lesson plans, reflective journal, student assessment records, and mentor feedback forms. Minimum 20 pages.',
      assignmentType: 'project',
      maxScore: 100,
      dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      allowLateSubmission: true,
      latePenalty: 10,
      status: 'active',
      createdBy: 'admin-001',
      creatorName: 'Dr. Mohammed'
    },
    {
      courseId: courses[4]?.id,
      title: 'Classroom Management Test',
      description: 'Written test covering classroom management theories, behavior modification techniques, and practical scenarios. The test will be administered in the examination hall.',
      assignmentType: 'test',
      maxScore: 40,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      allowLateSubmission: false,
      latePenalty: 0,
      status: 'active',
      createdBy: 'admin-001',
      creatorName: 'Dr. Aisha'
    }
  ].filter(a => a.courseId)

  for (const assignment of assignments) {
    await prisma.assignment.create({
      data: assignment
    })
  }

  console.log(`✅ Created ${assignments.length} assignments`)

  console.log('🎉 Exam timetable and assignment seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
