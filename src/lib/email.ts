import { db } from '@/lib/db'

export interface EmailPayload {
  to: string
  subject: string
  html: string
  recipientName?: string
  recipientType?: 'student' | 'admin'
  studentId?: string
  adminId?: string
  template?: string
}

// Email templates
export const EmailTemplates = {
  applicationSubmitted: (data: { fullName: string; applicationNumber: string; course: string }) => ({
    subject: 'Application Received - Turath College of Education',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #166534, #15803d); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Turath College of Education</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Application Received</p>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #166534; margin-top: 0;">Dear ${data.fullName},</h2>
          <p>Thank you for applying to Turath College of Education. Your application has been received successfully.</p>
          
          <div style="background: #f0fdf4; border-left: 4px solid #166534; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #166534;">Application Details</h3>
            <p style="margin: 5px 0;"><strong>Application Number:</strong> ${data.applicationNumber}</p>
            <p style="margin: 5px 0;"><strong>Course:</strong> ${data.course}</p>
          </div>
          
          <h3 style="color: #333;">Next Steps:</h3>
          <ol style="color: #666;">
            <li>Complete your application fee payment (₦1,000)</li>
            <li>Fill out the registration form after payment</li>
            <li>Wait for application review and approval</li>
          </ol>
          
          <p style="background: #fffbeb; padding: 15px; border-radius: 5px; color: #92400e;">
            <strong>Important:</strong> Please keep your application number safe. You will need it to login to the student portal.
          </p>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://turathcollege.edu.ng/student" style="background: #166534; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Login to Portal</a>
          </div>
          
          <p style="margin-top: 30px; color: #666; font-size: 14px;">
            If you have any questions, please contact us at:<br>
            Email: admissions@turathcollege.edu.ng<br>
            Phone: +234 XXX XXX XXXX
          </p>
        </div>
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          © ${new Date().getFullYear()} Turath College of Education. All rights reserved.
        </div>
      </div>
    `
  }),

  applicationApproved: (data: { fullName: string; applicationNumber: string; matricNumber: string; course: string }) => ({
    subject: '🎉 Congratulations! Application Approved - Turath College of Education',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #166534, #15803d); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">🎉 Congratulations!</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">Your Application Has Been Approved</p>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #166534; margin-top: 0;">Dear ${data.fullName},</h2>
          <p>We are delighted to inform you that your application to Turath College of Education has been <strong style="color: #166534;">APPROVED</strong>!</p>
          
          <div style="background: #f0fdf4; border-left: 4px solid #166534; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #166534;">Your Details</h3>
            <p style="margin: 5px 0;"><strong>Application Number:</strong> ${data.applicationNumber}</p>
            <p style="margin: 5px 0;"><strong>Matric Number:</strong> ${data.matricNumber}</p>
            <p style="margin: 5px 0;"><strong>Course:</strong> ${data.course}</p>
          </div>
          
          <h3 style="color: #333;">Important Information:</h3>
          <ul style="color: #666;">
            <li>Your matriculation number is your official student ID</li>
            <li>Use either your application number or matric number to login</li>
            <li>Complete your semester registration to begin your studies</li>
          </ul>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://turathcollege.edu.ng/student" style="background: #166534; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Access Student Portal</a>
          </div>
          
          <p style="margin-top: 30px; color: #666; text-align: center;">
            Welcome to Turath College of Education!<br>
            We look forward to your success.
          </p>
        </div>
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          © ${new Date().getFullYear()} Turath College of Education. All rights reserved.
        </div>
      </div>
    `
  }),

  applicationRejected: (data: { fullName: string; applicationNumber: string; reason?: string }) => ({
    subject: 'Application Status Update - Turath College of Education',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #991b1b, #b91c1c); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Application Status Update</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #991b1b; margin-top: 0;">Dear ${data.fullName},</h2>
          <p>We regret to inform you that your application to Turath College of Education was not successful at this time.</p>
          
          <div style="background: #fef2f2; border-left: 4px solid #991b1b; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #991b1b;">Application Details</h3>
            <p style="margin: 5px 0;"><strong>Application Number:</strong> ${data.applicationNumber}</p>
            ${data.reason ? `<p style="margin: 5px 0;"><strong>Reason:</strong> ${data.reason}</p>` : ''}
          </div>
          
          <p style="color: #666;">We encourage you to:</p>
          <ul style="color: #666;">
            <li>Review your application and ensure all requirements are met</li>
            <li>Consider reapplying for the next admission session</li>
            <li>Contact admissions office for further clarification</li>
          </ul>
          
          <p style="margin-top: 30px; color: #666;">
            If you have any questions, please contact us at:<br>
            Email: admissions@turathcollege.edu.ng<br>
            Phone: +234 XXX XXX XXXX
          </p>
        </div>
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          © ${new Date().getFullYear()} Turath College of Education. All rights reserved.
        </div>
      </div>
    `
  }),

  paymentConfirmed: (data: { fullName: string; invoiceId: string; amount: number; purpose: string }) => ({
    subject: 'Payment Confirmed - Turath College of Education',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #166534, #15803d); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">✅ Payment Confirmed</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #166534; margin-top: 0;">Dear ${data.fullName},</h2>
          <p>Your payment has been confirmed successfully.</p>
          
          <div style="background: #f0fdf4; border-left: 4px solid #166534; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #166534;">Payment Details</h3>
            <p style="margin: 5px 0;"><strong>Invoice ID:</strong> ${data.invoiceId}</p>
            <p style="margin: 5px 0;"><strong>Amount:</strong> ₦${data.amount.toLocaleString()}</p>
            <p style="margin: 5px 0;"><strong>Purpose:</strong> ${data.purpose.replace(/_/g, ' ')}</p>
          </div>
          
          <p style="color: #666;">You can now proceed with your registration.</p>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://turathcollege.edu.ng/student" style="background: #166534; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Go to Portal</a>
          </div>
        </div>
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          © ${new Date().getFullYear()} Turath College of Education. All rights reserved.
        </div>
      </div>
    `
  }),

  resultsUploaded: (data: { fullName: string; session: string; semester: string; level: string }) => ({
    subject: 'Results Available - Turath College of Education',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #1e40af, #3b82f6); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">📊 Results Available</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #1e40af; margin-top: 0;">Dear ${data.fullName},</h2>
          <p>Your academic results have been uploaded and are now available for viewing.</p>
          
          <div style="background: #eff6ff; border-left: 4px solid #1e40af; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #1e40af;">Result Details</h3>
            <p style="margin: 5px 0;"><strong>Session:</strong> ${data.session}</p>
            <p style="margin: 5px 0;"><strong>Semester:</strong> ${data.semester}</p>
            <p style="margin: 5px 0;"><strong>Level:</strong> ${data.level}</p>
          </div>
          
          <p style="color: #666;">Login to your student portal to view your detailed results and GPA.</p>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://turathcollege.edu.ng/student" style="background: #1e40af; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">View Results</a>
          </div>
        </div>
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          © ${new Date().getFullYear()} Turath College of Education. All rights reserved.
        </div>
      </div>
    `
  }),

  newAnnouncement: (data: { fullName: string; title: string; summary: string }) => ({
    subject: `📢 ${data.title} - Turath College of Education`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: linear-gradient(135deg, #7c3aed, #8b5cf6); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">📢 Announcement</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #7c3aed; margin-top: 0;">Dear ${data.fullName},</h2>
          
          <div style="background: #f5f3ff; border-left: 4px solid #7c3aed; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #7c3aed;">${data.title}</h3>
            <p style="margin: 0; color: #666;">${data.summary}</p>
          </div>
          
          <p style="color: #666;">Please login to your portal for more details.</p>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="https://turathcollege.edu.ng/student" style="background: #7c3aed; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">View Details</a>
          </div>
        </div>
        <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
          © ${new Date().getFullYear()} Turath College of Education. All rights reserved.
        </div>
      </div>
    `
  })
}

// Function to send email and log it
export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; error?: string }> {
  try {
    // Log email to database
    const emailLog = await db.emailLog.create({
      data: {
        recipientEmail: payload.to,
        recipientName: payload.recipientName,
        recipientType: payload.recipientType || 'student',
        subject: payload.subject,
        template: payload.template,
        content: payload.html,
        status: 'pending',
        studentId: payload.studentId,
        adminId: payload.adminId
      }
    })

    // Send email via API
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: payload.to,
        subject: payload.subject,
        html: payload.html
      })
    })

    const result = await response.json()

    if (response.ok && result.success) {
      // Update log as sent
      await db.emailLog.update({
        where: { id: emailLog.id },
        data: {
          status: 'sent',
          sentAt: new Date()
        }
      })
      return { success: true }
    } else {
      // Update log as failed
      await db.emailLog.update({
        where: { id: emailLog.id },
        data: {
          status: 'failed',
          errorMessage: result.error || 'Unknown error'
        }
      })
      return { success: false, error: result.error }
    }
  } catch (error) {
    console.error('Send email error:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// Function to send email to all students
export async function sendBulkEmail(
  students: Array<{ email: string; fullName: string; id: string }>,
  subject: string,
  html: string,
  template?: string
): Promise<{ sent: number; failed: number }> {
  let sent = 0
  let failed = 0

  for (const student of students) {
    const result = await sendEmail({
      to: student.email,
      subject,
      html: html.replace('{{fullName}}', student.fullName),
      recipientName: student.fullName,
      recipientType: 'student',
      studentId: student.id,
      template
    })

    if (result.success) {
      sent++
    } else {
      failed++
    }

    // Add small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  return { sent, failed }
}
