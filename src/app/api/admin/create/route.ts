import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

// POST /api/admin/create - Create a new admin user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, name, role, requesterRole } = body

    // Validate required fields
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    // Only super_admin can create new admins
    if (requesterRole !== 'super_admin') {
      return NextResponse.json(
        { error: 'Only super admins can create new admin accounts' },
        { status: 403 }
      )
    }

    // Validate role
    const validRoles = ['admin', 'super_admin']
    const adminRole = role || 'admin'
    if (!validRoles.includes(adminRole)) {
      return NextResponse.json(
        { error: 'Invalid role. Must be "admin" or "super_admin"' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate password strength (minimum 6 characters)
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      )
    }

    // Check if admin with this email already exists
    const existingAdmin = await db.admin.findUnique({
      where: { email: email.toLowerCase() }
    })

    if (existingAdmin) {
      return NextResponse.json(
        { error: 'An admin with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password with bcrypt (equivalent to PHP password_hash)
    const hashedPassword = await hashPassword(password)

    // Create new admin
    const newAdmin = await db.admin.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        name: name.trim(),
        role: adminRole,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      }
    })

    return NextResponse.json({
      message: 'Admin created successfully',
      admin: newAdmin
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating admin:', error)
    return NextResponse.json(
      { error: 'Failed to create admin account' },
      { status: 500 }
    )
  }
}

// GET /api/admin/create - List admins
// Super admin sees ALL admins
// Regular admin sees only other regular admins (not super_admins)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const requesterRole = searchParams.get('requesterRole')

    // Both admin and super_admin can list admins, but with different visibility
    if (requesterRole !== 'super_admin' && requesterRole !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 403 }
      )
    }

    // Regular admins can only see other regular admins (not super_admins)
    // Super admins can see ALL admins
    const whereClause = requesterRole === 'super_admin' 
      ? {} 
      : { role: 'admin' }

    const admins = await db.admin.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json({ admins, requesterRole })

  } catch (error) {
    console.error('Error fetching admins:', error)
    return NextResponse.json(
      { error: 'Failed to fetch admin list' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/create - Delete an admin (super_admin only)
// Regular admins cannot delete anyone
// Super admin can delete any admin except:
// - Themselves
// - Other super_admins (to prevent accidental lockout)
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { adminId, requesterRole, requesterId } = body

    // Only super_admin can delete admins
    if (requesterRole !== 'super_admin') {
      return NextResponse.json(
        { error: 'Only super admins can delete admin accounts' },
        { status: 403 }
      )
    }

    // Prevent self-deletion
    if (adminId === requesterId) {
      return NextResponse.json(
        { error: 'You cannot delete your own account' },
        { status: 400 }
      )
    }

    // Check if admin exists
    const adminToDelete = await db.admin.findUnique({
      where: { id: adminId }
    })

    if (!adminToDelete) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      )
    }

    // Prevent deletion of other super_admins (only super_admin can delete regular admins)
    if (adminToDelete.role === 'super_admin') {
      return NextResponse.json(
        { error: 'Cannot delete super admin accounts. This action is restricted for security purposes.' },
        { status: 403 }
      )
    }

    // Delete the admin
    await db.admin.delete({
      where: { id: adminId }
    })

    return NextResponse.json({
      message: 'Admin deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting admin:', error)
    return NextResponse.json(
      { error: 'Failed to delete admin account' },
      { status: 500 }
    )
  }
}
