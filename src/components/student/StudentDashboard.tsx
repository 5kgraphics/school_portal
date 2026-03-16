'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  GraduationCap,
  BookOpen,
  Calendar,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  UserCheck,
  ClipboardList
} from 'lucide-react'
import QuickActionsPanel from './QuickActionsPanel'

interface StudentDashboardProps {
  studentId: string
  studentData: {
    fullName: string
    matricNumber: string | null
    applicationNumber: string
    programType: string
    course: string
    currentLevel: string | null
    currentSession: string | null
    currentSemester: string | null
    status: string
  }
  onQuickAction?: () => void
}

interface DashboardStats {
  totalCourses: number
  registeredCourses: number
  attendanceRate: number
  pendingFees: number
  gpa: number | null
  totalCredits: number
  pendingAssignments: number
  upcomingExams: number
}

export default function StudentDashboard({ studentId, studentData }: StudentDashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [studentId])

  const fetchDashboardStats = async () => {
    setLoading(true)
    try {
      // Fetch multiple data points
      const [feesRes, attendanceRes, resultsRes, coursesRes] = await Promise.all([
        fetch(`/api/student-fees?studentId=${studentId}`),
        fetch(`/api/attendance?studentId=${studentId}`),
        fetch(`/api/results?studentId=${studentId}`),
        fetch(`/api/course-registration?studentId=${studentId}`)
      ])

      const feesData = await feesRes.json()
      const attendanceData = await attendanceRes.json()
      const resultsData = await resultsRes.json()
      const coursesData = await coursesRes.json()

      const pendingFees = feesData.fees?.filter((f: any) => f.status === 'pending').reduce((sum: number, f: any) => sum + f.balance, 0) || 0
      const attendanceRate = attendanceData.statistics?.attendanceRate || 0
      const gpa = resultsData.cgpa || null
      const registeredCourses = coursesData.registrations?.length || 0

      setStats({
        totalCourses: registeredCourses,
        registeredCourses,
        attendanceRate,
        pendingFees,
        gpa,
        totalCredits: resultsData.totalCredits || 0,
        pendingAssignments: 0,
        upcomingExams: 0
      })
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const getProgramTypeLabel = (type: string) => {
    switch (type) {
      case 'NCE': return 'NCE'
      case 'DIPLOMA': return 'Diploma'
      case 'B_ED': return 'B.Ed'
      case 'B_SC': return 'B.Sc'
      default: return type
    }
  }

  const getProgramTypeColor = (type: string) => {
    switch (type) {
      case 'NCE': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'DIPLOMA': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      case 'B_ED': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300'
      case 'B_SC': return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
  }

  const getAttendanceStatus = (rate: number) => {
    if (rate >= 75) return { status: 'Good', color: 'text-green-600 dark:text-green-400' }
    if (rate >= 50) return { status: 'Warning', color: 'text-yellow-600 dark:text-yellow-400' }
    return { status: 'Critical', color: 'text-red-600 dark:text-red-400' }
  }

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse bg-gray-100 dark:bg-gray-800">
            <CardContent className="py-6">
              <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const attendanceInfo = stats ? getAttendanceStatus(stats.attendanceRate) : { status: 'N/A', color: 'text-gray-500' }

  return (
    <div className="space-y-6">
      {/* Student Info Card */}
      <Card className="bg-gradient-to-r from-green-700 to-green-600 dark:from-green-800 dark:to-green-700 text-white border-0">
        <CardContent className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <GraduationCap className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{studentData.fullName}</h2>
                <p className="text-green-100 text-sm">
                  {studentData.matricNumber || studentData.applicationNumber}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className={getProgramTypeColor(studentData.programType)}>
                {getProgramTypeLabel(studentData.programType)}
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30">
                {studentData.currentLevel || 'NCE I'}
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30">
                {studentData.currentSession || '2024/2025'}
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30">
                {studentData.currentSemester || '1st Semester'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Registered Courses */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Registered Courses</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{stats?.registeredCourses || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Rate */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 dark:text-gray-400">Attendance</p>
                <div className="flex items-center gap-2">
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{stats?.attendanceRate || 0}%</p>
                  <span className={`text-xs font-medium ${attendanceInfo.color}`}>{attendanceInfo.status}</span>
                </div>
                <Progress value={stats?.attendanceRate || 0} className="h-1.5 mt-1" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CGPA */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Current CGPA</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {stats?.gpa ? stats.gpa.toFixed(2) : 'N/A'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Fees */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Pending Fees</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  ₦{(stats?.pendingFees || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg dark:text-white">Academic Progress</CardTitle>
          <CardDescription className="dark:text-gray-400">Your current academic status overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {/* Attendance Progress */}
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium dark:text-white">Attendance Rate</span>
                <span className={`text-sm font-bold ${attendanceInfo.color}`}>{stats?.attendanceRate || 0}%</span>
              </div>
              <Progress value={stats?.attendanceRate || 0} className="h-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Min. 75% required for exams
              </p>
            </div>

            {/* Status */}
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                {studentData.status === 'approved' ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium dark:text-white">Account Status</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    <span className="text-sm font-medium dark:text-white">Account Status</span>
                  </>
                )}
              </div>
              <p className={`text-lg font-bold ${studentData.status === 'approved' ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                {studentData.status === 'approved' ? 'Active' : 'Pending'}
              </p>
            </div>

            {/* Program Info */}
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium dark:text-white">Program</span>
              </div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{studentData.course}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{getProgramTypeLabel(studentData.programType)} Program</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
