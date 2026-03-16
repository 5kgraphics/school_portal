'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  FileText,
  Download,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Send,
  Eye,
  AlertCircle,
  Building,
  Mail,
  Phone,
  MapPin,
  Award,
  BookOpen,
  TrendingUp
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface TranscriptRequest {
  id: string
  requestType: string
  purpose: string | null
  recipientName: string | null
  recipientEmail: string | null
  institutionName: string | null
  status: string
  paymentStatus: string
  processingFee: number
  requestedAt: string
  processedAt: string | null
  dispatchedAt: string | null
  trackingNumber: string | null
  remarks: string | null
}

interface TranscriptData {
  student: {
    name: string
    matricNumber: string | null
    applicationNumber: string
    program: string
    programType: string
    course: string
    currentLevel: string | null
  }
  academicRecord: {
    semesters: Array<{
      session: string
      semester: string
      level: string
      courses: Array<{
        code: string
        title: string
        creditUnit: number
        score: number
        grade: string
        gradePoint: number
        remarks: string
      }>
      totalCredits: number
      totalPoints: number
      gpa: number
      coursesPassed: number
      coursesFailed: number
    }>
    summary: {
      totalCredits: number
      totalPoints: number
      cgpa: string
      classification: string
      totalCoursesPassed: number
      totalCoursesFailed: number
      gradingScale: Array<{ grade: string; minScore: number; maxScore: number; points: number }>
      minPassMark: number
    }
  }
  generatedAt: string
}

interface TranscriptGenerationProps {
  studentId: string
  studentStatus: string
}

export default function TranscriptGeneration({ studentId, studentStatus }: TranscriptGenerationProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [requests, setRequests] = useState<TranscriptRequest[]>([])
  const [transcriptData, setTranscriptData] = useState<TranscriptData | null>(null)
  const [showRequestDialog, setShowRequestDialog] = useState(false)
  const [showPreviewDialog, setShowPreviewDialog] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Form state
  const [requestType, setRequestType] = useState('official')
  const [purpose, setPurpose] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [recipientPhone, setRecipientPhone] = useState('')
  const [recipientAddress, setRecipientAddress] = useState('')
  const [institutionName, setInstitutionName] = useState('')

  useEffect(() => {
    fetchRequests()
  }, [studentId])

  const fetchRequests = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/transcript?studentId=${studentId}`)
      const data = await response.json()
      if (response.ok) {
        setRequests(data.requests || [])
      }
    } catch (error) {
      console.error('Failed to fetch transcript requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTranscriptData = async () => {
    try {
      const response = await fetch(`/api/transcript?studentId=${studentId}&action=generate`)
      const data = await response.json()
      if (response.ok) {
        setTranscriptData(data.transcript)
        setShowPreviewDialog(true)
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to generate transcript',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate transcript preview',
        variant: 'destructive'
      })
    }
  }

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (requestType === 'official' && !institutionName) {
      toast({
        title: 'Error',
        description: 'Please provide the institution name for official transcripts',
        variant: 'destructive'
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          requestType,
          purpose,
          recipientName,
          recipientEmail,
          recipientPhone,
          recipientAddress,
          institutionName
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit request')
      }

      toast({
        title: 'Success',
        description: 'Transcript request submitted successfully'
      })
      setShowRequestDialog(false)
      resetForm()
      fetchRequests()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit request',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setRequestType('official')
    setPurpose('')
    setRecipientName('')
    setRecipientEmail('')
    setRecipientPhone('')
    setRecipientAddress('')
    setInstitutionName('')
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
      case 'processing':
        return <Badge className="bg-blue-100 text-blue-800"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Processing</Badge>
      case 'ready':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Ready</Badge>
      case 'dispatched':
        return <Badge className="bg-emerald-100 text-emerald-800"><Send className="w-3 h-3 mr-1" />Dispatched</Badge>
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPaymentBadge = (status: string) => {
    return status === 'paid' 
      ? <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Paid</Badge>
      : <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
  }

  if (studentStatus !== 'approved') {
    return (
      <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
        <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
          Transcript services are only available to approved students. Please complete your registration and wait for approval.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h3 className="text-lg font-semibold dark:text-white">Transcript Services</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Request and manage your academic transcripts</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchTranscriptData}
            className="dark:border-gray-600"
          >
            <Eye className="w-4 h-4 mr-2" />
            Preview Transcript
          </Button>
          <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
            <DialogTrigger asChild>
              <Button className="bg-green-700 hover:bg-green-800">
                <FileText className="w-4 h-4 mr-2" />
                Request Transcript
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Request Transcript</DialogTitle>
                <DialogDescription>
                  Fill in the details for your transcript request
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitRequest} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Request Type</Label>
                    <Select value={requestType} onValueChange={setRequestType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="official">Official Transcript</SelectItem>
                        <SelectItem value="student_copy">Student Copy</SelectItem>
                        <SelectItem value="verification">Verification Letter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Purpose</Label>
                    <Select value={purpose} onValueChange={setPurpose}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select purpose" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employment">Employment</SelectItem>
                        <SelectItem value="further_studies">Further Studies</SelectItem>
                        <SelectItem value="professional">Professional Registration</SelectItem>
                        <SelectItem value="scholarship">Scholarship Application</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {requestType === 'official' && (
                  <>
                    <div className="space-y-2">
                      <Label>Institution Name *</Label>
                      <Input
                        value={institutionName}
                        onChange={(e) => setInstitutionName(e.target.value)}
                        placeholder="Name of receiving institution"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Recipient Name</Label>
                        <Input
                          value={recipientName}
                          onChange={(e) => setRecipientName(e.target.value)}
                          placeholder="Contact person"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Recipient Email</Label>
                        <Input
                          type="email"
                          value={recipientEmail}
                          onChange={(e) => setRecipientEmail(e.target.value)}
                          placeholder="Email address"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Recipient Phone</Label>
                        <Input
                          value={recipientPhone}
                          onChange={(e) => setRecipientPhone(e.target.value)}
                          placeholder="Phone number"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Institution Address</Label>
                      <Textarea
                        value={recipientAddress}
                        onChange={(e) => setRecipientAddress(e.target.value)}
                        placeholder="Full address of the institution"
                        rows={2}
                      />
                    </div>
                  </>
                )}

                <div className="bg-yellow-50 dark:bg-yellow-900/30 p-3 rounded-lg">
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    <strong>Processing Fee:</strong> ₦5,000
                  </p>
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                    Processing typically takes 3-5 working days after payment confirmation.
                  </p>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowRequestDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="bg-green-700 hover:bg-green-800">
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Submit Request
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Previous Requests */}
      {requests.length > 0 ? (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white">Your Requests</CardTitle>
            <CardDescription className="dark:text-gray-400">Track your transcript requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Request ID</TableHead>
                    <TableHead className="dark:text-gray-300">Type</TableHead>
                    <TableHead className="dark:text-gray-300">Institution</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Payment</TableHead>
                    <TableHead className="dark:text-gray-300">Date</TableHead>
                    <TableHead className="dark:text-gray-300">Tracking</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request) => (
                    <TableRow key={request.id} className="dark:border-gray-700">
                      <TableCell className="font-mono text-sm dark:text-gray-300">
                        {request.id.slice(0, 8)}...
                      </TableCell>
                      <TableCell className="capitalize dark:text-gray-300">
                        {request.requestType.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="dark:text-gray-300">
                        {request.institutionName || 'Self'}
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>{getPaymentBadge(request.paymentStatus)}</TableCell>
                      <TableCell className="text-sm dark:text-gray-300">
                        {new Date(request.requestedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="dark:text-gray-300">
                        {request.trackingNumber || '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No transcript requests yet</p>
            <Button onClick={() => setShowRequestDialog(true)} className="bg-green-700 hover:bg-green-800">
              Request Your First Transcript
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Transcript Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Academic Transcript Preview</DialogTitle>
            <DialogDescription>
              Your complete academic record
            </DialogDescription>
          </DialogHeader>
          
          {transcriptData && (
            <div className="space-y-6">
              {/* Student Info */}
              <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Student Name</p>
                    <p className="font-semibold dark:text-white">{transcriptData.student.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Matric Number</p>
                    <p className="font-semibold dark:text-white">{transcriptData.student.matricNumber || 'Not Assigned'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Program</p>
                    <p className="font-semibold dark:text-white">{transcriptData.student.program}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Course</p>
                    <p className="font-semibold dark:text-white">{transcriptData.student.course}</p>
                  </div>
                </div>
              </div>

              {/* CGPA Summary */}
              <div className="grid grid-cols-4 gap-4">
                <Card className="dark:bg-gray-800">
                  <CardContent className="pt-4 text-center">
                    <TrendingUp className="w-8 h-8 mx-auto text-green-600 dark:text-green-400 mb-2" />
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">{transcriptData.academicRecord.summary.cgpa}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">CGPA</p>
                  </CardContent>
                </Card>
                <Card className="dark:bg-gray-800">
                  <CardContent className="pt-4 text-center">
                    <Award className="w-8 h-8 mx-auto text-blue-600 dark:text-blue-400 mb-2" />
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{transcriptData.academicRecord.summary.classification}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Class</p>
                  </CardContent>
                </Card>
                <Card className="dark:bg-gray-800">
                  <CardContent className="pt-4 text-center">
                    <CheckCircle className="w-8 h-8 mx-auto text-emerald-600 dark:text-emerald-400 mb-2" />
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{transcriptData.academicRecord.summary.totalCoursesPassed}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Passed</p>
                  </CardContent>
                </Card>
                <Card className="dark:bg-gray-800">
                  <CardContent className="pt-4 text-center">
                    <BookOpen className="w-8 h-8 mx-auto text-purple-600 dark:text-purple-400 mb-2" />
                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{transcriptData.academicRecord.summary.totalCredits}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Credits</p>
                  </CardContent>
                </Card>
              </div>

              {/* Semester Records */}
              {transcriptData.academicRecord.semesters.map((semester, index) => (
                <Card key={index} className="dark:bg-gray-800 dark:border-gray-700">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg dark:text-white">
                        {semester.session} - {semester.semester}
                      </CardTitle>
                      <div className="flex gap-4 text-sm">
                        <span className="dark:text-gray-300">Level: {semester.level}</span>
                        <span className="font-semibold text-green-600 dark:text-green-400">GPA: {semester.gpa.toFixed(2)}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow className="dark:border-gray-700">
                          <TableHead className="dark:text-gray-300">Code</TableHead>
                          <TableHead className="dark:text-gray-300">Title</TableHead>
                          <TableHead className="dark:text-gray-300 text-center">Units</TableHead>
                          <TableHead className="dark:text-gray-300 text-center">Score</TableHead>
                          <TableHead className="dark:text-gray-300 text-center">Grade</TableHead>
                          <TableHead className="dark:text-gray-300 text-center">Points</TableHead>
                          <TableHead className="dark:text-gray-300">Remarks</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {semester.courses.map((course, cIndex) => (
                          <TableRow key={cIndex} className="dark:border-gray-700">
                            <TableCell className="font-mono dark:text-gray-300">{course.code}</TableCell>
                            <TableCell className="dark:text-gray-300">{course.title}</TableCell>
                            <TableCell className="text-center dark:text-gray-300">{course.creditUnit}</TableCell>
                            <TableCell className="text-center dark:text-gray-300">{course.score}</TableCell>
                            <TableCell className="text-center">
                              <Badge className={
                                course.score >= transcriptData.academicRecord.summary.minPassMark
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                              }>
                                {course.grade}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center dark:text-gray-300">{course.gradePoint.toFixed(1)}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={
                                course.remarks === 'Passed'
                                  ? 'border-green-500 text-green-600 dark:border-green-400 dark:text-green-400'
                                  : 'border-red-500 text-red-600 dark:border-red-400 dark:text-red-400'
                              }>
                                {course.remarks}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <div className="mt-4 flex justify-end gap-6 text-sm">
                      <span className="dark:text-gray-300">Total Credits: <strong>{semester.totalCredits}</strong></span>
                      <span className="dark:text-gray-300">Total Points: <strong>{semester.totalPoints.toFixed(1)}</strong></span>
                      <span className="dark:text-gray-300">Passed: <strong className="text-green-600">{semester.coursesPassed}</strong></span>
                      <span className="dark:text-gray-300">Failed: <strong className="text-red-600">{semester.coursesFailed}</strong></span>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Grading Scale */}
              <Card className="dark:bg-gray-800 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="text-sm dark:text-white">Grading Scale</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {transcriptData.academicRecord.summary.gradingScale.map((scale, index) => (
                      <Badge key={index} variant="outline" className="dark:border-gray-600 dark:text-gray-300">
                        {scale.grade}: {scale.minScore}-{scale.maxScore}% ({scale.points} pts)
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowPreviewDialog(false)}>
                  Close
                </Button>
                <Button className="bg-green-700 hover:bg-green-800">
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
