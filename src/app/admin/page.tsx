'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  GraduationCap,
  User,
  Lock,
  Loader2,
  LogOut,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Download,
  BarChart3,
  TrendingUp,
  UserPlus,
  CreditCard,
  FileText,
  Sun,
  Moon,
  Settings,
  Bell,
  Calendar,
  BookOpen,
  ChevronRight,
  Shield,
  Database,
  AlertTriangle,
  Timer,
  Ban,
  Megaphone,
  Upload
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useTheme } from 'next-themes'
import { useInactivityTimeout, formatTimeRemaining } from '@/hooks/useInactivityTimeout'
import { AnnouncementManager } from '@/components/admin/AnnouncementManager'
import { AdmissionControl } from '@/components/admin/AdmissionControl'
import { ResultUpload } from '@/components/admin/ResultUpload'
import CourseRegistrationManager from '@/components/admin/CourseRegistrationManager'
import FeeManagement from '@/components/admin/FeeManagement'
import StudentFeeManagement from '@/components/admin/StudentFeeManagement'
import BulkFeeAssignment from '@/components/admin/BulkFeeAssignment'
import TranscriptManager from '@/components/admin/TranscriptManager'
import IDCardManager from '@/components/admin/IDCardManager'
import CourseMaterialsManager from '@/components/admin/CourseMaterialsManager'
import AnalyticsDashboard from '@/components/admin/AnalyticsDashboard'
import GraduationManager from '@/components/admin/GraduationManager'
import ExamTimetableManager from '@/components/admin/ExamTimetableManager'
import AssignmentManager from '@/components/admin/AssignmentManager'
import AttendanceManager from '@/components/admin/AttendanceManager'
import PaymentProofManager from '@/components/admin/PaymentProofManager'
import AdminQuickActions from '@/components/admin/AdminQuickActions'
import GlobalSearch from '@/components/shared/GlobalSearch'

interface Admin {
  id: string
  email: string
  name: string
  role: string
}

interface Student {
  id: string
  applicationNumber: string
  matricNumber: string | null
  fullName: string
  email: string
  phone: string
  stateOfOrigin: string
  course: string
  status: string
  // Program Type Fields
  programType?: string
  entryMode?: string
  // NCE Progression Fields
  admissionSession: string | null
  currentSession: string | null
  currentSemester: string | null
  currentLevel: string | null
  completedSemesters: number
  createdAt: string
  payments: Payment[]
  registrations: Registration[]
  levelProgressions?: LevelProgression[]
  program?: {
    name: string
    fullName: string
    award: string
  }
}

interface Payment {
  id: string
  invoiceId: string
  amount: number
  purpose: string
  session: string | null
  semester: string | null
  level: string | null
  status: string
  paymentDate: string | null
  createdAt: string
  student?: {
    fullName: string
    applicationNumber: string
    matricNumber: string | null
    email: string
    course: string
  }
}

interface Registration {
  id: string
  session: string
  semester: string
  level: string
  status: string
}

interface LevelProgression {
  id: string
  previousLevel: string
  newLevel: string
  previousSemester: string
  session: string
  promotedAt: string
}

interface Stats {
  totalStudents: number
  pendingApplications: number
  approvedApplications: number
  rejectedApplications: number
  totalRevenue: number
  pendingPayments: number
  paidPayments: number
}

interface AcademicSession {
  id: string
  session: string
  currentSemester: string
  isActive: boolean
}

interface SessionLog {
  id: string
  userId: string
  userType: string
  identifier: string
  userName: string
  loginAt: string
  logoutAt: string | null
  sessionDuration: number | null
  ipAddress: string | null
  isActive: boolean
  logoutReason: string | null
}

interface SessionStats {
  totalSessions: number
  activeSessions: number
  studentSessions: number
  adminSessions: number
  averageDuration: number
}

interface BlockedUser {
  id: string
  identifier: string
  userType: string
  blockCount: number
  blockDuration: number
  blockedAt: string
  blockExpiresAt: string | null
  isPermanent: boolean
  reason: string | null
  unblockedBy: string | null
  unblockedAt: string | null
}

interface FailedAttempt {
  id: string
  identifier: string
  userType: string
  attemptCount: number
  ipAddress: string | null
  lastAttempt: string
}

interface SecurityStats {
  totalBlocked: number
  permanentBlocks: number
  temporaryBlocks: number
  recentAttempts: number
  highRiskUsers: number
}

// Theme Toggle Component
function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(timer)
  }, [])

  if (!mounted) return null

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="text-white hover:bg-white/10"
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </Button>
  )
}

// Header Component
function AdminHeader({ admin, onLogout }: { admin: Admin | null; onLogout: () => void }) {
  return (
    <header className="bg-gradient-to-r from-blue-900 to-blue-700 dark:from-gray-900 dark:to-blue-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <a href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center overflow-hidden">
              <Image
                src="/images/logo.png"
                alt="Turath College Logo"
                width={40}
                height={40}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-lg font-bold">Turath College</h1>
              <p className="text-xs text-blue-200">Admin Dashboard</p>
            </div>
          </a>
          <div className="flex items-center gap-4">
            {admin && (
              <div className="hidden sm:flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-200" />
                <div className="text-right">
                  <p className="text-sm font-medium">{admin.name}</p>
                  <p className="text-xs text-blue-200 capitalize">{admin.role.replace('_', ' ')}</p>
                </div>
              </div>
            )}
            <ThemeToggle />
            <Button 
              variant="outline" 
              className="bg-transparent border-white text-white hover:bg-white hover:text-blue-700"
              onClick={onLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

// Countdown Timer Component for Block
function BlockCountdown({ expiresAt, onExpired }: { expiresAt: Date; onExpired: () => void }) {
  const [timeRemaining, setTimeRemaining] = useState('')

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date()
      const diff = expiresAt.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeRemaining('You can try again now!')
        onExpired()
        return
      }

      const minutes = Math.floor(diff / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      if (minutes > 0) {
        setTimeRemaining(`${minutes}m ${seconds}s`)
      } else {
        setTimeRemaining(`${seconds} seconds`)
      }
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)

    return () => clearInterval(interval)
  }, [expiresAt, onExpired])

  return (
    <div className="flex items-center justify-center gap-2 text-lg font-bold text-red-600 dark:text-red-400">
      <Timer className="w-5 h-5" />
      <span>{timeRemaining}</span>
    </div>
  )
}

// Login Form
function AdminLoginForm({ onLogin }: { onLogin: (admin: Admin, sessionId?: string) => void }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [securityWarning, setSecurityWarning] = useState<string | null>(null)
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null)
  const [isBlocked, setIsBlocked] = useState(false)
  const [isPermanentBlock, setIsPermanentBlock] = useState(false)
  const [blockExpiresAt, setBlockExpiresAt] = useState<Date | null>(null)

  const handleBlockExpired = () => {
    setIsBlocked(false)
    setBlockExpiresAt(null)
    setSecurityWarning(null)
    setRemainingAttempts(null)
    setIsPermanentBlock(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (isBlocked && !isPermanentBlock && blockExpiresAt && new Date() < blockExpiresAt) {
      toast({ 
        title: 'Account Locked', 
        description: 'Please wait until the lock expires before trying again.', 
        variant: 'destructive' 
      })
      return
    }
    
    if (!email || !password) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' })
      return
    }

    setLoading(true)
    setSecurityWarning(null)
    
    try {
      const response = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle security warnings and blocks
        if (data.isBlocked) {
          setIsBlocked(true)
          setIsPermanentBlock(data.isPermanent || false)
          if (data.blockExpiresAt) {
            setBlockExpiresAt(new Date(data.blockExpiresAt))
          }
        } else if (data.warning) {
          setSecurityWarning(data.error)
          setRemainingAttempts(data.remainingAttempts)
        }
        
        throw new Error(data.error || 'Login failed')
      }

      onLogin(data.admin, data.sessionId)
      toast({ title: 'Welcome!', description: 'Login successful' })
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Login failed',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-blue-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl">
        <CardHeader className="text-center bg-gradient-to-r from-blue-800 to-blue-700 dark:from-blue-900 dark:to-blue-800 text-white rounded-t-lg">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-10 h-10 text-blue-700" />
          </div>
          <CardTitle className="text-white">Admin Login</CardTitle>
          <CardDescription className="text-blue-100">
            Enter your credentials to access the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {/* Security Warning Alert */}
          {securityWarning && !isBlocked && (
            <Alert className="mb-4 bg-yellow-50 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700">
              <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
              <AlertDescription className="text-yellow-700 dark:text-yellow-300 text-sm">
                <strong>⚠️ Warning!</strong><br />
                {securityWarning}
                {remainingAttempts !== null && remainingAttempts > 0 && (
                  <div className="mt-2 font-bold text-yellow-800 dark:text-yellow-200">
                    {remainingAttempts} attempt{remainingAttempts !== 1 ? 's' : ''} remaining
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}
          
          {/* Temporary Block Alert */}
          {isBlocked && !isPermanentBlock && blockExpiresAt && (
            <Alert className="mb-4 bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700">
              <Ban className="w-4 h-4 text-red-600 dark:text-red-400" />
              <AlertDescription className="text-red-700 dark:text-red-300">
                <strong>🔒 Account Temporarily Locked!</strong><br />
                <span className="text-sm">Too many failed login attempts. Please wait:</span>
                <div className="mt-3 mb-3">
                  <BlockCountdown expiresAt={blockExpiresAt} onExpired={handleBlockExpired} />
                </div>
                <p className="text-xs text-red-600 dark:text-red-400">
                  Try again after {blockExpiresAt.toLocaleTimeString()}
                </p>
              </AlertDescription>
            </Alert>
          )}

          {/* Permanent Block Alert */}
          {isBlocked && isPermanentBlock && (
            <Alert className="mb-4 bg-gray-100 dark:bg-gray-800 border-gray-400 dark:border-gray-600">
              <Lock className="w-4 h-4 text-gray-700 dark:text-gray-300" />
              <AlertDescription className="text-gray-800 dark:text-gray-200">
                <strong>🚫 Account Permanently Locked!</strong><br />
                <span className="text-sm">
                  Your account has been permanently locked due to repeated suspicious activity.
                </span>
                <div className="mt-3 p-3 bg-gray-200 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm font-medium">
                    📧 Contact the Super Administrator to restore access.
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <Alert className="mb-4 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
            <AlertDescription className="text-blue-700 dark:text-blue-300 text-sm">
              Default: admin@turathcollege.edu.ng / admin123
            </AlertDescription>
          </Alert>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2 dark:text-gray-200">
                <User className="w-4 h-4" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@turathcollege.edu.ng"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (securityWarning && !isBlocked) {
                    setSecurityWarning(null)
                    setRemainingAttempts(null)
                  }
                }}
                className="border-blue-200 dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                disabled={Boolean(isBlocked && !isPermanentBlock && blockExpiresAt && new Date() < blockExpiresAt)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2 dark:text-gray-200">
                <Lock className="w-4 h-4" />
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (securityWarning && !isBlocked) {
                    setSecurityWarning(null)
                    setRemainingAttempts(null)
                  }
                }}
                className="border-blue-200 dark:border-gray-600 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                disabled={Boolean(isBlocked && !isPermanentBlock && blockExpiresAt && new Date() < blockExpiresAt)}
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700"
              disabled={loading || Boolean(isBlocked && !isPermanentBlock && blockExpiresAt && new Date() < blockExpiresAt)}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : isBlocked && !isPermanentBlock && blockExpiresAt && new Date() < blockExpiresAt ? (
                <>
                  <Ban className="w-4 h-4 mr-2" />
                  Account Locked
                </>
              ) : (
                'Login'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

// Admin Dashboard
function AdminDashboard({ admin }: { admin: Admin }) {
  const { toast } = useToast()
  const [stats, setStats] = useState<Stats | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [academicSession, setAcademicSession] = useState<AcademicSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [programTypeFilter, setProgramTypeFilter] = useState('all')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [processing, setProcessing] = useState<string | null>(null)
  
  // Add Admin Dialog State
  const [showAddAdminDialog, setShowAddAdminDialog] = useState(false)
  const [adminList, setAdminList] = useState<Admin[]>([])
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin'
  })
  const [creatingAdmin, setCreatingAdmin] = useState(false)
  const [showAdminList, setShowAdminList] = useState(false)
  
  // Session Logs State
  const [sessionLogs, setSessionLogs] = useState<SessionLog[]>([])
  const [sessionStats, setSessionStats] = useState<SessionStats | null>(null)
  const [sessionLoading, setSessionLoading] = useState(false)
  const [sessionFilter, setSessionFilter] = useState('all')
  const [forcingLogout, setForcingLogout] = useState<string | null>(null)

  // Security State
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([])
  const [recentAttempts, setRecentAttempts] = useState<FailedAttempt[]>([])
  const [securityStats, setSecurityStats] = useState<SecurityStats | null>(null)
  const [securityLoading, setSecurityLoading] = useState(false)
  const [unblocking, setUnblocking] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    fetchSessionData()
  }, [sessionFilter])

  useEffect(() => {
    if (admin) {
      fetchSecurityData()
    }
  }, [admin])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsRes, studentsRes, paymentsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/students'),
        fetch('/api/payments')
      ])

      const statsData = await statsRes.json()
      const studentsData = await studentsRes.json()
      const paymentsData = await paymentsRes.json()

      setStats(statsData.stats)
      setStudents(studentsData.students)
      setPayments(paymentsData.payments)
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch data', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  // RBAC: Check permission before allowing action
  const canApprove = admin.role === 'admin' || admin.role === 'super_admin'
  const canManageAdmins = admin.role === 'super_admin'

  // Fetch admin list
  const fetchAdminList = async () => {
    try {
      const response = await fetch(`/api/admin/create?requesterRole=${admin.role}`)
      const data = await response.json()
      if (response.ok) {
        setAdminList(data.admins)
      }
    } catch (error) {
      console.error('Failed to fetch admin list:', error)
    }
  }

  // Handle create admin
  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' })
      return
    }

    if (newAdmin.password.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' })
      return
    }

    setCreatingAdmin(true)
    try {
      const response = await fetch('/api/admin/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newAdmin,
          requesterRole: admin.role
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create admin')
      }

      toast({ title: 'Success', description: `Admin "${newAdmin.name}" created successfully!` })
      setNewAdmin({ name: '', email: '', password: '', role: 'admin' })
      setShowAddAdminDialog(false)
      fetchAdminList()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create admin',
        variant: 'destructive'
      })
    } finally {
      setCreatingAdmin(false)
    }
  }

  // Handle delete admin
  const handleDeleteAdmin = async (adminId: string, adminName: string) => {
    if (!confirm(`Are you sure you want to delete admin "${adminName}"? This action cannot be undone.`)) {
      return
    }

    try {
      const response = await fetch('/api/admin/create', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminId,
          requesterRole: admin.role,
          requesterId: admin.id
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete admin')
      }

      toast({ title: 'Success', description: 'Admin deleted successfully' })
      fetchAdminList()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete admin',
        variant: 'destructive'
      })
    }
  }

  // Fetch session logs data
  const fetchSessionData = async () => {
    setSessionLoading(true)
    try {
      const params = new URLSearchParams()
      if (sessionFilter !== 'all') {
        params.append('userType', sessionFilter)
      }
      
      const response = await fetch(`/api/admin/sessions?${params.toString()}`)
      const data = await response.json()
      
      if (response.ok) {
        setSessionLogs(data.sessions || [])
        setSessionStats(data.stats || null)
      }
    } catch (error) {
      console.error('Failed to fetch session data:', error)
      toast({ title: 'Error', description: 'Failed to fetch session logs', variant: 'destructive' })
    } finally {
      setSessionLoading(false)
    }
  }

  // Format duration helper
  const formatDuration = (seconds: number): string => {
    if (!seconds || seconds <= 0) return '0s'
    
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    if (minutes > 0) {
      return `${minutes}m ${secs}s`
    }
    return `${secs}s`
  }

  // Force logout handler
  const handleForceLogout = async (sessionId: string, userName: string) => {
    if (!confirm(`Are you sure you want to force logout "${userName}"?`)) {
      return
    }

    setForcingLogout(sessionId)
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          reason: 'forced'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to force logout')
      }

      toast({ title: 'Success', description: `User "${userName}" has been logged out` })
      fetchSessionData()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to force logout',
        variant: 'destructive'
      })
    } finally {
      setForcingLogout(null)
    }
  }

  // Fetch security data
  const fetchSecurityData = async () => {
    setSecurityLoading(true)
    try {
      const response = await fetch('/api/admin/security/blocked-users')
      const data = await response.json()

      if (response.ok) {
        setBlockedUsers(data.blockedUsers || [])
        setRecentAttempts(data.recentAttempts || [])
        setSecurityStats(data.stats || null)
      }
    } catch (error) {
      console.error('Failed to fetch security data:', error)
      toast({ title: 'Error', description: 'Failed to fetch security data', variant: 'destructive' })
    } finally {
      setSecurityLoading(false)
    }
  }

  // Handle unblock user
  const handleUnblockUser = async (identifier: string, userType: string) => {
    if (!confirm(`Are you sure you want to unblock "${identifier}"?`)) {
      return
    }

    setUnblocking(identifier)
    try {
      const response = await fetch('/api/admin/security/unblock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          userType,
          adminId: admin.id
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to unblock user')
      }

      toast({ title: 'Success', description: `User "${identifier}" has been unblocked` })
      fetchSecurityData()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to unblock user',
        variant: 'destructive'
      })
    } finally {
      setUnblocking(null)
    }
  }

  const handleApprove = async (studentId: string, action: 'approved' | 'rejected') => {
    if (!canApprove) {
      toast({ title: 'Error', description: 'You do not have permission to perform this action', variant: 'destructive' })
      return
    }
    
    setProcessing(studentId)
    try {
      const response = await fetch('/api/admin/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, action })
      })

      if (!response.ok) throw new Error('Action failed')

      toast({ title: 'Success', description: `Student ${action} successfully` })
      fetchData()
    } catch (error) {
      toast({ title: 'Error', description: 'Action failed', variant: 'destructive' })
    } finally {
      setProcessing(null)
    }
  }

  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || student.status === statusFilter
    const matchesProgramType = programTypeFilter === 'all' || student.programType === programTypeFilter
    
    return matchesSearch && matchesStatus && matchesProgramType
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getProgramTypeBadge = (programType?: string) => {
    switch (programType) {
      case 'NCE':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">NCE</Badge>
      case 'DIPLOMA':
        return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">Diploma</Badge>
      case 'B_ED':
        return <Badge className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300">B.Ed</Badge>
      case 'B_SC':
        return <Badge className="bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300">B.Sc</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">NCE</Badge>
    }
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Paid</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const exportToCSV = () => {
    const headers = ['Application Number', 'Full Name', 'Email', 'Phone', 'State', 'Program', 'Course', 'Status', 'Level', 'Matric Number', 'Session', 'Semester']
    const rows = filteredStudents.map(s => [
      s.applicationNumber,
      s.fullName,
      s.email,
      s.phone,
      s.stateOfOrigin,
      s.programType || 'NCE',
      s.course,
      s.status,
      s.currentLevel || 'NCE I',
      s.matricNumber || 'N/A',
      s.currentSession || 'N/A',
      s.currentSemester || 'N/A'
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `turath_students_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-700 dark:text-blue-400" />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-800 to-blue-700 dark:from-blue-900 dark:to-blue-800 text-white rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-blue-100">Manage students, applications, and payments</p>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-white/10 rounded-lg p-3">
            <Calendar className="w-5 h-5" />
            <span>Session: 2024/2025 | 1st Semester</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Students</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{stats?.totalStudents || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-700 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-400">{stats?.pendingApplications || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Approved</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{stats?.approvedApplications || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Rejected</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-400">{stats?.rejectedApplications || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-emerald-900/30 border-emerald-200 dark:border-emerald-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-200 dark:bg-emerald-800 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Revenue</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">₦{(stats?.totalRevenue || 0).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-orange-900/30 border-orange-200 dark:border-orange-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-orange-700 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Pending Pay</p>
                <p className="text-xl font-bold text-orange-700 dark:text-orange-400">{stats?.pendingPayments || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-gray-800 dark:to-teal-900/30 border-teal-200 dark:border-teal-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-200 dark:bg-teal-800 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Paid</p>
                <p className="text-xl font-bold text-teal-700 dark:text-teal-400">{stats?.paidPayments || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions and Search */}
      <div className="grid gap-6 lg:grid-cols-3 mb-8">
        <div className="lg:col-span-2">
          <AdminQuickActions 
            stats={{
              pendingApplications: stats?.pendingApplications || 0,
              pendingPayments: stats?.pendingPayments || 0,
              totalRevenue: stats?.totalRevenue || 0,
              approvedToday: 0
            }}
          />
        </div>
        <div>
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg dark:text-white">Search</CardTitle>
              <CardDescription className="dark:text-gray-400">Find students, payments, and applications</CardDescription>
            </CardHeader>
            <CardContent>
              <GlobalSearch userType="admin" />
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="students" className="space-y-6">
        <TabsList className="grid w-full grid-cols-19 max-w-7xl bg-gray-100 dark:bg-gray-800">
          <TabsTrigger value="students" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Students</TabsTrigger>
          <TabsTrigger value="registrations" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Registrations</TabsTrigger>
          <TabsTrigger value="payments" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Payments</TabsTrigger>
          <TabsTrigger value="payment-proofs" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Payment Proofs</TabsTrigger>
          <TabsTrigger value="fees" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Fee Setup</TabsTrigger>
          <TabsTrigger value="student-fees" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Student Fees</TabsTrigger>
          <TabsTrigger value="bulk-assign" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Bulk Assign</TabsTrigger>
          <TabsTrigger value="results" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Results</TabsTrigger>
          <TabsTrigger value="materials" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Materials</TabsTrigger>
          <TabsTrigger value="assignments" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Assignments</TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Attendance</TabsTrigger>
          <TabsTrigger value="id-cards" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">ID Cards</TabsTrigger>
          <TabsTrigger value="transcripts" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Transcripts</TabsTrigger>
          <TabsTrigger value="exams" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Exams</TabsTrigger>
          <TabsTrigger value="graduation" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Graduation</TabsTrigger>
          <TabsTrigger value="sessions" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Sessions</TabsTrigger>
          <TabsTrigger value="logs" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Logs</TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Security</TabsTrigger>
          <TabsTrigger value="reports" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Reports</TabsTrigger>
        </TabsList>

        {/* Students Tab */}
        <TabsContent value="students">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2 dark:text-white">
                    <Users className="w-5 h-5" />
                    Student Management
                  </CardTitle>
                  <CardDescription className="dark:text-gray-400">View and manage all student applications</CardDescription>
                </div>
                <Button onClick={exportToCSV} variant="outline" className="dark:border-gray-600 dark:text-gray-300">
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search by name, application number, or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select
                    value={programTypeFilter}
                    onChange={(e) => setProgramTypeFilter(e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="all">All Programs</option>
                    <option value="NCE">NCE</option>
                    <option value="DIPLOMA">Diploma</option>
                    <option value="B_ED">B.Ed</option>
                    <option value="B_SC">B.Sc</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Students Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200 dark:border-gray-700">
                      <TableHead className="dark:text-gray-300">App. Number</TableHead>
                      <TableHead className="dark:text-gray-300">Name</TableHead>
                      <TableHead className="dark:text-gray-300">Program</TableHead>
                      <TableHead className="dark:text-gray-300">Course</TableHead>
                      <TableHead className="dark:text-gray-300">Level</TableHead>
                      <TableHead className="dark:text-gray-300">Status</TableHead>
                      <TableHead className="dark:text-gray-300">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No students found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStudents.map((student) => (
                        <TableRow key={student.id} className="border-gray-200 dark:border-gray-700">
                          <TableCell className="font-mono text-sm dark:text-gray-300">{student.applicationNumber}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium dark:text-white">{student.fullName}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{student.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>{getProgramTypeBadge(student.programType)}</TableCell>
                          <TableCell className="text-sm dark:text-gray-300">{student.course}</TableCell>
                          <TableCell>
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                              {student.currentLevel || 'NCE I'}
                            </Badge>
                          </TableCell>
                          <TableCell>{getStatusBadge(student.status)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedStudent(student)}
                                className="dark:border-gray-600 dark:text-gray-300"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              {canApprove && student.status === 'pending' && (
                                <>
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={() => handleApprove(student.id, 'approved')}
                                    disabled={processing === student.id}
                                  >
                                    {processing === student.id ? (
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <ThumbsUp className="w-4 h-4" />
                                    )}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleApprove(student.id, 'rejected')}
                                    disabled={processing === student.id}
                                  >
                                    <ThumbsDown className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Course Registrations Tab */}
        <TabsContent value="registrations">
          <CourseRegistrationManager adminEmail={admin.email} />
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <CreditCard className="w-5 h-5" />
                Payment Management
              </CardTitle>
              <CardDescription className="dark:text-gray-400">View and track all payments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200 dark:border-gray-700">
                      <TableHead className="dark:text-gray-300">Invoice ID</TableHead>
                      <TableHead className="dark:text-gray-300">Student</TableHead>
                      <TableHead className="dark:text-gray-300">Purpose</TableHead>
                      <TableHead className="dark:text-gray-300">Session/Semester</TableHead>
                      <TableHead className="dark:text-gray-300">Amount</TableHead>
                      <TableHead className="dark:text-gray-300">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No payments found
                        </TableCell>
                      </TableRow>
                    ) : (
                      payments.map((payment) => (
                        <TableRow key={payment.id} className="border-gray-200 dark:border-gray-700">
                          <TableCell className="font-mono text-sm dark:text-gray-300">{payment.invoiceId}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium dark:text-white">{payment.student?.fullName}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{payment.student?.applicationNumber}</p>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize dark:text-gray-300">{payment.purpose.replace(/_/g, ' ')}</TableCell>
                          <TableCell className="text-sm dark:text-gray-300">
                            {payment.session && payment.semester ? `${payment.session} - ${payment.semester}` : 'N/A'}
                          </TableCell>
                          <TableCell className="font-medium dark:text-gray-300">₦{payment.amount.toLocaleString()}</TableCell>
                          <TableCell>{getPaymentStatusBadge(payment.status)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Proofs Tab */}
        <TabsContent value="payment-proofs">
          <PaymentProofManager />
        </TabsContent>

        {/* Fees Tab */}
        <TabsContent value="fees">
          <FeeManagement />
        </TabsContent>

        {/* Student Fees Tab */}
        <TabsContent value="student-fees">
          <StudentFeeManagement />
        </TabsContent>

        {/* Bulk Fee Assignment Tab */}
        <TabsContent value="bulk-assign">
          <BulkFeeAssignment />
        </TabsContent>

        {/* Results Tab */}
        <TabsContent value="results">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <FileText className="w-5 h-5" />
                Student Results Management
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Upload and manage student results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Add Result Form */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-4">Add New Result</h4>
                  <form className="grid md:grid-cols-2 lg:grid-cols-4 gap-4" onSubmit={(e) => {
                    e.preventDefault()
                    // Handle form submission
                  }}>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Student</Label>
                      <Select>
                        <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                          <SelectValue placeholder="Select student" />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-gray-700">
                          {students.filter(s => s.status === 'approved').map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.fullName} ({s.matricNumber || s.applicationNumber})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Session</Label>
                      <Select defaultValue="2024/2025">
                        <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-gray-700">
                          <SelectItem value="2024/2025">2024/2025</SelectItem>
                          <SelectItem value="2023/2024">2023/2024</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Semester</Label>
                      <Select defaultValue="1st Semester">
                        <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-gray-700">
                          <SelectItem value="1st Semester">1st Semester</SelectItem>
                          <SelectItem value="2nd Semester">2nd Semester</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Level</Label>
                      <Select defaultValue="NCE I">
                        <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-gray-700">
                          <SelectItem value="NCE I">NCE I</SelectItem>
                          <SelectItem value="NCE II">NCE II</SelectItem>
                          <SelectItem value="NCE III">NCE III</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Course Code</Label>
                      <Input placeholder="e.g., EDU101" className="dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Course Title</Label>
                      <Input placeholder="e.g., Introduction to Education" className="dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Credit Unit</Label>
                      <Input type="number" placeholder="e.g., 3" className="dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Score (0-100)</Label>
                      <Input type="number" min="0" max="100" placeholder="e.g., 75" className="dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="md:col-span-2 lg:col-span-4">
                      <Button type="submit" className="bg-blue-700 hover:bg-blue-800 dark:bg-blue-600">
                        <FileText className="w-4 h-4 mr-2" />
                        Add Result
                      </Button>
                    </div>
                  </form>
                </div>

                {/* Results Info */}
                <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
                  <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                  <AlertDescription className="text-yellow-700 dark:text-yellow-300">
                    <strong>Grading System:</strong> A (70-100) = 5.0 | B (60-69) = 4.0 | C (50-59) = 3.0 | D (45-49) = 2.0 | E (40-44) = 1.0 | F (0-39) = 0.0
                  </AlertDescription>
                </Alert>

                {/* Results will be displayed here */}
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                  <p>Results will appear here after upload</p>
                  <p className="text-sm">Select a student and add their course results above</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Materials Tab */}
        <TabsContent value="materials">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <BookOpen className="w-5 h-5" />
                Course Materials
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Upload and manage learning resources</CardDescription>
            </CardHeader>
            <CardContent>
              <CourseMaterialsManager />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ID Cards Tab */}
        <TabsContent value="id-cards">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <CreditCard className="w-5 h-5" />
                ID Card Management
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Generate and manage student ID cards</CardDescription>
            </CardHeader>
            <CardContent>
              <IDCardManager />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transcripts Tab */}
        <TabsContent value="transcripts">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <FileText className="w-5 h-5" />
                Transcript Management
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Process and manage student transcript requests</CardDescription>
            </CardHeader>
            <CardContent>
              <TranscriptManager />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Graduation Tab */}
        <TabsContent value="graduation">
          <GraduationManager />
        </TabsContent>

        {/* Exams Tab */}
        <TabsContent value="exams">
          <ExamTimetableManager adminEmail={admin.email} adminName={admin.name} />
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments">
          <AssignmentManager adminEmail={admin.email} adminName={admin.name} />
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance">
          <AttendanceManager />
        </TabsContent>

        {/* Sessions Tab */}
        <TabsContent value="sessions">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <Calendar className="w-5 h-5" />
                  Current Academic Session
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Active Session</p>
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">2024/2025</p>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Current Semester</p>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-400">1st Semester</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="dark:border-gray-600 dark:text-gray-300">
                      1st Semester
                    </Button>
                    <Button variant="outline" className="dark:border-gray-600 dark:text-gray-300">
                      2nd Semester
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <BookOpen className="w-5 h-5" />
                  Nigerian Academic Calendar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <span className="dark:text-white">1st Semester</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">October - February</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <span className="dark:text-white">2nd Semester</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">March - July</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Login Logs Tab */}
        <TabsContent value="logs">
          <div className="space-y-6">
            {/* Session Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Sessions</p>
                      <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{sessionStats?.totalSessions || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-green-700 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Active Now</p>
                      <p className="text-xl font-bold text-green-700 dark:text-green-400">{sessionStats?.activeSessions || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-purple-700 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Student Logins</p>
                      <p className="text-xl font-bold text-purple-700 dark:text-purple-400">{sessionStats?.studentSessions || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-orange-900/30 border-orange-200 dark:border-orange-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                      <Shield className="w-5 h-5 text-orange-700 dark:text-orange-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Admin Logins</p>
                      <p className="text-xl font-bold text-orange-700 dark:text-orange-400">{sessionStats?.adminSessions || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-gray-800 dark:to-teal-900/30 border-teal-200 dark:border-teal-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-200 dark:bg-teal-800 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Avg Duration</p>
                      <p className="text-lg font-bold text-teal-700 dark:text-teal-400">
                        {formatDuration(sessionStats?.averageDuration || 0)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Login History Table */}
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 dark:text-white">
                      <Clock className="w-5 h-5" />
                      Login History
                    </CardTitle>
                    <CardDescription className="dark:text-gray-400">
                      Track all user login and logout activity
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={sessionFilter}
                      onChange={(e) => setSessionFilter(e.target.value)}
                      className="border rounded-md px-3 py-2 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="all">All Users</option>
                      <option value="student">Students Only</option>
                      <option value="admin">Admins Only</option>
                    </select>
                    <Button 
                      variant="outline" 
                      onClick={fetchSessionData}
                      disabled={sessionLoading}
                      className="dark:border-gray-600 dark:text-gray-300"
                    >
                      {sessionLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'Refresh'
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {sessionLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-700 dark:text-blue-400" />
                  </div>
                ) : sessionLogs.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p>No login sessions recorded yet</p>
                    <p className="text-sm">Session activity will appear here when users log in</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 dark:border-gray-700">
                          <TableHead className="dark:text-gray-300">User</TableHead>
                          <TableHead className="dark:text-gray-300">Type</TableHead>
                          <TableHead className="dark:text-gray-300">Login Time</TableHead>
                          <TableHead className="dark:text-gray-300">Logout Time</TableHead>
                          <TableHead className="dark:text-gray-300">Duration</TableHead>
                          <TableHead className="dark:text-gray-300">Status</TableHead>
                          <TableHead className="dark:text-gray-300">Reason</TableHead>
                          <TableHead className="dark:text-gray-300">IP Address</TableHead>
                          <TableHead className="dark:text-gray-300">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sessionLogs.map((session) => (
                          <TableRow key={session.id} className="border-gray-200 dark:border-gray-700">
                            <TableCell>
                              <div>
                                <p className="font-medium dark:text-white">{session.userName}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{session.identifier}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={session.userType === 'student' 
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' 
                                : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
                              }>
                                {session.userType}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm dark:text-gray-300">
                              {new Date(session.loginAt).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-sm dark:text-gray-300">
                              {session.logoutAt 
                                ? new Date(session.logoutAt).toLocaleString()
                                : '-'
                              }
                            </TableCell>
                            <TableCell className="text-sm dark:text-gray-300">
                              {session.sessionDuration 
                                ? formatDuration(session.sessionDuration)
                                : session.isActive 
                                  ? formatDuration(Math.floor((Date.now() - new Date(session.loginAt).getTime()) / 1000))
                                  : '-'
                              }
                            </TableCell>
                            <TableCell>
                              {session.isActive ? (
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                  <CheckCircle className="w-3 h-3 mr-1" /> Active
                                </Badge>
                              ) : (
                                <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                                  <XCircle className="w-3 h-3 mr-1" /> Ended
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm">
                              {session.logoutReason ? (
                                <Badge className={
                                  session.logoutReason === 'manual' 
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                                    : session.logoutReason === 'inactivity'
                                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                }>
                                  {session.logoutReason}
                                </Badge>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="text-sm font-mono dark:text-gray-300">
                              {session.ipAddress || 'N/A'}
                            </TableCell>
                            <TableCell>
                              {session.isActive ? (
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleForceLogout(session.id, session.userName)}
                                  disabled={forcingLogout === session.id}
                                  title="Force logout this user"
                                >
                                  {forcingLogout === session.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <LogOut className="w-4 h-4" />
                                  )}
                                </Button>
                              ) : (
                                <span className="text-gray-400 text-sm">-</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <div className="space-y-6">
            {/* Security Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                      <Shield className="w-5 h-5 text-red-700 dark:text-red-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Blocked Users</p>
                      <p className="text-xl font-bold text-red-700 dark:text-red-400">{securityStats?.totalBlocked || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-gray-200 dark:border-gray-600">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <Lock className="w-5 h-5 text-gray-700 dark:text-gray-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Permanent</p>
                      <p className="text-xl font-bold text-gray-700 dark:text-gray-400">{securityStats?.permanentBlocks || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-orange-900/30 border-orange-200 dark:border-orange-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-orange-700 dark:text-orange-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Recent Attempts</p>
                      <p className="text-xl font-bold text-orange-700 dark:text-orange-400">{securityStats?.recentAttempts || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-yellow-700 dark:text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">High Risk</p>
                      <p className="text-xl font-bold text-yellow-700 dark:text-yellow-400">{securityStats?.highRiskUsers || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-700 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Temp Blocks</p>
                      <p className="text-xl font-bold text-green-700 dark:text-green-400">{securityStats?.temporaryBlocks || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Blocked Users Table */}
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 dark:text-white">
                      <Shield className="w-5 h-5" />
                      Blocked Users
                    </CardTitle>
                    <CardDescription className="dark:text-gray-400">Users blocked due to failed login attempts</CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={fetchSecurityData}
                    disabled={securityLoading}
                    className="dark:border-gray-600 dark:text-gray-300"
                  >
                    {securityLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Refresh'
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {securityLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-700 dark:text-blue-400" />
                  </div>
                ) : blockedUsers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Shield className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p>No blocked users</p>
                    <p className="text-sm">Users will appear here when they are blocked due to suspicious activity</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 dark:border-gray-700">
                          <TableHead className="dark:text-gray-300">Identifier</TableHead>
                          <TableHead className="dark:text-gray-300">Type</TableHead>
                          <TableHead className="dark:text-gray-300">Block Count</TableHead>
                          <TableHead className="dark:text-gray-300">Blocked At</TableHead>
                          <TableHead className="dark:text-gray-300">Expires</TableHead>
                          <TableHead className="dark:text-gray-300">Status</TableHead>
                          <TableHead className="dark:text-gray-300">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {blockedUsers.map((user) => (
                          <TableRow key={user.id} className="border-gray-200 dark:border-gray-700">
                            <TableCell className="font-mono text-sm dark:text-gray-300">{user.identifier}</TableCell>
                            <TableCell>
                              <Badge className={user.userType === 'student' 
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' 
                                : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
                              }>
                                {user.userType}
                              </Badge>
                            </TableCell>
                            <TableCell className="dark:text-gray-300">{user.blockCount}</TableCell>
                            <TableCell className="text-sm dark:text-gray-300">
                              {new Date(user.blockedAt).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-sm dark:text-gray-300">
                              {user.isPermanent ? (
                                <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">Permanent</Badge>
                              ) : user.blockExpiresAt ? (
                                new Date(user.blockExpiresAt).toLocaleString()
                              ) : '-'}
                            </TableCell>
                            <TableCell>
                              {user.isPermanent ? (
                                <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
                                  <XCircle className="w-3 h-3 mr-1" /> Permanent
                                </Badge>
                              ) : new Date(user.blockExpiresAt || '') > new Date() ? (
                                <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                                  <Clock className="w-3 h-3 mr-1" /> Active
                                </Badge>
                              ) : (
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                  <CheckCircle className="w-3 h-3 mr-1" /> Expired
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleUnblockUser(user.identifier, user.userType)}
                                disabled={unblocking === user.identifier}
                                className="dark:border-gray-600 dark:text-gray-300"
                              >
                                {unblocking === user.identifier ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  'Unblock'
                                )}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Failed Attempts */}
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <AlertCircle className="w-5 h-5" />
                  Recent Failed Login Attempts (24h)
                </CardTitle>
                <CardDescription className="dark:text-gray-400">Monitor suspicious login activity</CardDescription>
              </CardHeader>
              <CardContent>
                {recentAttempts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p>No recent failed attempts</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 dark:border-gray-700">
                          <TableHead className="dark:text-gray-300">Identifier</TableHead>
                          <TableHead className="dark:text-gray-300">Type</TableHead>
                          <TableHead className="dark:text-gray-300">Attempts</TableHead>
                          <TableHead className="dark:text-gray-300">IP Address</TableHead>
                          <TableHead className="dark:text-gray-300">Last Attempt</TableHead>
                          <TableHead className="dark:text-gray-300">Risk Level</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentAttempts.map((attempt) => (
                          <TableRow key={attempt.id} className="border-gray-200 dark:border-gray-700">
                            <TableCell className="font-mono text-sm dark:text-gray-300">{attempt.identifier}</TableCell>
                            <TableCell>
                              <Badge className={attempt.userType === 'student' 
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' 
                                : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
                              }>
                                {attempt.userType}
                              </Badge>
                            </TableCell>
                            <TableCell className="dark:text-gray-300">{attempt.attemptCount}</TableCell>
                            <TableCell className="font-mono text-sm dark:text-gray-300">{attempt.ipAddress || 'N/A'}</TableCell>
                            <TableCell className="text-sm dark:text-gray-300">
                              {new Date(attempt.lastAttempt).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Badge className={
                                attempt.attemptCount >= 4 
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                  : attempt.attemptCount >= 3 
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                                  : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                              }>
                                {attempt.attemptCount >= 4 ? 'High' : attempt.attemptCount >= 3 ? 'Medium' : 'Low'}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <AnalyticsDashboard />
        </TabsContent>
      </Tabs>

      {/* Manage Admins Dialog */}
      <Dialog open={showAddAdminDialog} onOpenChange={setShowAddAdminDialog}>
        <DialogContent className="max-w-2xl dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 dark:text-white">
              <Shield className="w-5 h-5" />
              {canManageAdmins ? 'Manage Admin Users' : 'Admin Users'}
            </DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              {canManageAdmins 
                ? 'Create new admin accounts or manage existing ones' 
                : 'View list of administrator accounts'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Create New Admin Form - Only for Super Admins */}
            {canManageAdmins && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-3">Create New Admin</h4>
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Full Name *</Label>
                      <Input
                        placeholder="John Doe"
                        value={newAdmin.name}
                        onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                        className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Email *</Label>
                      <Input
                        type="email"
                        placeholder="admin@turathcollege.edu.ng"
                        value={newAdmin.email}
                        onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                        className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Password *</Label>
                      <Input
                        type="password"
                        placeholder="Minimum 6 characters"
                        value={newAdmin.password}
                        onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                        className="dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="dark:text-gray-200">Role</Label>
                      <Select
                        value={newAdmin.role}
                        onValueChange={(value) => setNewAdmin({ ...newAdmin, role: value })}
                      >
                        <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="dark:bg-gray-700">
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="super_admin">Super Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700"
                    disabled={creatingAdmin}
                  >
                    {creatingAdmin ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Create Admin
                      </>
                    )}
                  </Button>
                </form>
              </div>
            )}

            {/* Existing Admins List */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium dark:text-white">
                  {canManageAdmins ? 'All Admins' : 'Admin Users'} ({adminList.length})
                </h4>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowAdminList(!showAdminList)}
                  className="dark:text-gray-300"
                >
                  {showAdminList ? 'Hide' : 'Show'} List
                  <ChevronRight className={`w-4 h-4 ml-1 transition-transform ${showAdminList ? 'rotate-90' : ''}`} />
                </Button>
              </div>
              
              {showAdminList && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {adminList.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">No admins found</p>
                  ) : (
                    adminList.map((a) => (
                      <div 
                        key={a.id} 
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            a.role === 'super_admin' 
                              ? 'bg-purple-100 dark:bg-purple-800' 
                              : 'bg-blue-100 dark:bg-blue-800'
                          }`}>
                            <Shield className={`w-5 h-5 ${
                              a.role === 'super_admin' 
                                ? 'text-purple-600 dark:text-purple-400' 
                                : 'text-blue-600 dark:text-blue-400'
                            }`} />
                          </div>
                          <div>
                            <p className="font-medium dark:text-white">{a.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{a.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={
                            a.role === 'super_admin' 
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' 
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                          }>
                            {a.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                          </Badge>
                          {/* Only super_admin can delete, and only regular admins */}
                          {/* Cannot delete self or other super_admins */}
                          {canManageAdmins && a.id !== admin.id && a.role !== 'super_admin' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                              onClick={() => handleDeleteAdmin(a.id, a.name)}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
              
              {/* Info message for regular admins */}
              {!canManageAdmins && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 text-center">
                  Only Super Admins can create or delete admin accounts.
                </p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Student Detail Dialog */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-lg dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Student Details</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              View complete student information
            </DialogDescription>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Application Number</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.applicationNumber}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Matric Number</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.matricNumber || 'Not Assigned'}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Full Name</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.fullName}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Email</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.email}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Phone</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.phone}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">State of Origin</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.stateOfOrigin}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Course</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.course}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Level</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.currentLevel || 'NCE I'}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Session</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.currentSession || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Semester</Label>
                  <p className="font-medium dark:text-white">{selectedStudent.currentSemester || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Status</Label>
                  <p>{getStatusBadge(selectedStudent.status)}</p>
                </div>
                <div>
                  <Label className="text-gray-500 dark:text-gray-400 text-sm">Applied On</Label>
                  <p className="font-medium dark:text-white">{new Date(selectedStudent.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <Label className="text-gray-500 dark:text-gray-400 text-sm">Payment History</Label>
                <div className="mt-2 space-y-2">
                  {selectedStudent.payments.length === 0 ? (
                    <p className="text-sm text-gray-400 dark:text-gray-500">No payments</p>
                  ) : (
                    selectedStudent.payments.slice(0, 3).map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                        <div>
                          <p className="text-sm font-medium dark:text-white">{payment.purpose.replace(/_/g, ' ')}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{payment.invoiceId}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium dark:text-white">₦{payment.amount.toLocaleString()}</p>
                          {getPaymentStatusBadge(payment.status)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Main Admin Page
export default function AdminPage() {
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)

  const handleLogin = (adminData: Admin, session?: string) => {
    setAdmin(adminData)
    if (session) setSessionId(session)
  }

  const handleLogout = () => {
    setAdmin(null)
    setSessionId(null)
  }

  // Inactivity timeout hook
  const { showWarning, timeRemaining, extendSession, logout } = useInactivityTimeout({
    timeoutMinutes: 30,
    warningMinutes: 5,
    sessionId: sessionId || undefined,
    userType: 'admin',
    userId: admin?.id,
    onLogout: handleLogout,
  })

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <AdminHeader admin={admin} onLogout={logout} />
      
      {admin ? (
        <AdminDashboard admin={admin} />
      ) : (
        <AdminLoginForm onLogin={handleLogin} />
      )}

      {/* Inactivity Warning Dialog */}
      <Dialog open={showWarning} onOpenChange={() => extendSession()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="w-5 h-5" />
              Session Timeout Warning
            </DialogTitle>
            <DialogDescription>
              Your session will expire soon due to inactivity.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-4">
            <div className="text-4xl font-bold text-orange-600 mb-4">
              {formatTimeRemaining(timeRemaining)}
            </div>
            <p className="text-sm text-gray-500 text-center mb-4">
              You will be automatically logged out when the timer reaches zero.
            </p>
            <div className="flex gap-3">
              <Button onClick={extendSession} className="bg-blue-600 hover:bg-blue-700">
                <Timer className="w-4 h-4 mr-2" />
                Stay Logged In
              </Button>
              <Button variant="outline" onClick={logout}>
                Logout Now
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
