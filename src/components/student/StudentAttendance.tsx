'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  UserCheck,
  UserX,
  Timer,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react'

interface AttendanceRecord {
  id: string
  date: Date
  status: string
  remarks: string | null
  course: {
    code: string
    title: string
    creditUnit: number
  }
}

interface Statistics {
  totalClasses: number
  present: number
  absent: number
  late: number
  excused: number
  attendanceRate: number
}

interface CourseAttendance {
  courseId: string
  courseCode: string
  courseTitle: string
  present: number
  absent: number
  late: number
  excused: number
  total: number
  rate: number
}

interface StudentAttendanceProps {
  studentId: string
}

export default function StudentAttendance({ studentId }: StudentAttendanceProps) {
  const [loading, setLoading] = useState(true)
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [courseAttendance, setCourseAttendance] = useState<CourseAttendance[]>([])
  const [courseFilter, setCourseFilter] = useState('all')

  useEffect(() => {
    fetchAttendance()
  }, [studentId])

  const fetchAttendance = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/attendance?studentId=${studentId}`)
      const data = await response.json()

      if (response.ok) {
        setAttendance(data.attendance || [])
        setStatistics(data.statistics)
        setCourseAttendance(data.courseAttendance || [])
      }
    } catch (error) {
      console.error('Error fetching attendance:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAttendance = courseFilter === 'all' 
    ? attendance 
    : attendance.filter(a => a.course.code === courseFilter)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>
      case 'absent':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>
      case 'late':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><Timer className="w-3 h-3 mr-1" />Late</Badge>
      case 'excused':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"><AlertCircle className="w-3 h-3 mr-1" />Excused</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getAttendanceColor = (rate: number) => {
    if (rate >= 75) return 'text-green-600 dark:text-green-400'
    if (rate >= 50) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getAttendanceStatus = (rate: number) => {
    if (rate >= 75) return { icon: TrendingUp, text: 'Good Standing', color: 'text-green-600 dark:text-green-400' }
    if (rate >= 50) return { icon: Minus, text: 'Warning - Below 75%', color: 'text-yellow-600 dark:text-yellow-400' }
    return { icon: TrendingDown, text: 'Critical - May Affect Exams', color: 'text-red-600 dark:text-red-400' }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
      </div>
    )
  }

  const status = statistics ? getAttendanceStatus(statistics.attendanceRate) : null
  const StatusIcon = status?.icon || Minus

  return (
    <div className="space-y-6">
      {/* Overall Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Classes</p>
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{statistics?.totalClasses || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-center gap-2">
              <UserCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Present</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{statistics?.present || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-center gap-2">
              <UserX className="w-5 h-5 text-red-600 dark:text-red-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Absent</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-400">{statistics?.absent || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-center gap-2">
              <Timer className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Late</p>
                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-400">{statistics?.late || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-center gap-2">
              <AlertCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Excused</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-400">{statistics?.excused || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-gray-800 dark:to-teal-900/30 border-teal-200 dark:border-teal-800">
          <CardContent className="pt-4">
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">Attendance Rate</p>
              <p className={`text-2xl font-bold ${getAttendanceColor(statistics?.attendanceRate || 0)}`}>
                {statistics?.attendanceRate || 0}%
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Status Alert */}
      {status && (
        <Card className={`border-l-4 ${statistics?.attendanceRate && statistics.attendanceRate >= 75 ? 'border-l-green-500 bg-green-50 dark:bg-green-900/20' : statistics?.attendanceRate && statistics.attendanceRate >= 50 ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' : 'border-l-red-500 bg-red-50 dark:bg-red-900/20'}`}>
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <StatusIcon className={`w-6 h-6 ${status.color}`} />
              <div>
                <p className={`font-medium ${status.color}`}>{status.text}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {statistics?.attendanceRate && statistics.attendanceRate >= 75 
                    ? 'You are meeting the minimum attendance requirement (75%).'
                    : statistics?.attendanceRate && statistics.attendanceRate >= 50
                    ? 'Your attendance is below the recommended 75%. Please improve to avoid exam restrictions.'
                    : 'Your attendance is critically low. You may be barred from taking exams.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Attendance Progress Bar */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg dark:text-white">Overall Attendance Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Current Progress</span>
              <span className={`font-medium ${getAttendanceColor(statistics?.attendanceRate || 0)}`}>
                {statistics?.attendanceRate || 0}%
              </span>
            </div>
            <Progress value={statistics?.attendanceRate || 0} className="h-3" />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Minimum required: 75% for exam eligibility
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Course-wise Attendance */}
      {courseAttendance.length > 0 && (
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-lg dark:text-white">Attendance by Course</CardTitle>
            <CardDescription className="dark:text-gray-400">Your attendance breakdown per course</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Course</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Present</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Absent</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Late</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Excused</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Total</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courseAttendance.map((course) => (
                    <TableRow key={course.courseId} className="border-gray-200 dark:border-gray-700">
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{course.courseCode}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{course.courseTitle}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-green-600 dark:text-green-400">{course.present}</TableCell>
                      <TableCell className="text-center text-red-600 dark:text-red-400">{course.absent}</TableCell>
                      <TableCell className="text-center text-yellow-600 dark:text-yellow-400">{course.late}</TableCell>
                      <TableCell className="text-center text-blue-600 dark:text-blue-400">{course.excused}</TableCell>
                      <TableCell className="text-center dark:text-gray-300">{course.total}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Progress value={course.rate} className="w-16 h-2" />
                          <span className={`font-medium ${getAttendanceColor(course.rate)}`}>
                            {course.rate}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Attendance Records */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg dark:text-white">Recent Attendance Records</CardTitle>
              <CardDescription className="dark:text-gray-400">Your attendance history</CardDescription>
            </div>
            {courseAttendance.length > 0 && (
              <Select value={courseFilter} onValueChange={setCourseFilter}>
                <SelectTrigger className="w-48 dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="All Courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {courseAttendance.map(course => (
                    <SelectItem key={course.courseId} value={course.courseCode}>
                      {course.courseCode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {filteredAttendance.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No attendance records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Date</TableHead>
                    <TableHead className="dark:text-gray-300">Course</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAttendance.slice(0, 20).map((record) => (
                    <TableRow key={record.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell className="dark:text-gray-300">
                        {new Date(record.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{record.course.code}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{record.course.title}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                        {record.remarks || '-'}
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
  )
}
