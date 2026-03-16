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
import { Checkbox } from '@/components/ui/checkbox'
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Users,
  RefreshCw,
  Loader2,
  Calendar,
  Award
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Assignment {
  id: string
  courseId: string
  title: string
  description: string | null
  assignmentType: string
  maxScore: number
  dueDate: string
  allowLateSubmission: boolean
  latePenalty: number
  status: string
  createdAt: string
  course: {
    id: string
    code: string
    title: string
    level: string
    semester: string
    program: { name: string } | null
  }
  _count?: { submissions: number }
}

interface Submission {
  id: string
  studentId: string
  content: string | null
  fileUrl: string | null
  fileName: string | null
  score: number | null
  feedback: string | null
  status: string
  isLate: boolean
  penaltyApplied: number
  submittedAt: string
  student: {
    id: string
    fullName: string
    matricNumber: string | null
    applicationNumber: string
    email: string
  }
}

interface Course {
  id: string
  code: string
  title: string
  level: string
  semester: string
}

interface AssignmentManagerProps {
  adminEmail: string
  adminName?: string
}

export function AssignmentManager({ adminEmail, adminName = 'Admin' }: AssignmentManagerProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [stats, setStats] = useState({ total: 0, active: 0, closed: 0, totalSubmissions: 0 })
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [gradingOpen, setGradingOpen] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [processing, setProcessing] = useState<string | null>(null)
  const [editMode, setEditMode] = useState(false)

  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    assignmentType: 'homework',
    maxScore: 100,
    dueDate: '',
    allowLateSubmission: false,
    latePenalty: 0
  })

  const [gradeData, setGradeData] = useState({
    score: 0,
    feedback: ''
  })

  useEffect(() => {
    fetchAssignments()
    fetchCourses()
  }, [statusFilter])

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.append('status', statusFilter)

      const response = await fetch(`/api/assignments?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setAssignments(data.assignments || [])
        setStats(data.stats || stats)
      }
    } catch (error) {
      console.error('Failed to fetch assignments:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch assignments',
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

  const fetchSubmissions = async (assignmentId: string) => {
    try {
      setProcessing('submissions')
      const response = await fetch(`/api/assignments?assignmentId=${assignmentId}`)
      if (response.ok) {
        const data = await response.json()
        setSubmissions(data.assignment?.submissions || [])
      }
    } catch (error) {
      console.error('Failed to fetch submissions:', error)
    } finally {
      setProcessing(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.courseId || !formData.title || !formData.dueDate) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      })
      return
    }

    try {
      setProcessing('submit')
      const response = await fetch('/api/assignments', {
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
          description: editMode ? 'Assignment updated' : 'Assignment created successfully'
        })
        setDialogOpen(false)
        resetForm()
        fetchAssignments()
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to save assignment',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save assignment',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleStatusChange = async (assignmentId: string, action: string) => {
    try {
      setProcessing(assignmentId)
      const response = await fetch('/api/assignments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId,
          action
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Assignment ${action === 'close' ? 'closed' : 'reopened'}`
        })
        fetchAssignments()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update assignment',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleDelete = async (assignmentId: string) => {
    if (!confirm('Are you sure you want to delete this assignment? All submissions will also be deleted.')) return

    try {
      setProcessing(assignmentId)
      const response = await fetch(`/api/assignments?id=${assignmentId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Assignment deleted'
        })
        fetchAssignments()
        setDetailsOpen(false)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete assignment',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedSubmission) return

    try {
      setProcessing('grade')
      const response = await fetch('/api/assignments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: selectedSubmission.id,
          data: {
            score: gradeData.score,
            feedback: gradeData.feedback,
            gradedBy: adminEmail,
            graderName: adminName
          }
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Submission graded successfully'
        })
        setGradingOpen(false)
        fetchSubmissions(selectedAssignment?.id || '')
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to grade submission',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const resetForm = () => {
    setFormData({
      courseId: '',
      title: '',
      description: '',
      assignmentType: 'homework',
      maxScore: 100,
      dueDate: '',
      allowLateSubmission: false,
      latePenalty: 0
    })
    setEditMode(false)
  }

  const openEditDialog = (assignment: Assignment) => {
    setFormData({
      courseId: assignment.courseId,
      title: assignment.title,
      description: assignment.description || '',
      assignmentType: assignment.assignmentType,
      maxScore: assignment.maxScore,
      dueDate: new Date(assignment.dueDate).toISOString().slice(0, 16),
      allowLateSubmission: assignment.allowLateSubmission,
      latePenalty: assignment.latePenalty
    })
    setEditMode(true)
    setDialogOpen(true)
  }

  const openDetailsDialog = (assignment: Assignment) => {
    setSelectedAssignment(assignment)
    setDetailsOpen(true)
    fetchSubmissions(assignment.id)
  }

  const openGradingDialog = (submission: Submission) => {
    setSelectedSubmission(submission)
    setGradeData({
      score: submission.score || 0,
      feedback: submission.feedback || ''
    })
    setGradingOpen(true)
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      active: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300' },
      closed: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-300' },
      graded: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-300' }
    }
    const style = styles[status] || styles.active
    return (
      <Badge className={`${style.bg} ${style.text}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const getSubmissionStatusBadge = (status: string, isLate: boolean) => {
    const styles: Record<string, { bg: string; text: string }> = {
      submitted: isLate
        ? { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-300' }
        : { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-300' },
      late: { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-300' },
      graded: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300' },
      returned: { bg: 'bg-purple-100 dark:bg-purple-900', text: 'text-purple-800 dark:text-purple-300' }
    }
    const style = styles[status] || styles.submitted
    return (
      <Badge className={`${style.bg} ${style.text}`}>
        {isLate && status !== 'graded' ? 'Late' : status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const filteredAssignments = assignments.filter(a => {
    const query = searchQuery.toLowerCase()
    return (
      a.title.toLowerCase().includes(query) ||
      a.course.code.toLowerCase().includes(query) ||
      a.course.title.toLowerCase().includes(query)
    )
  })

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate)
    const now = new Date()
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading assignments...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400">Total</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{stats.total}</p>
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
                <p className="text-xs text-green-600 dark:text-green-400">Active</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-300">{stats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-gray-200 dark:border-gray-600">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-gray-700 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Closed</p>
                <p className="text-xl font-bold text-gray-700 dark:text-gray-300">{stats.closed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-purple-600 dark:text-purple-400">Submissions</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-300">{stats.totalSubmissions}</p>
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
            placeholder="Search by title or course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="dark:bg-gray-700">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={() => { resetForm(); setDialogOpen(true) }} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          New Assignment
        </Button>
        <Button variant="outline" onClick={fetchAssignments} className="dark:border-gray-600">
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      {/* Assignments Table */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">Assignments</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Create and manage course assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAssignments.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No assignments found</p>
              <p className="text-sm">Click "New Assignment" to create one</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Title</TableHead>
                    <TableHead className="dark:text-gray-300">Course</TableHead>
                    <TableHead className="dark:text-gray-300">Type</TableHead>
                    <TableHead className="dark:text-gray-300">Due Date</TableHead>
                    <TableHead className="dark:text-gray-300">Submissions</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssignments.map((assignment) => {
                    const daysUntil = getDaysUntilDue(assignment.dueDate)
                    const isOverdue = daysUntil < 0

                    return (
                      <TableRow key={assignment.id} className="dark:border-gray-700">
                        <TableCell>
                          <div>
                            <p className="font-medium dark:text-white">{assignment.title}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Max Score: {assignment.maxScore}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium dark:text-white">{assignment.course.code}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{assignment.course.title}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="dark:border-gray-600">
                            {assignment.assignmentType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="dark:text-gray-200">
                              {new Date(assignment.dueDate).toLocaleDateString()}
                            </p>
                            {assignment.status === 'active' && (
                              <p className={`text-xs ${isOverdue ? 'text-red-500' : daysUntil <= 3 ? 'text-yellow-500' : 'text-gray-500 dark:text-gray-400'}`}>
                                {isOverdue ? 'Overdue' : daysUntil === 0 ? 'Due today' : `${daysUntil} days left`}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="dark:text-gray-200">
                          {assignment._count?.submissions || 0}
                        </TableCell>
                        <TableCell>{getStatusBadge(assignment.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openDetailsDialog(assignment)}
                              className="dark:border-gray-600"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditDialog(assignment)}
                              className="dark:border-gray-600"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Assignment Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              {editMode ? 'Edit Assignment' : 'Create Assignment'}
            </DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              {editMode ? 'Update assignment details' : 'Create a new course assignment'}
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

            <div className="space-y-2">
              <Label className="dark:text-gray-200">Title *</Label>
              <Input
                placeholder="Assignment title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="dark:bg-gray-700 dark:border-gray-600"
                required
              />
            </div>

            <div className="space-y-2">
              <Label className="dark:text-gray-200">Description</Label>
              <Textarea
                placeholder="Assignment instructions..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="dark:bg-gray-700 dark:border-gray-600"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Type</Label>
                <Select value={formData.assignmentType} onValueChange={(v) => setFormData({ ...formData, assignmentType: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-gray-700">
                    <SelectItem value="homework">Homework</SelectItem>
                    <SelectItem value="project">Project</SelectItem>
                    <SelectItem value="quiz">Quiz</SelectItem>
                    <SelectItem value="test">Test</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Max Score</Label>
                <Input
                  type="number"
                  value={formData.maxScore}
                  onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) || 100 })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="dark:text-gray-200">Due Date *</Label>
              <Input
                type="datetime-local"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="dark:bg-gray-700 dark:border-gray-600"
                required
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="lateSubmission"
                  checked={formData.allowLateSubmission}
                  onCheckedChange={(checked) => setFormData({ ...formData, allowLateSubmission: !!checked })}
                />
                <Label htmlFor="lateSubmission" className="dark:text-gray-200">Allow late submission</Label>
              </div>
              {formData.allowLateSubmission && (
                <div className="flex items-center gap-2">
                  <Label className="dark:text-gray-200 text-sm">Penalty (%/day):</Label>
                  <Input
                    type="number"
                    value={formData.latePenalty}
                    onChange={(e) => setFormData({ ...formData, latePenalty: parseFloat(e.target.value) || 0 })}
                    className="w-20 dark:bg-gray-700 dark:border-gray-600"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="flex-1 dark:border-gray-600">
                Cancel
              </Button>
              <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={processing === 'submit'}>
                {processing === 'submit' ? <Loader2 className="w-4 h-4 animate-spin" /> : editMode ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assignment Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Assignment Details</DialogTitle>
          </DialogHeader>
          {selectedAssignment && (
            <div className="space-y-6">
              {/* Assignment Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Title</p>
                  <p className="font-medium dark:text-white">{selectedAssignment.title}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Course</p>
                  <p className="font-medium dark:text-white">{selectedAssignment.course.code}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Due Date</p>
                  <p className="font-medium dark:text-white">
                    {new Date(selectedAssignment.dueDate).toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                  {getStatusBadge(selectedAssignment.status)}
                </div>
              </div>

              {selectedAssignment.description && (
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Description</p>
                  <p className="text-sm dark:text-white">{selectedAssignment.description}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                {selectedAssignment.status === 'active' && (
                  <Button
                    variant="outline"
                    onClick={() => handleStatusChange(selectedAssignment.id, 'close')}
                    disabled={processing === selectedAssignment.id}
                    className="dark:border-gray-600"
                  >
                    Close Assignment
                  </Button>
                )}
                {selectedAssignment.status === 'closed' && (
                  <Button
                    variant="outline"
                    onClick={() => handleStatusChange(selectedAssignment.id, 'reopen')}
                    disabled={processing === selectedAssignment.id}
                    className="dark:border-gray-600"
                  >
                    Reopen
                  </Button>
                )}
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(selectedAssignment.id)}
                  disabled={processing === selectedAssignment.id}
                >
                  Delete
                </Button>
              </div>

              {/* Submissions */}
              <div>
                <h4 className="font-medium dark:text-white mb-3">Submissions ({submissions.length})</h4>
                {processing === 'submissions' ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : submissions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Users className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                    <p>No submissions yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="dark:border-gray-700">
                          <TableHead className="dark:text-gray-300">Student</TableHead>
                          <TableHead className="dark:text-gray-300">Submitted</TableHead>
                          <TableHead className="dark:text-gray-300">Status</TableHead>
                          <TableHead className="dark:text-gray-300">Score</TableHead>
                          <TableHead className="dark:text-gray-300">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {submissions.map((sub) => (
                          <TableRow key={sub.id} className="dark:border-gray-700">
                            <TableCell>
                              <div>
                                <p className="font-medium dark:text-white">{sub.student.fullName}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {sub.student.matricNumber || sub.student.applicationNumber}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="dark:text-gray-200">
                              {new Date(sub.submittedAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>{getSubmissionStatusBadge(sub.status, sub.isLate)}</TableCell>
                            <TableCell className="dark:text-gray-200">
                              {sub.score !== null ? `${sub.score}/${selectedAssignment.maxScore}` : '-'}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openGradingDialog(sub)}
                                className="dark:border-gray-600"
                              >
                                {sub.status === 'graded' ? <Eye className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Grading Dialog */}
      <Dialog open={gradingOpen} onOpenChange={setGradingOpen}>
        <DialogContent className="dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Grade Submission</DialogTitle>
          </DialogHeader>
          {selectedSubmission && selectedAssignment && (
            <form onSubmit={handleGrade} className="space-y-4">
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Student</p>
                <p className="font-medium dark:text-white">{selectedSubmission.student.fullName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedSubmission.student.matricNumber || selectedSubmission.student.applicationNumber}
                </p>
              </div>

              {selectedSubmission.isLate && (
                <div className="p-2 bg-orange-50 dark:bg-orange-900/30 rounded border border-orange-200 dark:border-orange-800">
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    <AlertCircle className="w-4 h-4 inline mr-1" />
                    Late submission - Penalty: {selectedSubmission.penaltyApplied}%
                  </p>
                </div>
              )}

              {selectedSubmission.content && (
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Content</p>
                  <p className="text-sm dark:text-white">{selectedSubmission.content}</p>
                </div>
              )}

              {selectedSubmission.fileUrl && (
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">File</p>
                  <a
                    href={selectedSubmission.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 text-sm hover:underline"
                  >
                    {selectedSubmission.fileName || 'View file'}
                  </a>
                </div>
              )}

              <div className="space-y-2">
                <Label className="dark:text-gray-200">Score (out of {selectedAssignment.maxScore})</Label>
                <Input
                  type="number"
                  min={0}
                  max={selectedAssignment.maxScore}
                  value={gradeData.score}
                  onChange={(e) => setGradeData({ ...gradeData, score: parseFloat(e.target.value) || 0 })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>

              <div className="space-y-2">
                <Label className="dark:text-gray-200">Feedback</Label>
                <Textarea
                  placeholder="Optional feedback for student..."
                  value={gradeData.feedback}
                  onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setGradingOpen(false)} className="flex-1 dark:border-gray-600">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={processing === 'grade'}>
                  {processing === 'grade' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Grade'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AssignmentManager
