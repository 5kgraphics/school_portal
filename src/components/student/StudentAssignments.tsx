'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Upload,
  Loader2,
  Calendar,
  Award,
  ExternalLink,
  ChevronRight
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
  course: {
    code: string
    title: string
  }
  submissions: Array<{
    id: string
    status: string
    score: number | null
    submittedAt: string
    isLate: boolean
  }>
}

interface Submission {
  id: string
  status: string
  score: number | null
  feedback: string | null
  isLate: boolean
  penaltyApplied: number
  submittedAt: string
  content: string | null
  fileUrl: string | null
  fileName: string | null
  assignment: {
    id: string
    title: string
    maxScore: number
    course: {
      code: string
      title: string
    }
  }
}

interface StudentAssignmentsProps {
  studentId: string
}

export function StudentAssignments({ studentId }: StudentAssignmentsProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [stats, setStats] = useState({ total: 0, upcoming: 0, overdue: 0, submitted: 0, graded: 0 })
  const [sessionFilter, setSessionFilter] = useState('2024/2025')
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false)
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [submitForm, setSubmitForm] = useState({
    content: '',
    fileUrl: '',
    fileName: ''
  })

  useEffect(() => {
    fetchAssignments()
  }, [studentId, sessionFilter])

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/assignments?studentId=${studentId}&session=${sessionFilter}`)
      if (response.ok) {
        const data = await response.json()
        setAssignments(data.assignments || [])
        setSubmissions(data.submissions || [])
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAssignment) return

    if (!submitForm.content && !submitForm.fileUrl) {
      toast({
        title: 'Error',
        description: 'Please provide content or a file URL',
        variant: 'destructive'
      })
      return
    }

    try {
      setSubmitting(true)
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          studentId,
          content: submitForm.content,
          fileUrl: submitForm.fileUrl,
          fileName: submitForm.fileName
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Assignment submitted successfully'
        })
        setSubmitDialogOpen(false)
        setSubmitForm({ content: '', fileUrl: '', fileName: '' })
        fetchAssignments()
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to submit assignment',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit assignment',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const openSubmitDialog = (assignment: Assignment) => {
    setSelectedAssignment(assignment)
    setSubmitForm({ content: '', fileUrl: '', fileName: '' })
    setSubmitDialogOpen(true)
  }

  const getStatusBadge = (status: string, isLate?: boolean) => {
    const styles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      pending: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-300', icon: <Clock className="w-3 h-3" /> },
      submitted: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-300', icon: <CheckCircle className="w-3 h-3" /> },
      late: { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-300', icon: <AlertCircle className="w-3 h-3" /> },
      graded: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300', icon: <Award className="w-3 h-3" /> }
    }
    const style = styles[isLate ? 'late' : status] || styles.pending
    return (
      <Badge className={`${style.bg} ${style.text} flex items-center gap-1`}>
        {style.icon}
        {isLate && status !== 'graded' ? 'Late' : status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate)
    const now = new Date()
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  const getAssignmentStatus = (assignment: Assignment) => {
    const submission = assignment.submissions[0]
    if (submission) {
      return { status: submission.status, isLate: submission.isLate, score: submission.score }
    }
    const daysUntil = getDaysUntilDue(assignment.dueDate)
    if (daysUntil < 0) {
      return { status: 'overdue', isLate: false, score: null }
    }
    return { status: 'pending', isLate: false, score: null }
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
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-700 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-yellow-600 dark:text-yellow-400">Upcoming</p>
                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-300">{stats.upcoming}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-red-600 dark:text-red-400">Overdue</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-300">{stats.overdue}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <Upload className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-purple-600 dark:text-purple-400">Submitted</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-300">{stats.submitted}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <Award className="w-5 h-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-green-600 dark:text-green-400">Graded</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-300">{stats.graded}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex gap-4">
        <Select value={sessionFilter} onValueChange={setSessionFilter}>
          <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
            <SelectValue placeholder="Session" />
          </SelectTrigger>
          <SelectContent className="dark:bg-gray-700">
            <SelectItem value="2024/2025">2024/2025</SelectItem>
            <SelectItem value="2023/2024">2023/2024</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Assignments List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold dark:text-white">Active Assignments</h3>
        {assignments.length === 0 ? (
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="py-8">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>No assignments available</p>
                <p className="text-sm">Your assignments will appear here</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          assignments.map((assignment) => {
            const status = getAssignmentStatus(assignment)
            const daysUntil = getDaysUntilDue(assignment.dueDate)
            const isOverdue = daysUntil < 0
            const isUrgent = daysUntil >= 0 && daysUntil <= 3

            return (
              <Card
                key={assignment.id}
                className={`dark:bg-gray-800 dark:border-gray-700 ${
                  isOverdue && status.status === 'pending' ? 'border-red-300 dark:border-red-700' :
                  isUrgent && status.status === 'pending' ? 'border-yellow-300 dark:border-yellow-700' : ''
                }`}
              >
                <CardContent className="pt-4">
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold dark:text-white">{assignment.title}</h4>
                        <Badge variant="outline" className="dark:border-gray-600">
                          {assignment.assignmentType}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {assignment.course.code}: {assignment.course.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          {status.status === 'pending' && (
                            <span className={isOverdue ? 'text-red-500' : isUrgent ? 'text-yellow-500' : ''}>
                              ({isOverdue ? 'Overdue' : daysUntil === 0 ? 'Today' : `${daysUntil} days`})
                            </span>
                          )}
                        </span>
                        <span className="flex items-center gap-1">
                          <Award className="w-4 h-4" />
                          Max: {assignment.maxScore} pts
                        </span>
                      </div>
                      {assignment.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                          {assignment.description}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {getStatusBadge(status.status, status.isLate)}
                      {status.score !== null && (
                        <p className="text-lg font-bold text-green-600 dark:text-green-400">
                          {status.score}/{assignment.maxScore}
                        </p>
                      )}
                      {status.status === 'pending' && (
                        <Button onClick={() => openSubmitDialog(assignment)} className="bg-blue-600 hover:bg-blue-700">
                          <Upload className="w-4 h-4 mr-2" />
                          Submit
                        </Button>
                      )}
                      {status.status === 'submitted' && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Submitted {new Date(assignment.submissions[0].submittedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Recent Submissions */}
      {submissions.length > 0 && (
        <div className="space-y-4 mt-8">
          <h3 className="text-lg font-semibold dark:text-white">Recent Submissions</h3>
          <div className="space-y-2">
            {submissions.slice(0, 5).map((sub) => (
              <Card key={sub.id} className="dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="py-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium dark:text-white">{sub.assignment.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {sub.assignment.course.code} • {new Date(sub.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(sub.status, sub.isLate)}
                      {sub.score !== null && (
                        <p className="font-bold text-green-600 dark:text-green-400">
                          {sub.score}/{sub.assignment.maxScore}
                        </p>
                      )}
                    </div>
                  </div>
                  {sub.feedback && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <strong>Feedback:</strong> {sub.feedback}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Submit Dialog */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="max-w-lg dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Submit Assignment</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              {selectedAssignment?.title}
            </DialogDescription>
          </DialogHeader>
          {selectedAssignment && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-xs text-gray-500 dark:text-gray-400">Course</p>
                <p className="font-medium dark:text-white">
                  {selectedAssignment.course.code}: {selectedAssignment.course.title}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Due: {new Date(selectedAssignment.dueDate).toLocaleString()}
                </p>
              </div>

              {selectedAssignment.description && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Instructions</p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">{selectedAssignment.description}</p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="dark:text-gray-200">Content</Label>
                <Textarea
                  placeholder="Write your answer or submission content here..."
                  value={submitForm.content}
                  onChange={(e) => setSubmitForm({ ...submitForm, content: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label className="dark:text-gray-200">File URL (optional)</Label>
                <Input
                  placeholder="https://example.com/your-file.pdf"
                  value={submitForm.fileUrl}
                  onChange={(e) => setSubmitForm({ ...submitForm, fileUrl: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Upload your file to Google Drive, Dropbox, etc. and paste the link
                </p>
              </div>

              {submitForm.fileUrl && (
                <div className="space-y-2">
                  <Label className="dark:text-gray-200">File Name</Label>
                  <Input
                    placeholder="my-assignment.pdf"
                    value={submitForm.fileName}
                    onChange={(e) => setSubmitForm({ ...submitForm, fileName: e.target.value })}
                    className="dark:bg-gray-700 dark:border-gray-600"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setSubmitDialogOpen(false)} className="flex-1 dark:border-gray-600">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default StudentAssignments
