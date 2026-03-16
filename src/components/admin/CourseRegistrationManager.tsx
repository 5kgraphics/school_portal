'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Users,
  BookOpen,
  Clock,
  CheckCircle,
  XCircle,
  MoreVertical,
  Eye,
  CheckSquare,
  XSquare,
  Search,
  Filter,
  RefreshCw,
  Loader2
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface CourseReg {
  id: string
  courseCode: string
  courseTitle: string
  creditUnit: number
  status: string
  isCarryover: boolean
}

interface Registration {
  id: string
  studentId: string
  session: string
  semester: string
  level: string
  status: string
  totalCreditUnits: number
  registeredAt: string
  approvedAt: string | null
  approvedBy: string | null
  student: {
    id: string
    fullName: string
    applicationNumber: string
    matricNumber: string | null
    programType: string
    course: string
  }
  courseRegistrations: CourseReg[]
}

interface CourseRegistrationManagerProps {
  adminEmail: string
}

export default function CourseRegistrationManager({ adminEmail }: CourseRegistrationManagerProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [registrations, setRegistrations] = useState<Registration[]>([])
  const [filteredRegistrations, setFilteredRegistrations] = useState<Registration[]>([])
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [processing, setProcessing] = useState<string | null>(null)
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterSession, setFilterSession] = useState('all')
  const [filterSemester, setFilterSemester] = useState('all')

  useEffect(() => {
    fetchRegistrations()
  }, [])

  useEffect(() => {
    filterRegistrations()
  }, [registrations, searchTerm, filterStatus, filterSession, filterSemester])

  const fetchRegistrations = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/course-registrations')
      const data = await response.json()

      if (response.ok) {
        setRegistrations(data.registrations || [])
      } else {
        throw new Error(data.error || 'Failed to fetch registrations')
      }
    } catch (error) {
      console.error('Failed to fetch registrations:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch course registrations',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const filterRegistrations = () => {
    let filtered = [...registrations]

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(reg =>
        reg.student.fullName.toLowerCase().includes(term) ||
        reg.student.applicationNumber.toLowerCase().includes(term) ||
        (reg.student.matricNumber && reg.student.matricNumber.toLowerCase().includes(term))
      )
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(reg => reg.status === filterStatus)
    }

    // Session filter
    if (filterSession !== 'all') {
      filtered = filtered.filter(reg => reg.session === filterSession)
    }

    // Semester filter
    if (filterSemester !== 'all') {
      filtered = filtered.filter(reg => reg.semester === filterSemester)
    }

    setFilteredRegistrations(filtered)
  }

  const handleApprove = async (registrationId: string) => {
    setProcessing(registrationId)
    try {
      const response = await fetch('/api/course-registration', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId,
          status: 'approved',
          approvedBy: adminEmail
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Registration approved successfully'
        })
        fetchRegistrations()
      } else {
        throw new Error(data.error || 'Failed to approve registration')
      }
    } catch (error) {
      console.error('Failed to approve:', error)
      toast({
        title: 'Error',
        description: 'Failed to approve registration',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async (registrationId: string) => {
    setProcessing(registrationId)
    try {
      const response = await fetch('/api/course-registration', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId,
          status: 'rejected',
          approvedBy: adminEmail
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Registration rejected'
        })
        fetchRegistrations()
      } else {
        throw new Error(data.error || 'Failed to reject registration')
      }
    } catch (error) {
      console.error('Failed to reject:', error)
      toast({
        title: 'Error',
        description: 'Failed to reject registration',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
      'pending': { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', icon: <Clock className="w-3 h-3 mr-1" /> },
      'submitted': { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300', icon: <Clock className="w-3 h-3 mr-1" /> },
      'approved': { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
      'rejected': { color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300', icon: <XCircle className="w-3 h-3 mr-1" /> }
    }
    
    const config = statusConfig[status] || statusConfig['pending']
    return (
      <Badge className={config.color}>
        {config.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const getProgramTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      'NCE': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'DIPLOMA': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'B_ED': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'B_SC': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
    }
    return (
      <Badge className={colors[type] || 'bg-gray-100 text-gray-800'}>
        {type}
      </Badge>
    )
  }

  // Get unique sessions and semesters for filters
  const uniqueSessions = [...new Set(registrations.map(r => r.session))]
  const uniqueSemesters = [...new Set(registrations.map(r => r.semester))]

  // Statistics
  const stats = {
    total: registrations.length,
    pending: registrations.filter(r => r.status === 'submitted' || r.status === 'pending').length,
    approved: registrations.filter(r => r.status === 'approved').length,
    rejected: registrations.filter(r => r.status === 'rejected').length
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading registrations...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-400">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Approved</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{stats.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Rejected</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-400">{stats.rejected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg dark:text-white flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter Registrations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterSession} onValueChange={setFilterSession}>
              <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                <SelectValue placeholder="Session" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sessions</SelectItem>
                {uniqueSessions.map(session => (
                  <SelectItem key={session} value={session}>{session}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Select value={filterSemester} onValueChange={setFilterSemester}>
                <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {uniqueSemesters.map(semester => (
                    <SelectItem key={semester} value={semester}>{semester}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" onClick={fetchRegistrations} className="dark:border-gray-600">
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registrations Table */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Course Registrations
          </CardTitle>
          <CardDescription className="dark:text-gray-400">
            Showing {filteredRegistrations.length} of {registrations.length} registrations
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRegistrations.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No registrations found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Student</TableHead>
                    <TableHead className="dark:text-gray-300">Program</TableHead>
                    <TableHead className="dark:text-gray-300">Session</TableHead>
                    <TableHead className="dark:text-gray-300">Level</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Courses</TableHead>
                    <TableHead className="dark:text-gray-300 text-center">Units</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((registration) => (
                    <TableRow key={registration.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{registration.student.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {registration.student.matricNumber || registration.student.applicationNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          {getProgramTypeBadge(registration.student.programType)}
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {registration.student.course}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="dark:text-gray-300">
                        <div>
                          <p>{registration.session}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{registration.semester}</p>
                        </div>
                      </TableCell>
                      <TableCell className="dark:text-gray-300">{registration.level}</TableCell>
                      <TableCell className="text-center dark:text-gray-300">
                        {registration.courseRegistrations.length}
                      </TableCell>
                      <TableCell className="text-center dark:text-gray-300">
                        {registration.totalCreditUnits}
                      </TableCell>
                      <TableCell>{getStatusBadge(registration.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={processing === registration.id}>
                              {processing === registration.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <MoreVertical className="w-4 h-4" />
                              )}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedRegistration(registration)
                                setShowDetailsDialog(true)
                              }}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            {(registration.status === 'submitted' || registration.status === 'pending') && (
                              <>
                                <DropdownMenuItem
                                  onClick={() => handleApprove(registration.id)}
                                  className="text-green-600"
                                >
                                  <CheckSquare className="w-4 h-4 mr-2" />
                                  Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleReject(registration.id)}
                                  className="text-red-600"
                                >
                                  <XSquare className="w-4 h-4 mr-2" />
                                  Reject
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Registration Details</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Course registration for {selectedRegistration?.student.fullName}
            </DialogDescription>
          </DialogHeader>
          
          {selectedRegistration && (
            <div className="space-y-4">
              {/* Student Info */}
              <div className="grid md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Student Name</p>
                  <p className="font-medium dark:text-white">{selectedRegistration.student.fullName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Matric Number</p>
                  <p className="font-medium dark:text-white">{selectedRegistration.student.matricNumber || 'Not Assigned'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Program</p>
                  <p className="font-medium dark:text-white">{selectedRegistration.student.programType} - {selectedRegistration.student.course}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                  {getStatusBadge(selectedRegistration.status)}
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Session/Semester</p>
                  <p className="font-medium dark:text-white">{selectedRegistration.session} - {selectedRegistration.semester}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Level</p>
                  <p className="font-medium dark:text-white">{selectedRegistration.level}</p>
                </div>
              </div>

              {/* Registered Courses */}
              <div>
                <h4 className="font-medium mb-2 dark:text-white">Registered Courses</h4>
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200 dark:border-gray-700">
                      <TableHead className="dark:text-gray-300">Code</TableHead>
                      <TableHead className="dark:text-gray-300">Title</TableHead>
                      <TableHead className="dark:text-gray-300 text-center">Units</TableHead>
                      <TableHead className="dark:text-gray-300">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedRegistration.courseRegistrations.map((course) => (
                      <TableRow key={course.id} className="border-gray-200 dark:border-gray-700">
                        <TableCell className="font-mono dark:text-gray-300">{course.courseCode}</TableCell>
                        <TableCell className="dark:text-gray-300">{course.courseTitle}</TableCell>
                        <TableCell className="text-center dark:text-gray-300">{course.creditUnit}</TableCell>
                        <TableCell>
                          {course.isCarryover ? (
                            <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">
                              Carryover
                            </Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                              {course.status}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Summary */}
              <div className="flex justify-between items-center p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Courses</p>
                  <p className="text-xl font-bold text-blue-700 dark:text-blue-400">
                    {selectedRegistration.courseRegistrations.length}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Total Credit Units</p>
                  <p className="text-xl font-bold text-blue-700 dark:text-blue-400">
                    {selectedRegistration.totalCreditUnits}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              {(selectedRegistration.status === 'submitted' || selectedRegistration.status === 'pending') && (
                <DialogFooter>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      handleReject(selectedRegistration.id)
                      setShowDetailsDialog(false)
                    }}
                    disabled={processing === selectedRegistration.id}
                  >
                    <XSquare className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                  <Button
                    className="bg-green-700 hover:bg-green-800"
                    onClick={() => {
                      handleApprove(selectedRegistration.id)
                      setShowDetailsDialog(false)
                    }}
                    disabled={processing === selectedRegistration.id}
                  >
                    <CheckSquare className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
