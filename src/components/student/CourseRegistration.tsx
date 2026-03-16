'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  BookOpen,
  AlertCircle,
  Loader2,
  CheckCircle,
  Clock,
  FileText,
  RefreshCw,
  Info,
  AlertTriangle,
  XCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Course {
  id: string
  code: string
  title: string
  creditUnit: number
  category: string
  level: string
  semester: string
  description?: string
}

interface CourseRegistration {
  id: string
  courseId: string
  courseCode: string
  courseTitle: string
  creditUnit: number
  status: string
  isCarryover: boolean
}

interface SemesterRegistration {
  id: string
  session: string
  semester: string
  level: string
  status: string
  totalCreditUnits: number
  courseRegistrations: CourseRegistration[]
  registeredAt: string
}

interface PreviousResult {
  courseCode: string
  score: number
  grade: string
  session: string
  semester: string
}

interface StudentInfo {
  level: string
  semester: string
  session: string
  programType: string
}

interface CourseRegistrationProps {
  studentId: string
  studentStatus: string
}

export default function CourseRegistration({ studentId, studentStatus }: CourseRegistrationProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [courses, setCourses] = useState<Course[]>([])
  const [coursesByCategory, setCoursesByCategory] = useState<Record<string, Course[]>>({})
  const [selectedCourses, setSelectedCourses] = useState<string[]>([])
  const [semesterRegistration, setSemesterRegistration] = useState<SemesterRegistration | null>(null)
  const [registeredCourseIds, setRegisteredCourseIds] = useState<string[]>([])
  const [previousResults, setPreviousResults] = useState<PreviousResult[]>([])
  const [failedCourses, setFailedCourses] = useState<string[]>([])
  const [registrationStatus, setRegistrationStatus] = useState<string>('not_registered')
  const [studentInfo, setStudentInfo] = useState<StudentInfo | null>(null)
  const [totalCreditUnits, setTotalCreditUnits] = useState(0)
  const [minCreditUnits, setMinCreditUnits] = useState(12)
  const [maxCreditUnits, setMaxCreditUnits] = useState(24)

  // Filter state
  const [filterLevel, setFilterLevel] = useState<string>('')
  const [filterSemester, setFilterSemester] = useState<string>('')

  useEffect(() => {
    if (studentStatus === 'approved') {
      fetchCourses()
    }
  }, [studentId, studentStatus, filterLevel, filterSemester])

  const fetchCourses = async () => {
    setLoading(true)
    try {
      let url = `/api/course-registration?studentId=${studentId}`
      if (filterLevel) url += `&level=${filterLevel}`
      if (filterSemester) url += `&semester=${filterSemester}`

      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setCourses(data.courses || [])
        setCoursesByCategory(data.coursesByCategory || {})
        setSemesterRegistration(data.semesterRegistration || null)
        setRegisteredCourseIds(data.registeredCourseIds || [])
        setPreviousResults(data.previousResults || [])
        setFailedCourses(data.failedCourses || [])
        setRegistrationStatus(data.registrationStatus || 'not_registered')
        setStudentInfo(data.studentInfo || null)
        setTotalCreditUnits(data.totalCreditUnits || 0)
        
        // Pre-select already registered courses
        if (data.registeredCourseIds && data.registeredCourseIds.length > 0) {
          setSelectedCourses(data.registeredCourseIds)
        }
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch courses',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCourseToggle = (courseId: string) => {
    setSelectedCourses(prev => {
      if (prev.includes(courseId)) {
        return prev.filter(id => id !== courseId)
      } else {
        return [...prev, courseId]
      }
    })
  }

  const handleSelectAll = () => {
    // Only select courses that haven't been passed
    const selectableCourses = courses.filter(c => !isCoursePassed(c.code))
    
    if (selectedCourses.length === selectableCourses.length) {
      setSelectedCourses([])
    } else {
      setSelectedCourses(selectableCourses.map(c => c.id))
    }
  }

  const handleSubmit = async () => {
    if (selectedCourses.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one course',
        variant: 'destructive'
      })
      return
    }

    // Validate credit units
    const selectedUnits = courses
      .filter(c => selectedCourses.includes(c.id))
      .reduce((sum, c) => sum + c.creditUnit, 0)

    if (selectedUnits < minCreditUnits) {
      toast({
        title: 'Warning',
        description: `Minimum credit units is ${minCreditUnits}. You have selected ${selectedUnits}.`,
        variant: 'destructive'
      })
      return
    }

    if (selectedUnits > maxCreditUnits) {
      toast({
        title: 'Warning',
        description: `Maximum credit units is ${maxCreditUnits}. You have selected ${selectedUnits}.`,
        variant: 'destructive'
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/course-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          session: studentInfo?.session || '2024/2025',
          semester: studentInfo?.semester || '1st Semester',
          level: studentInfo?.level || 'NCE I',
          courseIds: selectedCourses
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Success!',
          description: data.message || 'Course registration successful'
        })
        setRegistrationStatus('submitted')
        fetchCourses()
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Registration failed',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Failed to submit registration:', error)
      toast({
        title: 'Error',
        description: 'Failed to submit registration',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancelRegistration = async () => {
    if (!semesterRegistration) return

    setSubmitting(true)
    try {
      const response = await fetch(`/api/course-registration?registrationId=${semesterRegistration.id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Registration cancelled successfully'
        })
        setRegistrationStatus('not_registered')
        setSelectedCourses([])
        fetchCourses()
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to cancel registration',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Failed to cancel registration:', error)
      toast({
        title: 'Error',
        description: 'Failed to cancel registration',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      'CORE': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      'GSE': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'GST': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'COMMON': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'ELECTIVE': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
    }
    return (
      <Badge className={colors[category] || 'bg-gray-100 text-gray-800'}>
        {category}
      </Badge>
    )
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: React.ReactNode; text: string }> = {
      'not_registered': { color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300', icon: <AlertCircle className="w-3 h-3 mr-1" />, text: 'Not Registered' },
      'pending': { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', icon: <Clock className="w-3 h-3 mr-1" />, text: 'Pending' },
      'submitted': { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300', icon: <Clock className="w-3 h-3 mr-1" />, text: 'Submitted' },
      'approved': { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', icon: <CheckCircle className="w-3 h-3 mr-1" />, text: 'Approved' },
      'rejected': { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300', icon: <XCircle className="w-3 h-3 mr-1" />, text: 'Rejected' }
    }
    
    const config = statusConfig[status] || statusConfig['not_registered']
    return (
      <Badge className={config.color}>
        {config.icon}
        {config.text}
      </Badge>
    )
  }

  const selectedCreditUnits = courses
    .filter(c => selectedCourses.includes(c.id))
    .reduce((sum, c) => sum + c.creditUnit, 0)

  // Check if course was previously passed
  const isCoursePassed = (code: string) => {
    const result = previousResults.find(r => r.courseCode === code)
    return result && result.grade !== 'F'
  }

  // Check if course was previously failed (carryover)
  const isCourseFailed = (code: string) => {
    return failedCourses.includes(code)
  }

  if (studentStatus !== 'approved') {
    return (
      <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
        <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
          Course registration is only available after your application is approved.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading courses...</span>
      </div>
    )
  }

  // Show registration summary if already submitted or approved
  if (registrationStatus === 'submitted' || registrationStatus === 'approved') {
    return (
      <div className="space-y-6">
        {/* Status Alert */}
        <Alert className={registrationStatus === 'approved' 
          ? "bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800"
          : "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800"
        }>
          {registrationStatus === 'approved' 
            ? <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
            : <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          }
          <AlertDescription className={registrationStatus === 'approved'
            ? "text-green-700 dark:text-green-300"
            : "text-blue-700 dark:text-blue-300"
          }>
            {registrationStatus === 'approved' 
              ? 'Your course registration has been approved. You are now officially registered for this semester.'
              : 'Your course registration has been submitted and is pending approval from your department.'
            }
          </AlertDescription>
        </Alert>

        {/* Registration Summary */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <FileText className="w-5 h-5" />
                  Registration Summary
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  {studentInfo?.session} - {studentInfo?.semester}
                </CardDescription>
              </div>
              {getStatusBadge(registrationStatus)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-gray-500 dark:text-gray-400">Level</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{studentInfo?.level}</p>
              </div>
              <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Courses</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{semesterRegistration?.courseRegistrations?.length || courses.length}</p>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-lg border border-purple-200 dark:border-purple-800">
                <p className="text-sm text-gray-500 dark:text-gray-400">Credit Units</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-400">{semesterRegistration?.totalCreditUnits || totalCreditUnits}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <p className="text-sm text-gray-500 dark:text-gray-400">Registered On</p>
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                  {semesterRegistration?.registeredAt 
                    ? new Date(semesterRegistration.registeredAt).toLocaleDateString()
                    : 'N/A'
                  }
                </p>
              </div>
            </div>

            {/* Registered Courses Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Code</TableHead>
                    <TableHead className="dark:text-gray-300">Title</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Units</TableHead>
                    <TableHead className="dark:text-gray-300">Category</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(semesterRegistration?.courseRegistrations || courses.map(c => ({ ...c, courseId: c.id, courseCode: c.code, courseTitle: c.title, status: 'registered', isCarryover: false }))).map((course: any) => (
                    <TableRow key={course.id || course.courseId} className="border-gray-200 dark:border-gray-700">
                      <TableCell className="font-mono dark:text-gray-300">{course.courseCode || course.code}</TableCell>
                      <TableCell className="dark:text-gray-300">{course.courseTitle || course.title}</TableCell>
                      <TableCell className="text-center dark:text-gray-300">{course.creditUnit}</TableCell>
                      <TableCell>{getCategoryBadge(course.category || 'CORE')}</TableCell>
                      <TableCell>
                        {course.isCarryover ? (
                          <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                            Carryover
                          </Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            Registered
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Action Buttons */}
            {registrationStatus === 'submitted' && (
              <div className="mt-6 flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={fetchCourses}
                  className="dark:border-gray-600 dark:text-gray-300"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh Status
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleCancelRegistration}
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4 mr-2" />
                  )}
                  Cancel Registration
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Registration Info */}
      <Alert className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
        <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        <AlertDescription className="text-blue-700 dark:text-blue-300">
          <strong>Course Registration</strong><br />
          Level: {studentInfo?.level} | Semester: {studentInfo?.semester} | Session: {studentInfo?.session}
        </AlertDescription>
      </Alert>

      {/* Credit Unit Info */}
      <Alert className="bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        <AlertDescription className="text-amber-700 dark:text-amber-300">
          <strong>Credit Unit Requirements:</strong> Minimum {minCreditUnits} units, Maximum {maxCreditUnits} units per semester.
        </AlertDescription>
      </Alert>

      {/* Course Selection Summary */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 gap-4">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Selected Courses</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{selectedCourses.length} / {courses.filter(c => !isCoursePassed(c.code)).length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Credit Units</p>
            <p className={`text-xl font-bold ${
              selectedCreditUnits < minCreditUnits ? 'text-red-600 dark:text-red-400' :
              selectedCreditUnits > maxCreditUnits ? 'text-red-600 dark:text-red-400' :
              'text-green-600 dark:text-green-400'
            }`}>
              {selectedCreditUnits} / {maxCreditUnits}
            </p>
          </div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button variant="outline" onClick={handleSelectAll} className="dark:border-gray-600 dark:text-gray-300">
            {selectedCourses.length === courses.filter(c => !isCoursePassed(c.code)).length ? 'Deselect All' : 'Select All'}
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={selectedCourses.length === 0 || submitting}
            className="bg-green-700 hover:bg-green-800"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Registering...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Submit Registration
              </>
            )}
          </Button>
        </div>
      </div>

      {/* No Courses */}
      {courses.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <h3 className="text-lg font-medium dark:text-white mb-2">No Courses Available</h3>
          <p className="text-sm">No courses are available for registration at this time.</p>
          <p className="text-sm mt-2">Please contact your department for more information.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Carryover Courses Warning */}
          {failedCourses.length > 0 && (
            <Alert className="bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800">
              <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <AlertDescription className="text-orange-700 dark:text-orange-300">
                <strong>Carryover Courses Detected!</strong><br />
                You have {failedCourses.length} failed course(s) that need to be re-registered: {failedCourses.join(', ')}
              </AlertDescription>
            </Alert>
          )}

          {/* Courses by Category */}
          {Object.entries(coursesByCategory).map(([category, categoryCourses]) => (
            <Card key={category} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader className="bg-gray-50 dark:bg-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getCategoryBadge(category)}
                    <CardTitle className="text-lg dark:text-white">
                      {category === 'CORE' ? 'Core Courses' : 
                       category === 'GSE' ? 'General Studies in Education' :
                       category === 'GST' ? 'General Studies' :
                       category === 'COMMON' ? 'Common Courses' :
                       'Elective Courses'}
                    </CardTitle>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {categoryCourses.reduce((sum, c) => sum + c.creditUnit, 0)} Credit Units
                  </p>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-200 dark:border-gray-700">
                        <TableHead className="w-12 dark:text-gray-300">Select</TableHead>
                        <TableHead className="dark:text-gray-300">Code</TableHead>
                        <TableHead className="dark:text-gray-300">Title</TableHead>
                        <TableHead className="dark:text-gray-300 text-center">Units</TableHead>
                        <TableHead className="dark:text-gray-300">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categoryCourses.map((course) => {
                        const passed = isCoursePassed(course.code)
                        const failed = isCourseFailed(course.code)
                        const isSelected = selectedCourses.includes(course.id)
                        
                        return (
                          <TableRow 
                            key={course.id} 
                            className={`border-gray-200 dark:border-gray-700 ${
                              passed ? 'bg-green-50 dark:bg-green-900/20' : 
                              failed ? 'bg-orange-50 dark:bg-orange-900/20' : 
                              isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                            }`}
                          >
                            <TableCell>
                              <Checkbox
                                checked={isSelected || passed}
                                onCheckedChange={() => handleCourseToggle(course.id)}
                                disabled={passed}
                              />
                            </TableCell>
                            <TableCell className="font-mono dark:text-gray-300">{course.code}</TableCell>
                            <TableCell className="dark:text-gray-300">{course.title}</TableCell>
                            <TableCell className="text-center dark:text-gray-300">{course.creditUnit}</TableCell>
                            <TableCell>
                              {passed ? (
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Passed
                                </Badge>
                              ) : failed ? (
                                <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  Carryover
                                </Badge>
                              ) : isSelected ? (
                                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Selected
                                </Badge>
                              ) : (
                                <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
                                  <Clock className="w-3 h-3 mr-1" />
                                  Pending
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Category Legend */}
      <Card className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-sm dark:text-white">Course Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              {getCategoryBadge('CORE')}
              <span className="text-xs text-gray-600 dark:text-gray-400">Compulsory courses</span>
            </div>
            <div className="flex items-center gap-2">
              {getCategoryBadge('GSE')}
              <span className="text-xs text-gray-600 dark:text-gray-400">General Studies (NCE)</span>
            </div>
            <div className="flex items-center gap-2">
              {getCategoryBadge('GST')}
              <span className="text-xs text-gray-600 dark:text-gray-400">General Studies (Degree)</span>
            </div>
            <div className="flex items-center gap-2">
              {getCategoryBadge('ELECTIVE')}
              <span className="text-xs text-gray-600 dark:text-gray-400">Optional courses</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
