import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch admission settings
export async function GET() {
  try {
    // Get the active admission settings
    let settings = await db.admissionSetting.findFirst({
      where: { isActive: true }
    })

    // If no settings exist, create default
    if (!settings) {
      settings = await db.admissionSetting.create({
        data: {
          isAdmissionOpen: true,
          currentSession: '2024/2025',
          currentSemester: '1st Semester',
          applicationFeeAmount: 1000,
          semesterRegFeeAmount: 50000,
          acceptanceFeeAmount: 25000,
          admissionClosedMessage: 'Admission is currently closed. Please check back later.',
          isActive: true
        }
      })
    }

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Fetch admission settings error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update admission settings
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { adminId, ...data } = body

    // Get current active settings
    let settings = await db.admissionSetting.findFirst({
      where: { isActive: true }
    })

    if (!settings) {
      // Create new settings if none exist
      settings = await db.admissionSetting.create({
        data: {
          ...data,
          updatedBy: adminId,
          isActive: true
        }
      })
    } else {
      // Update existing settings
      settings = await db.admissionSetting.update({
        where: { id: settings.id },
        data: {
          ...data,
          updatedBy: adminId,
          updatedAt: new Date()
        }
      })
    }

    return NextResponse.json({
      message: 'Admission settings updated successfully',
      settings
    })
  } catch (error) {
    console.error('Update admission settings error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Toggle admission open/close
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, adminId, customMessage } = body

    // Get current active settings
    let settings = await db.admissionSetting.findFirst({
      where: { isActive: true }
    })

    const isOpen = action === 'open'

    if (!settings) {
      settings = await db.admissionSetting.create({
        data: {
          isAdmissionOpen: isOpen,
          admissionClosedMessage: customMessage || (isOpen ? null : 'Admission is currently closed. Please check back later.'),
          updatedBy: adminId,
          isActive: true
        }
      })
    } else {
      settings = await db.admissionSetting.update({
        where: { id: settings.id },
        data: {
          isAdmissionOpen: isOpen,
          admissionClosedMessage: customMessage !== undefined ? customMessage : settings.admissionClosedMessage,
          updatedBy: adminId,
          updatedAt: new Date()
        }
      })
    }

    return NextResponse.json({
      message: `Admission ${isOpen ? 'opened' : 'closed'} successfully`,
      settings
    })
  } catch (error) {
    console.error('Toggle admission error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
