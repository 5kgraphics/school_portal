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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import {
  GraduationCap,
  User,
  Lock,
  Loader2,
  LogOut,
  Download,
  CreditCard,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Calendar,
  DollarSign,
  Sun,
  Moon,
  Settings,
  Bell,
  ChevronRight,
  AlertTriangle,
  Ban,
  Timer,
  Save,
  Activity,
  Heart,
  Droplets,
  UserCheck
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { NIGERIAN_SEMESTERS, NCE_LEVELS, PAYMENT_PURPOSES, PROGRAM_CONFIGS } from '@/lib/auth'
import { useTheme } from 'next-themes'
import { useInactivityTimeout, formatTimeRemaining } from '@/hooks/useInactivityTimeout'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ProgressRegistrationForm, ProgressStatusCard } from '@/components/registration/ProgressRegistrationForm'
import ResultsDashboard from '@/components/student/ResultsDashboard'
import CourseRegistration from '@/components/student/CourseRegistration'
import StudentFees from '@/components/student/StudentFees'
import TranscriptGeneration from '@/components/student/TranscriptGeneration'
import StudentIDCard from '@/components/student/StudentIDCard'
import StudentMaterials from '@/components/student/StudentMaterials'
import StudentGraduationStatus from '@/components/student/StudentGraduationStatus'
import StudentExamTimetable from '@/components/student/StudentExamTimetable'
import StudentAssignments from '@/components/student/StudentAssignments'
import StudentAttendance from '@/components/student/StudentAttendance'
import StudentDashboard from '@/components/student/StudentDashboard'
import StudentAnnouncements from '@/components/student/StudentAnnouncements'
import HelpSupport from '@/components/student/HelpSupport'
import PaymentProofUpload from '@/components/student/PaymentProofUpload'
import PhotoUpload from '@/components/student/PhotoUpload'
import RecentActivity from '@/components/student/RecentActivity'
import StudentNotifications from '@/components/student/StudentNotifications'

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
}

interface Registration {
  id: string
  session: string
  semester: string
  level: string
  status: string
  registeredAt: string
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
function StudentHeader({ student, onLogout }: { student: Student | null; onLogout: () => void }) {
  return (
    <header className="bg-gradient-to-r from-green-800 to-green-600 dark:from-gray-900 dark:to-green-900 text-white sticky top-0 z-50 shadow-lg">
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
              <p className="text-xs text-green-200">Student Portal</p>
            </div>
          </a>
          <div className="flex items-center gap-4">
            {student && (
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium">{student.fullName}</p>
                <p className="text-xs text-green-200">{student.applicationNumber}</p>
              </div>
            )}
            <ThemeToggle />
            <Button 
              variant="outline" 
              className="bg-transparent border-white text-white hover:bg-white hover:text-green-700"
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

// Countdown Timer Component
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
function LoginForm({ onLogin }: { onLogin: (student: Student, sessionId?: string) => void }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [applicationNumber, setApplicationNumber] = useState('')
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
    
    if (!applicationNumber || !password) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' })
      return
    }

    setLoading(true)
    setSecurityWarning(null)
    
    try {
      const response = await fetch('/api/auth/student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationNumber, password })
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

      onLogin(data.student, data.sessionId)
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-green-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl">
        <CardHeader className="text-center bg-gradient-to-r from-green-700 to-green-600 dark:from-green-800 dark:to-green-700 text-white rounded-t-lg">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-10 h-10 text-green-700" />
          </div>
          <CardTitle className="text-white">Student Login</CardTitle>
          <CardDescription className="text-green-100">
            Enter your Application Number or Matric Number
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
                    📧 Contact the administrator to restore access:
                  </p>
                  <p className="text-sm mt-1">
                    <strong>Email:</strong> admin@turathcollege.edu.ng
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                    Please provide your application number for verification.
                  </p>
                </div>
              </AlertDescription>
            </Alert>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="applicationNumber" className="flex items-center gap-2 dark:text-gray-200">
                <User className="w-4 h-4" />
                Application / Matric Number
              </Label>
              <Input
                id="applicationNumber"
                placeholder="e.g., NCE/2024/00001"
                value={applicationNumber}
                onChange={(e) => {
                  setApplicationNumber(e.target.value)
                  // Reset warnings when user types
                  if (securityWarning && !isBlocked) {
                    setSecurityWarning(null)
                    setRemainingAttempts(null)
                  }
                }}
                className="border-green-200 dark:border-gray-600 focus:border-green-500 dark:bg-gray-700 dark:text-white"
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
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (securityWarning && !isBlocked) {
                    setSecurityWarning(null)
                    setRemainingAttempts(null)
                  }
                }}
                className="border-green-200 dark:border-gray-600 focus:border-green-500 dark:bg-gray-700 dark:text-white"
                disabled={Boolean(isBlocked && !isPermanentBlock && blockExpiresAt && new Date() < blockExpiresAt)}
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-green-700 hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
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
          <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            <p>Don&apos;t have an account?</p>
            <a href="/apply" className="text-green-700 dark:text-green-400 hover:underline font-medium">Apply Now</a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Student Dashboard Content (Main Portal)
function StudentPortalContent({ student, onRefresh }: { student: Student; onRefresh: () => void }) {
  const { toast } = useToast()
  const [paying, setPaying] = useState<string | null>(null)
  const [generatingInvoice, setGeneratingInvoice] = useState(false)
  const [selectedSemester, setSelectedSemester] = useState('1st Semester')
  const [selectedLevel, setSelectedLevel] = useState('NCE I')
  
  // Progress registration form state
  const [showProgressForm, setShowProgressForm] = useState(false)
  const [applicationProgress, setApplicationProgress] = useState<any>(null)
  const [shouldShowFormAfterPayment, setShouldShowFormAfterPayment] = useState(false)

  // Check if application fee is paid
  const applicationFeePaid = student.payments.find(p => p.purpose === 'application_fee' && p.status === 'paid')

  // Fetch application progress on mount
  useEffect(() => {
    const fetchProgress = async () => {
      if (applicationFeePaid) {
        try {
          const response = await fetch(`/api/application-progress?studentId=${student.id}`)
          const data = await response.json()
          if (response.ok && data.progress) {
            setApplicationProgress(data.progress)
            // Show form if incomplete and just paid
            if (data.progress.status === 'incomplete' && shouldShowFormAfterPayment) {
              setShowProgressForm(true)
              setShouldShowFormAfterPayment(false)
            }
          }
        } catch (error) {
          console.error('Failed to fetch progress:', error)
        }
      }
    }
    fetchProgress()
  }, [student.id, applicationFeePaid, shouldShowFormAfterPayment])

  const handlePay = async (paymentId: string) => {
    setPaying(paymentId)
    try {
      // Simulate Paystack/Flutterwave payment
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const response = await fetch(`/api/payments/${paymentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'paid', studentId: student.id })
      })

      if (!response.ok) throw new Error('Payment failed')
      
      toast({ title: 'Success!', description: 'Payment completed successfully' })
      
      // Check if this was an application fee payment
      const payment = student.payments.find(p => p.id === paymentId)
      if (payment?.purpose === 'application_fee') {
        setShouldShowFormAfterPayment(true)
      }
      
      onRefresh()
    } catch (error) {
      toast({ title: 'Error', description: 'Payment failed', variant: 'destructive' })
    } finally {
      setPaying(null)
    }
  }

  const handleGenerateInvoice = async () => {
    setGeneratingInvoice(true)
    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student.id,
          purpose: 'semester_registration',
          amount: 50000,
          session: student.currentSession || '2024/2025',
          semester: selectedSemester
        })
      })

      if (!response.ok) throw new Error('Failed to generate invoice')
      
      toast({ title: 'Success!', description: 'Invoice generated successfully' })
      onRefresh()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to generate invoice', variant: 'destructive' })
    } finally {
      setGeneratingInvoice(false)
    }
  }

  const downloadReceipt = async (payment: Payment) => {
    try {
      const response = await fetch('/api/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: payment.id,
          studentId: student.id,
          type: payment.status === 'paid' ? 'receipt' : 'invoice'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate PDF')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${payment.status === 'paid' ? 'Receipt' : 'Invoice'}_${payment.invoiceId}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      
      toast({ title: 'Success', description: 'PDF downloaded successfully' })
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to download PDF', variant: 'destructive' })
    }
  }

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

  const pendingPayments = student.payments.filter(p => p.status === 'pending')
  const paidPayments = student.payments.filter(p => p.status === 'paid')

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-green-700 to-green-600 dark:from-green-800 dark:to-green-700 text-white rounded-xl p-6 mb-8">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Welcome, {student.fullName.split(' ')[0]}! 👋</h1>
        <p className="text-green-100">Manage your academic records and payments</p>
        {student.currentSession && (
          <div className="mt-4 flex flex-wrap gap-3">
            <Badge className="bg-white/20 text-white border-white/30">
              <GraduationCap className="w-3 h-3 mr-1" />
              {student.currentLevel || 'NCE I'}
            </Badge>
            <Badge className="bg-white/20 text-white border-white/30">
              <Calendar className="w-3 h-3 mr-1" />
              Session: {student.currentSession}
            </Badge>
            <Badge className="bg-white/20 text-white border-white/30">
              <Clock className="w-3 h-3 mr-1" />
              {student.currentSemester || '1st Semester'}
            </Badge>
          </div>
        )}
      </div>

      {/* Status Alert */}
      {student.status === 'pending' && !applicationFeePaid && (
        <Alert className="mb-6 bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
          <AlertDescription className="text-yellow-700 dark:text-yellow-300">
            Your application is pending. Please complete your application fee payment to proceed.
          </AlertDescription>
        </Alert>
      )}
      
      {/* Application Fee Paid - Show Progress Form Prompt */}
      {applicationFeePaid && (!applicationProgress || applicationProgress.status === 'incomplete') && (
        <Alert className="mb-6 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
          <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <AlertDescription className="flex items-center justify-between">
            <div className="text-blue-700 dark:text-blue-300">
              <strong>Great! Your application fee has been paid.</strong> Please complete your registration form to continue.
            </div>
            <Button 
              size="sm" 
              onClick={() => setShowProgressForm(true)}
              className="bg-blue-600 hover:bg-blue-700 ml-4"
            >
              Complete Registration
            </Button>
          </AlertDescription>
        </Alert>
      )}
      
      {student.status === 'approved' && (
        <Alert className="mb-6 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800">
          <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-700 dark:text-green-300">
            Congratulations! Your application has been approved. Your Matric Number: <strong>{student.matricNumber}</strong>
          </AlertDescription>
        </Alert>
      )}

      {/* Progress Status Card - Show after application fee paid */}
      {applicationFeePaid && (
        <div className="mb-8">
          <ProgressStatusCard 
            progress={applicationProgress} 
            onStartForm={() => setShowProgressForm(true)}
          />
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Paid</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-400">
                  ₦{paidPayments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
                </p>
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
                <p className="text-lg font-bold text-yellow-700 dark:text-yellow-400">
                  ₦{pendingPayments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Level</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{student.currentLevel || 'NCE I'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-400 capitalize">{student.status}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-14 bg-gray-100 dark:bg-gray-800">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Dashboard</TabsTrigger>
          <TabsTrigger value="profile" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Profile</TabsTrigger>
          <TabsTrigger value="fees" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Fees</TabsTrigger>
          <TabsTrigger value="payments" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Payments</TabsTrigger>
          <TabsTrigger value="results" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Results</TabsTrigger>
          <TabsTrigger value="registration" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Registration</TabsTrigger>
          <TabsTrigger value="materials" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Materials</TabsTrigger>
          <TabsTrigger value="assignments" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Assignments</TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Attendance</TabsTrigger>
          <TabsTrigger value="exams" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Exams</TabsTrigger>
          <TabsTrigger value="id-card" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">ID Card</TabsTrigger>
          <TabsTrigger value="transcript" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Transcript</TabsTrigger>
          <TabsTrigger value="graduation" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Graduation</TabsTrigger>
          <TabsTrigger value="help" className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">Help</TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <StudentDashboard 
                studentId={student.id} 
                studentData={{
                  fullName: student.fullName,
                  matricNumber: student.matricNumber,
                  applicationNumber: student.applicationNumber,
                  programType: student.programType || 'NCE',
                  course: student.course,
                  currentLevel: student.currentLevel,
                  currentSession: student.currentSession,
                  currentSemester: student.currentSemester,
                  status: student.status
                }}
              />
              <RecentActivity studentId={student.id} limit={5} />
            </div>
            <div className="space-y-6">
              <StudentNotifications studentId={student.id} limit={5} />
              <StudentAnnouncements limit={5} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="profile">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 dark:text-white">
                    <User className="w-5 h-5" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <User className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Full Name</p>
                          <p className="font-medium dark:text-white">{student.fullName}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
                          <p className="font-medium dark:text-white">{student.email}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
                          <p className="font-medium dark:text-white">{student.phone}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">State of Origin</p>
                          <p className="font-medium dark:text-white">{student.stateOfOrigin}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <BookOpen className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Course</p>
                          <p className="font-medium dark:text-white">{student.course}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">Application Date</p>
                          <p className="font-medium dark:text-white">{new Date(student.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg border border-green-200 dark:border-green-800">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Application Number</p>
                        <p className="font-bold text-lg text-green-700 dark:text-green-400">{student.applicationNumber}</p>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Matric Number</p>
                        <p className="font-bold text-lg text-blue-700 dark:text-blue-400">{student.matricNumber || 'Not Assigned'}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div>
              <PhotoUpload
                studentId={student.id}
                studentName={student.fullName}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="fees">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <DollarSign className="w-5 h-5" />
                Fee Assessment
              </CardTitle>
              <CardDescription className="dark:text-gray-400">View your fee assessment and make payments</CardDescription>
            </CardHeader>
            <CardContent>
              <StudentFees 
                studentId={student.id} 
                studentStatus={student.status}
                programType={student.programType}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <CreditCard className="w-5 h-5" />
                  Payment History
                </CardTitle>
                <CardDescription className="dark:text-gray-400">View and manage your payments</CardDescription>
              </CardHeader>
              <CardContent>
                {student.payments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p>No payment records found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 dark:border-gray-700">
                          <TableHead className="dark:text-gray-300">Invoice ID</TableHead>
                          <TableHead className="dark:text-gray-300">Purpose</TableHead>
                          <TableHead className="dark:text-gray-300">Amount</TableHead>
                          <TableHead className="dark:text-gray-300">Status</TableHead>
                          <TableHead className="dark:text-gray-300">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {student.payments.map((payment) => (
                          <TableRow key={payment.id} className="border-gray-200 dark:border-gray-700">
                            <TableCell className="font-mono text-sm dark:text-gray-300">{payment.invoiceId}</TableCell>
                            <TableCell className="capitalize dark:text-gray-300">{payment.purpose.replace(/_/g, ' ')}</TableCell>
                            <TableCell className="font-medium dark:text-gray-300">₦{payment.amount.toLocaleString()}</TableCell>
                            <TableCell>{getPaymentStatusBadge(payment.status)}</TableCell>
                            <TableCell>
                              {payment.status === 'pending' ? (
                                <Button 
                                  size="sm" 
                                  className="bg-green-700 hover:bg-green-800 dark:bg-green-600 dark:hover:bg-green-700"
                                  onClick={() => handlePay(payment.id)}
                                  disabled={paying === payment.id}
                                >
                                  {paying === payment.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <>
                                      <CreditCard className="w-4 h-4 mr-1" />
                                      Pay
                                    </>
                                  )}
                                </Button>
                              ) : (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => downloadReceipt(payment)}
                                  className="dark:border-gray-600 dark:text-gray-300"
                                >
                                  <Download className="w-4 h-4 mr-1" />
                                  Receipt
                                </Button>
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
            <PaymentProofUpload 
              studentId={student.id}
              pendingPayments={student.payments.filter(p => p.status === 'pending').map(p => ({
                id: p.id,
                purpose: p.purpose.replace(/_/g, ' '),
                amount: p.amount
              }))}
            />
          </div>
        </TabsContent>

        <TabsContent value="results">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <FileText className="w-5 h-5" />
                Academic Results
              </CardTitle>
              <CardDescription className="dark:text-gray-400">View your semester results and GPA</CardDescription>
            </CardHeader>
            <CardContent>
              <ResultsDashboard 
                studentId={student.id} 
                studentStatus={student.status} 
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="registration">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <BookOpen className="w-5 h-5" />
                Course Registration
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Register for courses this semester</CardDescription>
            </CardHeader>
            <CardContent>
              <CourseRegistration 
                studentId={student.id}
                studentStatus={student.status}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="materials">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <BookOpen className="w-5 h-5" />
                Course Materials
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Access learning resources for your courses</CardDescription>
            </CardHeader>
            <CardContent>
              <StudentMaterials 
                studentId={student.id}
                studentStatus={student.status}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exams">
          <StudentExamTimetable studentId={student.id} />
        </TabsContent>

        <TabsContent value="assignments">
          <StudentAssignments studentId={student.id} />
        </TabsContent>

        <TabsContent value="attendance">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <UserCheck className="w-5 h-5" />
                Attendance Records
              </CardTitle>
              <CardDescription className="dark:text-gray-400">View your attendance records and statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <StudentAttendance studentId={student.id} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="id-card">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <CreditCard className="w-5 h-5" />
                Student ID Card
              </CardTitle>
              <CardDescription className="dark:text-gray-400">View and download your student ID card</CardDescription>
            </CardHeader>
            <CardContent>
              <StudentIDCard 
                studentId={student.id}
                studentStatus={student.status}
                studentData={{
                  fullName: student.fullName,
                  matricNumber: student.matricNumber,
                  applicationNumber: student.applicationNumber,
                  programType: student.programType || 'NCE',
                  course: student.course,
                  currentLevel: student.currentLevel
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transcript">
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <FileText className="w-5 h-5" />
                Transcript Services
              </CardTitle>
              <CardDescription className="dark:text-gray-400">Request and manage your academic transcripts</CardDescription>
            </CardHeader>
            <CardContent>
              <TranscriptGeneration 
                studentId={student.id}
                studentStatus={student.status}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="graduation">
          <StudentGraduationStatus studentId={student.id} />
        </TabsContent>

        {/* Help & Support Tab */}
        <TabsContent value="help">
          <HelpSupport />
        </TabsContent>
      </Tabs>

      {/* Progress Registration Form Modal */}
      <ProgressRegistrationForm
        studentId={student.id}
        isOpen={showProgressForm}
        existingProgress={applicationProgress}
        onComplete={() => {
          setShowProgressForm(false)
          onRefresh()
        }}
        onSkip={() => setShowProgressForm(false)}
      />
    </div>
  )
}

// Main Student Page
export default function StudentPage() {
  const [student, setStudent] = useState<Student | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)

  const handleLogin = (studentData: Student, session?: string) => {
    setStudent(studentData)
    if (session) setSessionId(session)
  }

  const handleLogout = () => {
    setStudent(null)
    setSessionId(null)
  }

  // Inactivity timeout hook
  const { showWarning, timeRemaining, extendSession, logout } = useInactivityTimeout({
    timeoutMinutes: 30,
    warningMinutes: 5,
    sessionId: sessionId || undefined,
    userType: 'student',
    userId: student?.id,
    onLogout: handleLogout,
  })

  const refreshStudent = async () => {
    if (!student) return
    try {
      const response = await fetch(`/api/students?status=all`)
      const data = await response.json()
      const currentStudent = data.students.find((s: Student) => s.id === student.id)
      if (currentStudent) {
        setStudent(currentStudent)
      }
      
      // Also refresh payments
      const paymentsResponse = await fetch(`/api/payments?studentId=${student.id}`)
      const paymentsData = await paymentsResponse.json()
      setStudent(prev => prev ? { ...prev, payments: paymentsData.payments } : null)
    } catch (error) {
      console.error('Failed to refresh student data:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <StudentHeader student={student} onLogout={logout} />
      
      {student ? (
        <StudentPortalContent student={student} onRefresh={refreshStudent} />
      ) : (
        <LoginForm onLogin={handleLogin} />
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
              <Button onClick={extendSession} className="bg-green-600 hover:bg-green-700">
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
