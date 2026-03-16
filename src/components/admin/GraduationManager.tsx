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
  GraduationCap,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Loader2,
  Award,
  FileText,
  Download,
  Clock,
  Check,
  X,
  RefreshCw
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface GraduationApplication {
  id: string
  studentId: string
  session: string
  applicationDate: string
  status: string
  isEligible: boolean
  eligibilityNotes: string
  finalCGPA: number
  classification: string
  totalCreditUnits: number
  totalCourses: number
  passedCourses: number
  failedCourses: number
  libraryCleared: boolean
  financeCleared: boolean
  hostelCleared: boolean
  departmentCleared: boolean
  certificateIssued: boolean
  certificateNumber: string
  remarks: string
  student: {
    id: string
    fullName: string
    matricNumber: string
    applicationNumber: string
    email: string
    course: string
    currentLevel: string
    programType: string
    program: {
      name: string
      award: string
    }
  }
}

interface Statistics {
  total: number
  pending: number
  approved: number
  rejected: number
  graduated: number
}

export function GraduationManager() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [applications, setApplications] = useState<GraduationApplication[]>([])
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    graduated: 0
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedApplication, setSelectedApplication] = useState<GraduationApplication | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [processing, setProcessing] = useState<string | null>(null)
  const [clearanceData, setClearanceData] = useState({
    libraryCleared: false,
    financeCleared: false,
    hostelCleared: true,
    departmentCleared: false
  })

  useEffect(() => {
    fetchApplications()
  }, [statusFilter])

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append('action', 'all')
      if (statusFilter !== 'all') {
        params.append('status', statusFilter)
      }

      const response = await fetch(`/api/graduation?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setApplications(data.applications || [])
        setStatistics(data.statistics || statistics)
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch graduation applications',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = (application: GraduationApplication) => {
    setSelectedApplication(application)
    setClearanceData({
      libraryCleared: application.libraryCleared,
      financeCleared: application.financeCleared,
      hostelCleared: application.hostelCleared,
      departmentCleared: application.departmentCleared
    })
    setDetailsOpen(true)
  }

  const handleApprove = async (applicationId: string) => {
    try {
      setProcessing(applicationId)
      const response = await fetch('/api/graduation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          action: 'approve'
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Application approved successfully'
        })
        fetchApplications()
        setDetailsOpen(false)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to approve application',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async (applicationId: string, reason: string) => {
    try {
      setProcessing(applicationId)
      const response = await fetch('/api/graduation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          action: 'reject',
          data: { remarks: reason }
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Application rejected'
        })
        fetchApplications()
        setDetailsOpen(false)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to reject application',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleGraduate = async (applicationId: string) => {
    try {
      setProcessing(applicationId)
      const response = await fetch('/api/graduation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          action: 'graduate'
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Student marked as graduated'
        })
        fetchApplications()
        setDetailsOpen(false)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update graduation status',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleIssueCertificate = async (applicationId: string) => {
    try {
      setProcessing(applicationId)
      const response = await fetch('/api/graduation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          action: 'issue-certificate'
        })
      })

      if (response.ok) {
        const data = await response.json()
        toast({
          title: 'Success',
          description: `Certificate issued: ${data.application.certificateNumber}`
        })
        fetchApplications()
        setDetailsOpen(false)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to issue certificate',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleUpdateClearance = async (applicationId: string) => {
    try {
      setProcessing(applicationId)
      const response = await fetch('/api/graduation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          action: 'update-clearance',
          data: clearanceData
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Clearance status updated'
        })
        fetchApplications()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update clearance',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      rejected: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      graduated: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
    }
    return (
      <Badge className={styles[status] || styles.pending}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const filteredApplications = applications.filter(app => {
    const query = searchQuery.toLowerCase()
    return (
      app.student.fullName.toLowerCase().includes(query) ||
      app.student.matricNumber?.toLowerCase().includes(query) ||
      app.student.applicationNumber.toLowerCase().includes(query) ||
      app.student.email.toLowerCase().includes(query)
    )
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading graduation applications...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-gray-200 dark:border-gray-600">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-xl font-bold text-gray-700 dark:text-gray-200">{statistics.total}</p>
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
                <p className="text-xs text-yellow-600 dark:text-yellow-400">Pending</p>
                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-300">{statistics.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400">Approved</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{statistics.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-red-600 dark:text-red-400">Rejected</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-300">{statistics.rejected}</p>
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
                <p className="text-xs text-green-600 dark:text-green-400">Graduated</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-300">{statistics.graduated}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by name, matric number, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent className="dark:bg-gray-700">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="graduated">Graduated</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={fetchApplications} className="dark:border-gray-600">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Applications Table */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">Graduation Applications</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Review and manage student graduation applications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredApplications.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <GraduationCap className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No graduation applications found</p>
              <p className="text-sm">Students can apply for graduation from their portal</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Student</TableHead>
                    <TableHead className="dark:text-gray-300">Program</TableHead>
                    <TableHead className="dark:text-gray-300">CGPA</TableHead>
                    <TableHead className="dark:text-gray-300">Classification</TableHead>
                    <TableHead className="dark:text-gray-300">Clearance</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications.map((app) => (
                    <TableRow key={app.id} className="dark:border-gray-700">
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{app.student.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {app.student.matricNumber || app.student.applicationNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="dark:text-gray-200">{app.student.course}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {app.student.program?.award || app.student.programType}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium dark:text-gray-200">
                        {app.finalCGPA?.toFixed(2) || 'N/A'}
                      </TableCell>
                      <TableCell className="dark:text-gray-200">{app.classification || 'N/A'}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Badge variant={app.libraryCleared ? 'default' : 'outline'} 
                            className={app.libraryCleared ? 'bg-green-100 text-green-800' : ''}>
                            Lib
                          </Badge>
                          <Badge variant={app.financeCleared ? 'default' : 'outline'}
                            className={app.financeCleared ? 'bg-green-100 text-green-800' : ''}>
                            Fin
                          </Badge>
                          <Badge variant={app.departmentCleared ? 'default' : 'outline'}
                            className={app.departmentCleared ? 'bg-green-100 text-green-800' : ''}>
                            Dept
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(app.status)}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewDetails(app)}
                          className="dark:border-gray-600"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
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
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 dark:text-white">
              <GraduationCap className="w-5 h-5" />
              Graduation Application Details
            </DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Review application and manage clearance
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-6">
              {/* Student Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Student Name</p>
                  <p className="font-medium dark:text-white">{selectedApplication.student.fullName}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Matric Number</p>
                  <p className="font-medium dark:text-white">{selectedApplication.student.matricNumber || 'N/A'}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Program</p>
                  <p className="font-medium dark:text-white">{selectedApplication.student.course}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Award</p>
                  <p className="font-medium dark:text-white">{selectedApplication.student.program?.award || 'N/A'}</p>
                </div>
              </div>

              {/* Academic Summary */}
              <div className="grid grid-cols-4 gap-3">
                <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                    {selectedApplication.finalCGPA?.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">CGPA</p>
                </div>
                <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                  <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                    {selectedApplication.totalCreditUnits || 0}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Credit Units</p>
                </div>
                <div className="text-center p-3 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                    {selectedApplication.passedCourses || 0}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Passed</p>
                </div>
                <div className="text-center p-3 bg-red-50 dark:bg-red-900/30 rounded-lg">
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                    {selectedApplication.failedCourses || 0}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Failed</p>
                </div>
              </div>

              {/* Classification */}
              <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Classification</p>
                    <p className="text-xl font-bold text-green-700 dark:text-green-300">
                      {selectedApplication.classification || 'Not Available'}
                    </p>
                  </div>
                  <Award className="w-10 h-10 text-green-600 dark:text-green-400" />
                </div>
              </div>

              {/* Clearance Status */}
              <div className="space-y-4">
                <h4 className="font-medium dark:text-white">Clearance Status</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="library"
                      checked={clearanceData.libraryCleared}
                      onCheckedChange={(checked) => 
                        setClearanceData({ ...clearanceData, libraryCleared: !!checked })
                      }
                    />
                    <Label htmlFor="library" className="dark:text-gray-200">Library Clearance</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="finance"
                      checked={clearanceData.financeCleared}
                      onCheckedChange={(checked) => 
                        setClearanceData({ ...clearanceData, financeCleared: !!checked })
                      }
                    />
                    <Label htmlFor="finance" className="dark:text-gray-200">Finance Clearance</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hostel"
                      checked={clearanceData.hostelCleared}
                      onCheckedChange={(checked) => 
                        setClearanceData({ ...clearanceData, hostelCleared: !!checked })
                      }
                    />
                    <Label htmlFor="hostel" className="dark:text-gray-200">Hostel Clearance</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="department"
                      checked={clearanceData.departmentCleared}
                      onCheckedChange={(checked) => 
                        setClearanceData({ ...clearanceData, departmentCleared: !!checked })
                      }
                    />
                    <Label htmlFor="department" className="dark:text-gray-200">Department Clearance</Label>
                  </div>
                </div>
              </div>

              {/* Certificate Info */}
              {selectedApplication.certificateIssued && (
                <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Certificate Number</p>
                  <p className="font-mono font-bold text-green-700 dark:text-green-300">
                    {selectedApplication.certificateNumber}
                  </p>
                </div>
              )}

              {/* Eligibility Notes */}
              {selectedApplication.eligibilityNotes && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Notes</p>
                  <p className="text-sm text-yellow-600 dark:text-yellow-400">{selectedApplication.eligibilityNotes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-4 border-t dark:border-gray-700">
                <Button
                  variant="outline"
                  onClick={() => handleUpdateClearance(selectedApplication.id)}
                  disabled={processing === selectedApplication.id}
                  className="dark:border-gray-600"
                >
                  Save Clearance
                </Button>

                {selectedApplication.status === 'pending' && (
                  <>
                    <Button
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handleApprove(selectedApplication.id)}
                      disabled={processing === selectedApplication.id}
                    >
                      {processing === selectedApplication.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4 mr-1" />
                      )}
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleReject(selectedApplication.id, 'Rejected by admin')}
                      disabled={processing === selectedApplication.id}
                    >
                      <X className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                  </>
                )}

                {selectedApplication.status === 'approved' && (
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => handleGraduate(selectedApplication.id)}
                    disabled={processing === selectedApplication.id}
                  >
                    <GraduationCap className="w-4 h-4 mr-1" />
                    Mark as Graduated
                  </Button>
                )}

                {selectedApplication.status === 'graduated' && !selectedApplication.certificateIssued && (
                  <Button
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleIssueCertificate(selectedApplication.id)}
                    disabled={processing === selectedApplication.id}
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    Issue Certificate
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default GraduationManager
