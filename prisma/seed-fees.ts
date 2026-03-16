import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('Seeding fee structures...')

  // Default fee structures for all programs
  const feeStructures = [
    // Application Fee (Common to all)
    {
      programType: null, // All programs
      feeName: 'Application Fee',
      feeType: 'application',
      amount: 2000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: false,
      description: 'Initial application processing fee for all new students'
    },

    // Acceptance Fee (Common to all)
    {
      programType: null,
      feeName: 'Acceptance Fee',
      feeType: 'acceptance',
      amount: 15000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: false,
      description: 'Acceptance fee for admitted students'
    },

    // NCE Program Fees
    {
      programType: 'NCE',
      feeName: 'NCE School Fees (Per Semester)',
      feeType: 'tuition',
      amount: 45000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Tuition fee for NCE students per semester'
    },
    {
      programType: 'NCE',
      feeName: 'NCE Registration Fee',
      feeType: 'registration',
      amount: 5000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Course registration fee for NCE students'
    },
    {
      programType: 'NCE',
      feeName: 'NCE Library Fee',
      feeType: 'library',
      amount: 3000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Library access fee for NCE students'
    },
    {
      programType: 'NCE',
      feeName: 'NCE Examination Fee',
      feeType: 'exam',
      amount: 5000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Examination processing fee for NCE students'
    },

    // Diploma Program Fees
    {
      programType: 'DIPLOMA',
      feeName: 'Diploma School Fees (Per Semester)',
      feeType: 'tuition',
      amount: 55000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Tuition fee for Diploma students per semester'
    },
    {
      programType: 'DIPLOMA',
      feeName: 'Diploma Registration Fee',
      feeType: 'registration',
      amount: 5000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Course registration fee for Diploma students'
    },
    {
      programType: 'DIPLOMA',
      feeName: 'Diploma Laboratory Fee',
      feeType: 'lab',
      amount: 10000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Laboratory access fee for Diploma students'
    },
    {
      programType: 'DIPLOMA',
      feeName: 'Diploma Examination Fee',
      feeType: 'exam',
      amount: 5000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Examination processing fee for Diploma students'
    },

    // B.Ed Program Fees
    {
      programType: 'B_ED',
      feeName: 'B.Ed School Fees (Per Semester)',
      feeType: 'tuition',
      amount: 75000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Tuition fee for B.Ed students per semester'
    },
    {
      programType: 'B_ED',
      feeName: 'B.Ed Registration Fee',
      feeType: 'registration',
      amount: 7000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Course registration fee for B.Ed students'
    },
    {
      programType: 'B_ED',
      feeName: 'B.Ed Library Fee',
      feeType: 'library',
      amount: 5000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Library access fee for B.Ed students'
    },
    {
      programType: 'B_ED',
      feeName: 'B.Ed Teaching Practice Fee',
      feeType: 'lab',
      amount: 15000,
      session: null,
      semester: null,
      level: '300L',
      isMandatory: true,
      isRecurring: false,
      description: 'Teaching practice supervision fee for B.Ed students'
    },
    {
      programType: 'B_ED',
      feeName: 'B.Ed Examination Fee',
      feeType: 'exam',
      amount: 7000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Examination processing fee for B.Ed students'
    },

    // B.Sc Program Fees
    {
      programType: 'B_SC',
      feeName: 'B.Sc School Fees (Per Semester)',
      feeType: 'tuition',
      amount: 85000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Tuition fee for B.Sc students per semester'
    },
    {
      programType: 'B_SC',
      feeName: 'B.Sc Registration Fee',
      feeType: 'registration',
      amount: 7000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Course registration fee for B.Sc students'
    },
    {
      programType: 'B_SC',
      feeName: 'B.Sc Laboratory Fee',
      feeType: 'lab',
      amount: 20000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Laboratory access fee for B.Sc students'
    },
    {
      programType: 'B_SC',
      feeName: 'B.Sc Library Fee',
      feeType: 'library',
      amount: 5000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Library access fee for B.Sc students'
    },
    {
      programType: 'B_SC',
      feeName: 'B.Sc Examination Fee',
      feeType: 'exam',
      amount: 7000,
      session: null,
      semester: null,
      level: null,
      isMandatory: true,
      isRecurring: true,
      description: 'Examination processing fee for B.Sc students'
    }
  ]

  // Create or update fee structures
  for (const fee of feeStructures) {
    try {
      // Check if fee structure already exists
      const existing = await db.feeStructure.findFirst({
        where: {
          programType: fee.programType,
          feeType: fee.feeType,
          session: fee.session,
          semester: fee.semester,
          level: fee.level
        }
      })

      if (existing) {
        // Update existing
        await db.feeStructure.update({
          where: { id: existing.id },
          data: {
            feeName: fee.feeName,
            amount: fee.amount,
            isMandatory: fee.isMandatory,
            isRecurring: fee.isRecurring,
            description: fee.description,
            isActive: true
          }
        })
        console.log(`✓ Updated: ${fee.feeName} (${fee.programType || 'All Programs'})`)
      } else {
        // Create new
        await db.feeStructure.create({
          data: fee
        })
        console.log(`✓ Created: ${fee.feeName} (${fee.programType || 'All Programs'})`)
      }
    } catch (error) {
      console.log(`✗ Failed: ${fee.feeName} -`, error)
    }
  }

  console.log('\n✅ Fee structures seed completed!')
  console.log('\nSummary:')
  console.log('- Application Fee: ₦2,000 (All Programs)')
  console.log('- Acceptance Fee: ₦15,000 (All Programs)')
  console.log('- NCE Tuition: ₦45,000/semester')
  console.log('- Diploma Tuition: ₦55,000/semester')
  console.log('- B.Ed Tuition: ₦75,000/semester')
  console.log('- B.Sc Tuition: ₦85,000/semester')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
