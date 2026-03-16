import { db } from '../src/lib/db'

async function main() {
  // Get existing programs
  const programs = await db.program.findMany()
  
  if (programs.length === 0) {
    console.log('No programs found. Please run the main seed first.')
    return
  }

  const nceProgram = programs.find(p => p.type === 'NCE')
  const diplomaProgram = programs.find(p => p.type === 'DIPLOMA')
  const bedProgram = programs.find(p => p.type === 'B_ED')
  const bscProgram = programs.find(p => p.type === 'B_SC')

  // Sample NCE Courses
  const nceCourses = [
    // NCE I - 1st Semester
    { code: 'EDU101', title: 'Introduction to Education', creditUnit: 2, category: 'CORE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'GSE101', title: 'English Language I', creditUnit: 2, category: 'GSE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'GSE103', title: 'Mathematics I', creditUnit: 2, category: 'GSE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU103', title: 'History of Education in Nigeria', creditUnit: 2, category: 'CORE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU105', title: 'Educational Technology', creditUnit: 2, category: 'CORE', level: 'NCE I', semester: '1st Semester', programId: nceProgram?.id },
    
    // NCE I - 2nd Semester
    { code: 'EDU102', title: 'Educational Psychology', creditUnit: 2, category: 'CORE', level: 'NCE I', semester: '2nd Semester', programId: nceProgram?.id },
    { code: 'GSE102', title: 'English Language II', creditUnit: 2, category: 'GSE', level: 'NCE I', semester: '2nd Semester', programId: nceProgram?.id },
    { code: 'GSE104', title: 'Mathematics II', creditUnit: 2, category: 'GSE', level: 'NCE I', semester: '2nd Semester', programId: nceProgram?.id },
    { code: 'EDU104', title: 'Sociology of Education', creditUnit: 2, category: 'CORE', level: 'NCE I', semester: '2nd Semester', programId: nceProgram?.id },
    
    // NCE II - 1st Semester
    { code: 'EDU201', title: 'Curriculum Development', creditUnit: 2, category: 'CORE', level: 'NCE II', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU203', title: 'Educational Administration', creditUnit: 2, category: 'CORE', level: 'NCE II', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'GSE201', title: 'Use of English III', creditUnit: 2, category: 'GSE', level: 'NCE II', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU205', title: 'Teaching Practice I', creditUnit: 4, category: 'CORE', level: 'NCE II', semester: '1st Semester', programId: nceProgram?.id },
    
    // NCE II - 2nd Semester
    { code: 'EDU202', title: 'Instructional Methods', creditUnit: 2, category: 'CORE', level: 'NCE II', semester: '2nd Semester', programId: nceProgram?.id },
    { code: 'EDU204', title: 'Measurement and Evaluation', creditUnit: 2, category: 'CORE', level: 'NCE II', semester: '2nd Semester', programId: nceProgram?.id },
    { code: 'GSE202', title: 'Computer Education', creditUnit: 2, category: 'GSE', level: 'NCE II', semester: '2nd Semester', programId: nceProgram?.id },
    
    // NCE III - 1st Semester
    { code: 'EDU301', title: 'Educational Research Methods', creditUnit: 2, category: 'CORE', level: 'NCE III', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU303', title: 'Guidance and Counseling', creditUnit: 2, category: 'CORE', level: 'NCE III', semester: '1st Semester', programId: nceProgram?.id },
    { code: 'EDU305', title: 'Teaching Practice II', creditUnit: 6, category: 'CORE', level: 'NCE III', semester: '1st Semester', programId: nceProgram?.id },
    
    // NCE III - 2nd Semester
    { code: 'EDU302', title: 'Special Education', creditUnit: 2, category: 'CORE', level: 'NCE III', semester: '2nd Semester', programId: nceProgram?.id },
    { code: 'EDU304', title: 'Comparative Education', creditUnit: 2, category: 'CORE', level: 'NCE III', semester: '2nd Semester', programId: nceProgram?.id },
    { code: 'EDU306', title: 'Research Project', creditUnit: 4, category: 'CORE', level: 'NCE III', semester: '2nd Semester', programId: nceProgram?.id },
  ]

  // Sample Degree Courses (B.Ed)
  const bedCourses = [
    // 100L - 1st Semester
    { code: 'EDU101', title: 'Foundations of Education', creditUnit: 2, category: 'CORE', level: '100L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'GST101', title: 'Use of English I', creditUnit: 2, category: 'GST', level: '100L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'GST103', title: 'Computer Appreciation', creditUnit: 2, category: 'GST', level: '100L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'EDU103', title: 'Nigerian Educational System', creditUnit: 2, category: 'CORE', level: '100L', semester: '1st Semester', programId: bedProgram?.id },
    
    // 100L - 2nd Semester
    { code: 'EDU102', title: 'Educational Psychology', creditUnit: 2, category: 'CORE', level: '100L', semester: '2nd Semester', programId: bedProgram?.id },
    { code: 'GST102', title: 'Use of English II', creditUnit: 2, category: 'GST', level: '100L', semester: '2nd Semester', programId: bedProgram?.id },
    { code: 'EDU104', title: 'Sociology of Education', creditUnit: 2, category: 'CORE', level: '100L', semester: '2nd Semester', programId: bedProgram?.id },
    
    // 200L - 1st Semester
    { code: 'EDU201', title: 'Curriculum Theory and Practice', creditUnit: 3, category: 'CORE', level: '200L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'EDU203', title: 'Educational Technology', creditUnit: 2, category: 'CORE', level: '200L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'GST201', title: 'Nigerian Peoples and Culture', creditUnit: 2, category: 'GST', level: '200L', semester: '1st Semester', programId: bedProgram?.id },
    
    // 200L - 2nd Semester
    { code: 'EDU202', title: 'Educational Administration', creditUnit: 3, category: 'CORE', level: '200L', semester: '2nd Semester', programId: bedProgram?.id },
    { code: 'EDU204', title: 'Tests and Measurement', creditUnit: 2, category: 'CORE', level: '200L', semester: '2nd Semester', programId: bedProgram?.id },
    { code: 'EDU206', title: 'Teaching Practice I', creditUnit: 4, category: 'CORE', level: '200L', semester: '2nd Semester', programId: bedProgram?.id },
    
    // 300L
    { code: 'EDU301', title: 'Educational Research Methods', creditUnit: 3, category: 'CORE', level: '300L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'EDU302', title: 'Guidance and Counseling', creditUnit: 2, category: 'CORE', level: '300L', semester: '2nd Semester', programId: bedProgram?.id },
    { code: 'EDU303', title: 'Teaching Practice II', creditUnit: 6, category: 'CORE', level: '300L', semester: '1st Semester', programId: bedProgram?.id },
    
    // 400L
    { code: 'EDU401', title: 'Philosophy of Education', creditUnit: 2, category: 'CORE', level: '400L', semester: '1st Semester', programId: bedProgram?.id },
    { code: 'EDU402', title: 'Research Project', creditUnit: 6, category: 'CORE', level: '400L', semester: '2nd Semester', programId: bedProgram?.id },
    { code: 'EDU403', title: 'Comparative Education', creditUnit: 2, category: 'CORE', level: '400L', semester: '1st Semester', programId: bedProgram?.id },
  ]

  // Sample Diploma Courses
  const diplomaCourses = [
    // ND I - 1st Semester
    { code: 'COM101', title: 'Introduction to Computer Science', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '1st Semester', programId: diplomaProgram?.id },
    { code: 'COM103', title: 'Computer Programming I', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '1st Semester', programId: diplomaProgram?.id },
    { code: 'MTH101', title: 'Mathematics I', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '1st Semester', programId: diplomaProgram?.id },
    { code: 'GST101', title: 'Communication in English', creditUnit: 2, category: 'GST', level: 'ND I', semester: '1st Semester', programId: diplomaProgram?.id },
    
    // ND I - 2nd Semester
    { code: 'COM102', title: 'Computer Programming II', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '2nd Semester', programId: diplomaProgram?.id },
    { code: 'COM104', title: 'Data Processing', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '2nd Semester', programId: diplomaProgram?.id },
    { code: 'MTH102', title: 'Mathematics II', creditUnit: 3, category: 'CORE', level: 'ND I', semester: '2nd Semester', programId: diplomaProgram?.id },
    
    // ND II - 1st Semester
    { code: 'COM201', title: 'System Analysis and Design', creditUnit: 3, category: 'CORE', level: 'ND II', semester: '1st Semester', programId: diplomaProgram?.id },
    { code: 'COM203', title: 'Database Management', creditUnit: 3, category: 'CORE', level: 'ND II', semester: '1st Semester', programId: diplomaProgram?.id },
    { code: 'COM205', title: 'Operating Systems', creditUnit: 3, category: 'CORE', level: 'ND II', semester: '1st Semester', programId: diplomaProgram?.id },
    
    // ND II - 2nd Semester
    { code: 'COM202', title: 'Web Development', creditUnit: 3, category: 'CORE', level: 'ND II', semester: '2nd Semester', programId: diplomaProgram?.id },
    { code: 'COM204', title: 'Computer Networks', creditUnit: 3, category: 'CORE', level: 'ND II', semester: '2nd Semester', programId: diplomaProgram?.id },
    { code: 'COM206', title: 'Industrial Training', creditUnit: 4, category: 'CORE', level: 'ND II', semester: '2nd Semester', programId: diplomaProgram?.id },
  ]

  // Combine all courses
  const allCourses = [...nceCourses, ...bedCourses, ...diplomaCourses]

  // Create courses
  for (const course of allCourses) {
    try {
      await db.course.upsert({
        where: { code: course.code },
        update: {
          title: course.title,
          creditUnit: course.creditUnit,
          category: course.category,
          level: course.level,
          semester: course.semester,
          programId: course.programId
        },
        create: {
          code: course.code,
          title: course.title,
          creditUnit: course.creditUnit,
          category: course.category,
          level: course.level,
          semester: course.semester,
          programId: course.programId,
          isActive: true
        }
      })
      console.log(`✓ Created course: ${course.code}`)
    } catch (error) {
      console.log(`✗ Failed to create course ${course.code}:`, error)
    }
  }

  console.log(`\n✅ Courses seed completed!`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
