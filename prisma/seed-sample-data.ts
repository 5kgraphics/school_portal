import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding sample data...')

  // Create sample announcements
  const announcements = [
    {
      title: 'First Semester Examination Schedule Released',
      content: 'The examination schedule for the first semester of 2024/2025 academic session has been released. All students are advised to check their exam timetables through the student portal. examinations commence on March 15, 2025. Ensure all school fees are paid before the examination date.',
      type: 'important_notice',
      priority: 'urgent',
      targetAudience: 'all',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: true,
      status: 'published',
      authorId: 'admin-001',
      authorName: 'Academic Affairs',
      publishedAt: new Date()
    },
    {
      title: 'Course Registration Deadline Extended',
      content: 'The deadline for course registration has been extended to February 28, 2025. Students who have not completed their course registration are advised to do so immediately. Late registration will attract a penalty fee of ₦5,000.',
      type: 'announcement',
      priority: 'high',
      targetAudience: 'students',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: true,
      status: 'published',
      authorId: 'admin-001',
      authorName: 'Registry Department',
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    },
    {
      title: 'ID Card Collection Notice',
      content: 'All students who have paid their school fees can now collect their ID cards from the Student Affairs office. Please come with your payment receipt and a passport photograph. Collection hours are from 9:00 AM to 3:00 PM, Monday to Friday.',
      type: 'announcement',
      priority: 'normal',
      targetAudience: 'students',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: false,
      status: 'published',
      authorId: 'admin-001',
      authorName: 'Student Affairs',
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
    },
    {
      title: 'Annual Lecture Series: Education in the 21st Century',
      content: 'The College invites all students and staff to the Annual Lecture Series featuring renowned educationist Prof. Aisha Mohammed. The lecture will hold on March 5, 2025, at the Main Auditorium by 10:00 AM. Theme: "Transforming Education for Sustainable Development in Nigeria". Attendance is mandatory for all education students.',
      type: 'event',
      priority: 'normal',
      targetAudience: 'all',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: false,
      status: 'published',
      authorId: 'admin-001',
      authorName: 'Public Relations',
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
    },
    {
      title: 'Library Extended Hours During Examination Period',
      content: 'The College Library will operate extended hours from March 10 to April 10, 2025. Opening hours will be 8:00 AM to 10:00 PM, Monday to Saturday. Students are encouraged to utilize the library resources for their examination preparation. E-library resources are also available 24/7 through the student portal.',
      type: 'announcement',
      priority: 'normal',
      targetAudience: 'students',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: false,
      status: 'published',
      authorId: 'admin-001',
      authorName: 'Library Services',
      publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // 10 days ago
    },
    {
      title: 'Scholarship Opportunity for Education Students',
      content: 'The Federal Government Scholarship Board announces scholarship opportunities for students studying Education-related courses. Eligible students should apply through the scholarship board portal before March 31, 2025. Requirements include: minimum CGPA of 3.5, evidence of indigenship, and admission letter. Visit the scholarship board website for more details.',
      type: 'news',
      priority: 'high',
      targetAudience: 'students',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: false,
      status: 'published',
      authorId: 'admin-001',
      authorName: 'Scholarship Unit',
      publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) // 14 days ago
    }
  ]

  console.log('Creating sample announcements...')
  for (const announcement of announcements) {
    await prisma.announcement.upsert({
      where: { id: `announcement-${announcement.title.slice(0, 20)}` },
      update: announcement,
      create: {
        ...announcement,
        id: `announcement-${announcement.title.slice(0, 20)}`
      }
    })
  }

  console.log(`✅ Created ${announcements.length} announcements`)

  // Get existing students and courses for sample attendance
  const students = await prisma.student.findMany({
    where: { status: 'approved' },
    take: 10
  })

  const courses = await prisma.course.findMany({
    where: { isActive: true },
    take: 5
  })

  // Create sample attendance if we have students and courses
  if (students.length > 0 && courses.length > 0) {
    console.log('Creating sample attendance records...')
    
    const attendanceRecords = []
    const statuses = ['present', 'present', 'present', 'present', 'late', 'absent', 'excused']
    
    // Create attendance for the past 2 weeks
    for (let day = 0; day < 10; day++) {
      const date = new Date()
      date.setDate(date.getDate() - day)
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue
      
      for (const course of courses.slice(0, 3)) { // Only first 3 courses
        for (const student of students) {
          const status = statuses[Math.floor(Math.random() * statuses.length)]
          attendanceRecords.push({
            studentId: student.id,
            courseId: course.id,
            date: date,
            status,
            remarks: status === 'absent' ? 'Sick' : status === 'late' ? 'Traffic delay' : null,
            recordedBy: 'admin-001',
            recorderName: 'System Admin'
          })
        }
      }
    }

    // Clear existing attendance first
    await prisma.attendance.deleteMany({})
    
    // Create attendance records in batches
    for (const record of attendanceRecords) {
      try {
        await prisma.attendance.create({
          data: record
        })
      } catch (e) {
        // Skip duplicates
      }
    }

    console.log(`✅ Created ${attendanceRecords.length} attendance records`)
  }

  console.log('🎉 Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
