'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import {
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Download,
  UserCheck,
  UserX,
  Timer,
  FileSpreadsheet
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Student {
  id: string
  fullName: string
  matricNumber: string | null
  applicationNumber: string
  programType: string
  currentLevel: string | null
}

interface Course {
  id: string
  code: string
  title: string
  level: string
  semester: string
}

interface AttendanceRecord {
  id: string
  studentId: string
  courseId: string
  date: Date
  status: string
  remarks: string | null
  recordedBy: string
  recorderName: string
  createdAt: Date
  student: Student
  course: {
    code: string
    title: string
  }
}

interface Statistics {
  totalRecords: number
  present: number
  absent: number
  late: number
  excused: number
}

interface CourseSummary {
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

export default function AttendanceManager() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [courseSummary, setCourseSummary] = useState<CourseSummary[]>([])
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  
  // Dialogs
  const [showRecordDialog, setShowRecordDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null)
  
  // Recording form
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedStudents, setSelectedStudents] = useState<Map<string, { status: string; remarks: string }>>(new Map())
  const [submitting, setSubmitting] = useState(false)
  const [editingStatus, setEditingStatus] = useState('')
  const [editingRemarks, setEditingRemarks] = useState('')

  useEffect(() => {
    fetchData()
  }, [courseFilter, dateFilter])

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('admin', 'true')
      if (courseFilter !== 'all') params.append('courseId', courseFilter)
      if (dateFilter) params.append('date', dateFilter)
      
      const response = await fetch(`/api/attendance?${params.toString()}`)
      const data = await response.json()
      
      if (response.ok) {
        setAttendance(data.attendance || [])
        setCourses(data.courses || [])
        setStudents(data.students || [])
        setStatistics(data.statistics)
        setCourseSummary(data.courseSummary || [])
      }
    } catch (error) {
      console.error('Error fetching attendance:', error)
      toast({ title: 'Error', description: 'Failed to fetch attendance data', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const filteredAttendance = attendance.filter(record => {
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      return (
        record.student.fullName.toLowerCase().includes(search) ||
        record.student.matricNumber?.toLowerCase().includes(search) ||
        record.student.applicationNumber.toLowerCase().includes(search) ||
        record.course.code.toLowerCase().includes(search)
      )
    }
    return true
  })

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

  const handleOpenRecordDialog = () => {
    setSelectedCourse('')
    setSelectedDate(new Date().toISOString().split('T')[0])
    setSelectedStudents(new Map())
    setShowRecordDialog(true)
  }

  const handleCourseSelect = async (courseId: string) => {
    setSelectedCourse(courseId)
    setSelectedStudents(new Map())
    
    // Get students registered for this course
    try {
      const response = await fetch(`/api/course-registration?courseId=${courseId}`)
      const data = await response.json()
      
      if (response.ok && data.students) {
        const newMap = new Map<string, { status: string; remarks: string }>()
        data.students.forEach((student: Student) => {
          newMap.set(student.id, { status: 'present', remarks: '' })
        })
        setSelectedStudents(newMap)
      } else {
        // If no registrations, show all approved students
        const newMap = new Map<string, { status: string; remarks: string }>()
        students.forEach(student => {
          newMap.set(student.id, { status: 'present', remarks: '' })
        })
        setSelectedStudents(newMap)
      }
    } catch (error) {
      console.error('Error fetching students for course:', error)
    }
  }

  const handleStudentStatusChange = (studentId: string, status: string) => {
    const newMap = new Map(selectedStudents)
    const current = newMap.get(studentId) || { status: 'present', remarks: '' }
    newMap.set(studentId, { ...current, status })
    setSelectedStudents(newMap)
  }

  const handleSelectAll = (status: string) => {
    const newMap = new Map(selectedStudents)
    selectedStudents.forEach((value, key) => {
      newMap.set(key, { ...value, status })
    })
    setSelectedStudents(newMap)
  }

  const handleSubmitAttendance = async () => {
    if (!selectedCourse || !selectedDate || selectedStudents.size === 0) {
      toast({ title: 'Error', description: 'Please select course, date, and at least one student', variant: 'destructive' })
      return
    }

    setSubmitting(true)
    try {
      const records = Array.from(selectedStudents.entries()).map(([studentId, data]) => ({
        studentId,
        status: data.status,
        remarks: data.remarks
      }))

      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: selectedCourse,
          date: selectedDate,
          records,
          recordedBy: 'admin',
          recorderName: 'Administrator'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to record attendance')
      }

      toast({ title: 'Success', description: data.message })
      setShowRecordDialog(false)
      fetchData()
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to record attendance', variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditRecord = async () => {
    if (!selectedRecord) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/attendance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedRecord.id,
          status: editingStatus,
          remarks: editingRemarks
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update attendance')
      }

      toast({ title: 'Success', description: 'Attendance updated successfully' })
      setShowEditDialog(false)
      fetchData()
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to update attendance', variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteRecord = async (id: string) => {
    if (!confirm('Are you sure you want to delete this attendance record?')) return

    try {
      const response = await fetch(`/api/attendance?id=${id}`, { method: 'DELETE' })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete record')
      }

      toast({ title: 'Success', description: 'Attendance record deleted' })
      fetchData()
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to delete record', variant: 'destructive' })
    }
  }

  const openEditDialog = (record: AttendanceRecord) => {
    setSelectedRecord(record)
    setEditingStatus(record.status)
    setEditingRemarks(record.remarks || '')
    setShowEditDialog(true)
  }

  const exportToCSV = () => {
    const headers = ['Student Name', 'Matric Number', 'Course', 'Date', 'Status', 'Remarks', 'Recorded By']
    const rows = filteredAttendance.map(record => [
      record.student.fullName,
      record.student.matricNumber || record.student.applicationNumber,
      `${record.course.code} - ${record.course.title}`,
      new Date(record.date).toLocaleDateString(),
      record.status,
      record.remarks || '',
      record.recorderName
    ])

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)

    toast({ title: 'Success', description: 'Attendance exported to CSV' })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Records</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{statistics?.totalRecords || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Present</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{statistics?.present || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <UserX className="w-5 h-5 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Absent</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-400">{statistics?.absent || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                <Timer className="w-5 h-5 text-yellow-700 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Late</p>
                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-400">{statistics?.late || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Excused</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-400">{statistics?.excused || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Summary */}
      {courseSummary.length > 0 && (
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-lg dark:text-white">Course Attendance Summary</CardTitle>
            <CardDescription className="dark:text-gray-400">Attendance rates by course</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {courseSummary.map(course => (
                <div key={course.courseId} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm dark:text-white">{course.courseCode}</span>
                    <span className={`text-sm font-bold ${course.rate >= 75 ? 'text-green-600 dark:text-green-400' : course.rate >= 50 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                      {course.rate}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 truncate">{course.courseTitle}</p>
                  <Progress value={course.rate} className="h-2" />
                  <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span className="text-green-600 dark:text-green-400">P:{course.present}</span>
                    <span className="text-red-600 dark:text-red-400">A:{course.absent}</span>
                    <span className="text-yellow-600 dark:text-yellow-400">L:{course.late}</span>
                    <span className="text-blue-600 dark:text-blue-400">E:{course.excused}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by student name, matric number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <Select value={courseFilter} onValueChange={setCourseFilter}>
          <SelectTrigger className="w-full sm:w-48 dark:bg-gray-700 dark:border-gray-600">
            <SelectValue placeholder="All Courses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Courses</SelectItem>
            {courses.map(course => (
              <SelectItem key={course.id} value={course.id}>
                {course.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="w-full sm:w-44 dark:bg-gray-700 dark:border-gray-600"
        />
        <Button onClick={handleOpenRecordDialog} className="bg-blue-700 hover:bg-blue-800 dark:bg-blue-600">
          <Plus className="w-4 h-4 mr-2" />
          Record Attendance
        </Button>
        <Button variant="outline" onClick={exportToCSV} className="dark:border-gray-600">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Attendance Table */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-200 dark:border-gray-700">
                <TableHead className="dark:text-gray-300">Student</TableHead>
                <TableHead className="dark:text-gray-300">Matric Number</TableHead>
                <TableHead className="dark:text-gray-300">Course</TableHead>
                <TableHead className="dark:text-gray-300">Date</TableHead>
                <TableHead className="dark:text-gray-300">Status</TableHead>
                <TableHead className="dark:text-gray-300">Remarks</TableHead>
                <TableHead className="dark:text-gray-300">Recorded By</TableHead>
                <TableHead className="dark:text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAttendance.length === 0 ? (
                <TableRow className="border-gray-200 dark:border-gray-700">
                  <TableCell colSpan={8} className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No attendance records found
                  </TableCell>
                </TableRow>
              ) : (
                filteredAttendance.map((record) => (
                  <TableRow key={record.id} className="border-gray-200 dark:border-gray-700">
                    <TableCell className="dark:text-gray-300">{record.student.fullName}</TableCell>
                    <TableCell className="dark:text-gray-300">{record.student.matricNumber || record.student.applicationNumber}</TableCell>
                    <TableCell className="dark:text-gray-300">{record.course.code}</TableCell>
                    <TableCell className="dark:text-gray-300">{new Date(record.date).toLocaleDateString()}</TableCell>
                    <TableCell>{getStatusBadge(record.status)}</TableCell>
                    <TableCell className="text-sm text-gray-500 dark:text-gray-400">{record.remarks || '-'}</TableCell>
                    <TableCell className="text-sm dark:text-gray-300">{record.recorderName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(record)}
                          className="dark:border-gray-600"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteRecord(record.id)}
                          className="text-red-600 hover:text-red-700 dark:border-gray-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Record Attendance Dialog */}
      <Dialog open={showRecordDialog} onOpenChange={setShowRecordDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Record Attendance</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Select course and date, then mark student attendance
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Course</Label>
                <Select value={selectedCourse} onValueChange={handleCourseSelect}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map(course => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.code} - {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Date</Label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>

            {selectedCourse && selectedStudents.size > 0 && (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Quick Actions:</span>
                  <Button size="sm" variant="outline" onClick={() => handleSelectAll('present')} className="dark:border-gray-600">
                    <UserCheck className="w-3 h-3 mr-1" /> All Present
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleSelectAll('absent')} className="dark:border-gray-600">
                    <UserX className="w-3 h-3 mr-1" /> All Absent
                  </Button>
                </div>

                <div className="border rounded-lg dark:border-gray-600">
                  <Table>
                    <TableHeader>
                      <TableRow className="dark:border-gray-600">
                        <TableHead className="dark:text-gray-300">#</TableHead>
                        <TableHead className="dark:text-gray-300">Student</TableHead>
                        <TableHead className="dark:text-gray-300">Matric Number</TableHead>
                        <TableHead className="dark:text-gray-300">Status</TableHead>
                        <TableHead className="dark:text-gray-300">Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Array.from(selectedStudents.entries()).map(([studentId, data], index) => {
                        const student = students.find(s => s.id === studentId)
                        if (!student) return null
                        
                        return (
                          <TableRow key={studentId} className="dark:border-gray-600">
                            <TableCell className="dark:text-gray-300">{index + 1}</TableCell>
                            <TableCell className="dark:text-gray-300">{student.fullName}</TableCell>
                            <TableCell className="dark:text-gray-300">{student.matricNumber || student.applicationNumber}</TableCell>
                            <TableCell>
                              <Select 
                                value={data.status} 
                                onValueChange={(value) => handleStudentStatusChange(studentId, value)}
                              >
                                <SelectTrigger className="w-28 dark:bg-gray-700 dark:border-gray-600">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="present">Present</SelectItem>
                                  <SelectItem value="absent">Absent</SelectItem>
                                  <SelectItem value="late">Late</SelectItem>
                                  <SelectItem value="excused">Excused</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Input
                                placeholder="Remarks..."
                                value={data.remarks}
                                onChange={(e) => {
                                  const newMap = new Map(selectedStudents)
                                  newMap.set(studentId, { ...data, remarks: e.target.value })
                                  setSelectedStudents(newMap)
                                }}
                                className="dark:bg-gray-700 dark:border-gray-600"
                              />
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRecordDialog(false)} className="dark:border-gray-600">
              Cancel
            </Button>
            <Button onClick={handleSubmitAttendance} disabled={submitting || !selectedCourse || selectedStudents.size === 0}>
              {submitting ? 'Saving...' : 'Save Attendance'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Edit Attendance Record</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Update attendance status and remarks
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Status</Label>
              <Select value={editingStatus} onValueChange={setEditingStatus}>
                <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="excused">Excused</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Remarks</Label>
              <Textarea
                value={editingRemarks}
                onChange={(e) => setEditingRemarks(e.target.value)}
                placeholder="Optional remarks..."
                className="dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)} className="dark:border-gray-600">
              Cancel
            </Button>
            <Button onClick={handleEditRecord} disabled={submitting}>
              {submitting ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
