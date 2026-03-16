'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Calendar,
  Clock,
  MapPin,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Play,
  Pause,
  XCircle,
  Loader2
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface ExamTimetable {
  id: string
  courseId: string
  examType: string
  session: string
  semester: string
  examDate: string
  startTime: string
  endTime: string
  venue: string | null
  status: string
  instructions: string | null
  course: {
    id: string
    code: string
    title: string
    creditUnit: number
    level: string
    program: {
      name: string
    } | null
  }
}

interface Course {
  id: string
  code: string
  title: string
  level: string
  semester: string
}

interface Statistics {
  total: number
  scheduled: number
  ongoing: number
  completed: number
  postponed: number
}

interface ExamTimetableManagerProps {
  adminEmail: string
  adminName?: string
}

export function ExamTimetableManager({ adminEmail, adminName = 'Admin' }: ExamTimetableManagerProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [timetables, setTimetables] = useState<ExamTimetable[]>([])
  const [stats, setStats] = useState<Statistics>({ total: 0, scheduled: 0, ongoing: 0, completed: 0, postponed: 0 })
  const [courses, setCourses] = useState<Course[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [sessionFilter, setSessionFilter] = useState('all')
  const [semesterFilter, setSemesterFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [selectedExam, setSelectedExam] = useState<ExamTimetable | null>(null)
  const [processing, setProcessing] = useState<string | null>(null)
  const [editMode, setEditMode] = useState(false)

  const [formData, setFormData] = useState({
    courseId: '',
    examType: 'regular',
    session: '2024/2025',
    semester: '1st Semester',
    examDate: '',
    startTime: '09:00',
    endTime: '12:00',
    venue: '',
    instructions: ''
  })

  useEffect(() => {
    fetchTimetables()
    fetchCourses()
  }, [sessionFilter, semesterFilter])

  const fetchTimetables = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (sessionFilter !== 'all') params.append('session', sessionFilter)
      if (semesterFilter !== 'all') params.append('semester', semesterFilter)

      const response = await fetch(`/api/exam-timetable?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setTimetables(data.timetables || [])
        setStats(data.stats || stats)
      }
    } catch (error) {
      console.error('Failed to fetch timetables:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch exam timetables',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses')
      if (response.ok) {
        const data = await response.json()
        setCourses(data.courses || [])
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.courseId || !formData.examDate) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      })
      return
    }

    try {
      setProcessing('submit')
      const response = await fetch('/api/exam-timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          createdBy: adminEmail,
          creatorName: adminName
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Success',
          description: editMode ? 'Exam timetable updated' : 'Exam scheduled successfully'
        })
        setDialogOpen(false)
        resetForm()
        fetchTimetables()
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to schedule exam',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to schedule exam',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleAction = async (examId: string, action: string, data?: Record<string, unknown>) => {
    try {
      setProcessing(examId)
      const response = await fetch('/api/exam-timetable', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timetableId: examId,
          action,
          data
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Exam ${action} successful`
        })
        fetchTimetables()
        setDetailsOpen(false)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${action} exam`,
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleDelete = async (examId: string) => {
    if (!confirm('Are you sure you want to delete this exam schedule?')) return

    try {
      setProcessing(examId)
      const response = await fetch(`/api/exam-timetable?id=${examId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Exam deleted successfully'
        })
        fetchTimetables()
        setDetailsOpen(false)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete exam',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const resetForm = () => {
    setFormData({
      courseId: '',
      examType: 'regular',
      session: '2024/2025',
      semester: '1st Semester',
      examDate: '',
      startTime: '09:00',
      endTime: '12:00',
      venue: '',
      instructions: ''
    })
    setEditMode(false)
  }

  const openEditDialog = (exam: ExamTimetable) => {
    setFormData({
      courseId: exam.courseId,
      examType: exam.examType,
      session: exam.session,
      semester: exam.semester,
      examDate: new Date(exam.examDate).toISOString().split('T')[0],
      startTime: exam.startTime,
      endTime: exam.endTime,
      venue: exam.venue || '',
      instructions: exam.instructions || ''
    })
    setEditMode(true)
    setDialogOpen(true)
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      scheduled: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-300', icon: <Clock className="w-3 h-3 mr-1" /> },
      ongoing: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300', icon: <Play className="w-3 h-3 mr-1" /> },
      completed: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-300', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
      postponed: { bg: 'bg-yellow-100 dark:bg-yellow-900', text: 'text-yellow-800 dark:text-yellow-300', icon: <Pause className="w-3 h-3 mr-1" /> },
      cancelled: { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-300', icon: <XCircle className="w-3 h-3 mr-1" /> }
    }
    const style = styles[status] || styles.scheduled
    return (
      <Badge className={`${style.bg} ${style.text} flex items-center`}>
        {style.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const filteredTimetables = timetables.filter(exam => {
    const query = searchQuery.toLowerCase()
    return (
      exam.course.code.toLowerCase().includes(query) ||
      exam.course.title.toLowerCase().includes(query) ||
      (exam.venue && exam.venue.toLowerCase().includes(query))
    )
  })

  // Group exams by date
  const groupedExams = filteredTimetables.reduce((acc, exam) => {
    const date = new Date(exam.examDate).toDateString()
    if (!acc[date]) {
      acc[date] = []
    }
    acc[date].push(exam)
    return acc
  }, {} as Record<string, typeof filteredTimetables>)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading exam schedules...</span>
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
                <Calendar className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400">Total Exams</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-sky-50 to-sky-100 dark:from-gray-800 dark:to-sky-900/30 border-sky-200 dark:border-sky-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-200 dark:bg-sky-800 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-sky-700 dark:text-sky-400" />
              </div>
              <div>
                <p className="text-xs text-sky-600 dark:text-sky-400">Scheduled</p>
                <p className="text-xl font-bold text-sky-700 dark:text-sky-300">{stats.scheduled}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <Play className="w-5 h-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-green-600 dark:text-green-400">Ongoing</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-300">{stats.ongoing}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-gray-200 dark:border-gray-600">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-gray-700 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-xl font-bold text-gray-700 dark:text-gray-300">{stats.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                <Pause className="w-5 h-5 text-yellow-700 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-yellow-600 dark:text-yellow-400">Postponed</p>
                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-300">{stats.postponed}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by course code, title, or venue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <Select value={sessionFilter} onValueChange={setSessionFilter}>
          <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
            <SelectValue placeholder="Session" />
          </SelectTrigger>
          <SelectContent className="dark:bg-gray-700">
            <SelectItem value="all">All Sessions</SelectItem>
            <SelectItem value="2024/2025">2024/2025</SelectItem>
            <SelectItem value="2023/2024">2023/2024</SelectItem>
          </SelectContent>
        </Select>
        <Select value={semesterFilter} onValueChange={setSemesterFilter}>
          <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
            <SelectValue placeholder="Semester" />
          </SelectTrigger>
          <SelectContent className="dark:bg-gray-700">
            <SelectItem value="all">All Semesters</SelectItem>
            <SelectItem value="1st Semester">1st Semester</SelectItem>
            <SelectItem value="2nd Semester">2nd Semester</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={() => { resetForm(); setDialogOpen(true) }} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Schedule Exam
        </Button>
        <Button variant="outline" onClick={fetchTimetables} className="dark:border-gray-600">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {/* Exam Schedule Table */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">Exam Schedule</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Manage examination timetables for all courses
          </CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(groupedExams).length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No exam schedules found</p>
              <p className="text-sm">Click "Schedule Exam" to create one</p>
            </div>
          ) : (
            Object.entries(groupedExams).map(([date, exams]) => (
              <div key={date} className="mb-6">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  {new Date(date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="dark:border-gray-700">
                        <TableHead className="dark:text-gray-300">Time</TableHead>
                        <TableHead className="dark:text-gray-300">Course</TableHead>
                        <TableHead className="dark:text-gray-300">Type</TableHead>
                        <TableHead className="dark:text-gray-300">Venue</TableHead>
                        <TableHead className="dark:text-gray-300">Status</TableHead>
                        <TableHead className="dark:text-gray-300">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {exams.map((exam) => (
                        <TableRow key={exam.id} className="dark:border-gray-700">
                          <TableCell className="dark:text-gray-200">
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-400" />
                              {exam.startTime} - {exam.endTime}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium dark:text-white">{exam.course.code}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{exam.course.title}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="dark:border-gray-600">
                              {exam.examType}
                            </Badge>
                          </TableCell>
                          <TableCell className="dark:text-gray-200">
                            {exam.venue || 'TBA'}
                          </TableCell>
                          <TableCell>{getStatusBadge(exam.status)}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => { setSelectedExam(exam); setDetailsOpen(true) }}
                                className="dark:border-gray-600"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEditDialog(exam)}
                                className="dark:border-gray-600"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              {editMode ? 'Edit Exam Schedule' : 'Schedule New Exam'}
            </DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              {editMode ? 'Update exam details' : 'Create a new exam timetable entry'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Course *</Label>
              <Select value={formData.courseId} onValueChange={(v) => setFormData({ ...formData, courseId: v })}>
                <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent className="dark:bg-gray-700 max-h-60">
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.code} - {course.title} ({course.level})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Exam Type</Label>
                <Select value={formData.examType} onValueChange={(v) => setFormData({ ...formData, examType: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-gray-700">
                    <SelectItem value="regular">Regular</SelectItem>
                    <SelectItem value="resit">Resit</SelectItem>
                    <SelectItem value="supplementary">Supplementary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Session</Label>
                <Select value={formData.session} onValueChange={(v) => setFormData({ ...formData, session: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-gray-700">
                    <SelectItem value="2024/2025">2024/2025</SelectItem>
                    <SelectItem value="2023/2024">2023/2024</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Semester</Label>
                <Select value={formData.semester} onValueChange={(v) => setFormData({ ...formData, semester: v })}>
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
                <Label className="dark:text-gray-200">Exam Date *</Label>
                <Input
                  type="date"
                  value={formData.examDate}
                  onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Start Time *</Label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">End Time *</Label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="dark:text-gray-200">Venue</Label>
              <Input
                placeholder="e.g., Main Hall A"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                className="dark:bg-gray-700 dark:border-gray-600"
              />
            </div>

            <div className="space-y-2">
              <Label className="dark:text-gray-200">Instructions</Label>
              <Textarea
                placeholder="Special instructions for students..."
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                className="dark:bg-gray-700 dark:border-gray-600"
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1 dark:border-gray-600">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={processing === 'submit'}>
                {processing === 'submit' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : editMode ? (
                  'Update'
                ) : (
                  'Schedule'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Exam Details</DialogTitle>
          </DialogHeader>
          {selectedExam && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Course</p>
                  <p className="font-medium dark:text-white">{selectedExam.course.code}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{selectedExam.course.title}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Date & Time</p>
                  <p className="font-medium dark:text-white">{new Date(selectedExam.examDate).toLocaleDateString()}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{selectedExam.startTime} - {selectedExam.endTime}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Venue</p>
                  <p className="font-medium dark:text-white">{selectedExam.venue || 'TBA'}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                  {getStatusBadge(selectedExam.status)}
                </div>
              </div>

              {selectedExam.instructions && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">Instructions</p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">{selectedExam.instructions}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-4">
                {selectedExam.status === 'scheduled' && (
                  <>
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handleAction(selectedExam.id, 'start')}
                      disabled={processing === selectedExam.id}
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Start Exam
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleAction(selectedExam.id, 'postpone', { reason: 'Postponed by admin' })}
                      disabled={processing === selectedExam.id}
                      className="dark:border-gray-600"
                    >
                      <Pause className="w-4 h-4 mr-1" />
                      Postpone
                    </Button>
                  </>
                )}
                {selectedExam.status === 'ongoing' && (
                  <Button
                    className="bg-gray-600 hover:bg-gray-700"
                    onClick={() => handleAction(selectedExam.id, 'complete')}
                    disabled={processing === selectedExam.id}
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Mark Complete
                  </Button>
                )}
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(selectedExam.id)}
                  disabled={processing === selectedExam.id}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ExamTimetableManager
