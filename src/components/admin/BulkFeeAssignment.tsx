'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Users,
  Loader2,
  Search,
  RefreshCw,
  CheckSquare,
  Square,
  AlertCircle,
  CheckCircle,
  DollarSign
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Student {
  id: string
  fullName: string
  applicationNumber: string
  matricNumber: string | null
  programType: string
  course: string
  currentLevel: string | null
  currentSession: string | null
  currentSemester: string | null
  hasPaidFee: boolean
  hasPendingFee: boolean
  feeCount: number
}

interface FeeStructure {
  id: string
  feeName: string
  feeType: string
  amount: number
  programType: string | null
}

export default function BulkFeeAssignment() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<Student[]>([])
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [assignmentResult, setAssignmentResult] = useState<any>(null)
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterProgram, setFilterProgram] = useState('all')
  const [filterFeeStatus, setFilterFeeStatus] = useState('all')
  
  // Assignment options
  const [selectedFee, setSelectedFee] = useState('')
  const [session, setSession] = useState('2024/2025')
  const [semester, setSemester] = useState('1st Semester')
  const [level, setLevel] = useState('')

  useEffect(() => {
    fetchData()
  }, [filterProgram])

  useEffect(() => {
    filterStudents()
  }, [students, searchTerm, filterFeeStatus])

  const fetchData = async () => {
    setLoading(true)
    try {
      // Fetch students
      const params = new URLSearchParams()
      if (filterProgram !== 'all') {
        params.append('programType', filterProgram)
      }

      const [studentsRes, feesRes] = await Promise.all([
        fetch(`/api/bulk-fee-assignment?${params.toString()}`),
        fetch('/api/fee-structures?activeOnly=true')
      ])

      const studentsData = await studentsRes.json()
      const feesData = await feesRes.json()

      if (studentsRes.ok) {
        setStudents(studentsData.students || [])
      }
      if (feesRes.ok) {
        setFeeStructures(feesData.feeStructures || [])
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const filterStudents = () => {
    let filtered = [...students]

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(s =>
        s.fullName.toLowerCase().includes(term) ||
        s.applicationNumber.toLowerCase().includes(term) ||
        (s.matricNumber && s.matricNumber.toLowerCase().includes(term))
      )
    }

    if (filterFeeStatus !== 'all') {
      if (filterFeeStatus === 'paid') {
        filtered = filtered.filter(s => s.hasPaidFee)
      } else if (filterFeeStatus === 'pending') {
        filtered = filtered.filter(s => s.hasPendingFee && !s.hasPaidFee)
      } else if (filterFeeStatus === 'not_assigned') {
        filtered = filtered.filter(s => s.feeCount === 0)
      }
    }

    setFilteredStudents(filtered)
  }

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId)
      }
      return [...prev, studentId]
    })
  }

  const handleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([])
    } else {
      setSelectedStudents(filteredStudents.map(s => s.id))
    }
  }

  const handleBulkAssign = async () => {
    if (selectedStudents.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one student',
        variant: 'destructive'
      })
      return
    }

    if (!selectedFee) {
      toast({
        title: 'Error',
        description: 'Please select a fee to assign',
        variant: 'destructive'
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/bulk-fee-assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentIds: selectedStudents,
          feeStructureId: selectedFee,
          session,
          semester,
          level
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to assign fees')
      }

      setAssignmentResult(data.summary)
      setShowConfirmDialog(false)
      setSelectedStudents([])
      fetchData()

      toast({
        title: 'Success',
        description: `Successfully assigned ${data.summary.feesAssigned} fees to ${data.summary.studentsProcessed} students`
      })
    } catch (error) {
      console.error('Failed to assign fees:', error)
      toast({
        title: 'Error',
        description: 'Failed to assign fees',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const getProgramBadge = (programType: string) => {
    const colors: Record<string, string> = {
      'NCE': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'DIPLOMA': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'B_ED': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'B_SC': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
    }
    return (
      <Badge className={colors[programType] || 'bg-gray-100 text-gray-800'}>
        {programType}
      </Badge>
    )
  }

  const getFeeStatusBadge = (student: Student) => {
    if (student.hasPaidFee) {
      return <Badge className="bg-green-100 text-green-800">Paid</Badge>
    }
    if (student.hasPendingFee) {
      return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
    }
    return <Badge className="bg-gray-100 text-gray-800">Not Assigned</Badge>
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading students...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Assignment Options */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Bulk Fee Assignment
          </CardTitle>
          <CardDescription className="dark:text-gray-400">
            Assign fees to multiple students at once
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Result Display */}
          {assignmentResult && (
            <Alert className="mb-6 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800">
              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-green-700 dark:text-green-300">
                <strong>Assignment Complete!</strong><br />
                Students: {assignmentResult.studentsProcessed} | 
                Fees Assigned: {assignmentResult.feesAssigned} | 
                Skipped: {assignmentResult.feesSkipped}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Fee Structure *</Label>
              <Select value={selectedFee} onValueChange={setSelectedFee}>
                <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="Select fee" />
                </SelectTrigger>
                <SelectContent>
                  {feeStructures.map(fee => (
                    <SelectItem key={fee.id} value={fee.id}>
                      {fee.feeName} - ₦{fee.amount.toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Session *</Label>
              <Input
                value={session}
                onChange={(e) => setSession(e.target.value)}
                placeholder="2024/2025"
                className="dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Semester</Label>
              <Select value={semester} onValueChange={setSemester}>
                <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1st Semester">1st Semester</SelectItem>
                  <SelectItem value="2nd Semester">2nd Semester</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Level (Optional)</Label>
              <Input
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                placeholder="e.g., NCE I, 100L"
                className="dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="relative flex-1 min-w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <Select value={filterProgram} onValueChange={setFilterProgram}>
              <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
                <SelectValue placeholder="Program" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs</SelectItem>
                <SelectItem value="NCE">NCE</SelectItem>
                <SelectItem value="DIPLOMA">Diploma</SelectItem>
                <SelectItem value="B_ED">B.Ed</SelectItem>
                <SelectItem value="B_SC">B.Sc</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterFeeStatus} onValueChange={setFilterFeeStatus}>
              <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
                <SelectValue placeholder="Fee Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="not_assigned">Not Assigned</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={fetchData} className="dark:border-gray-600">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>

          {/* Selection Summary */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg mb-4">
            <div className="flex items-center gap-4">
              <span className="dark:text-gray-300">
                {selectedStudents.length} of {filteredStudents.length} students selected
              </span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleSelectAll} className="dark:border-gray-600">
                {selectedStudents.length === filteredStudents.length ? (
                  <>
                    <Square className="w-4 h-4 mr-2" />
                    Deselect All
                  </>
                ) : (
                  <>
                    <CheckSquare className="w-4 h-4 mr-2" />
                    Select All
                  </>
                )}
              </Button>
              <Button
                className="bg-green-700 hover:bg-green-800"
                onClick={() => setShowConfirmDialog(true)}
                disabled={selectedStudents.length === 0 || !selectedFee}
              >
                Assign Fees ({selectedStudents.length})
              </Button>
            </div>
          </div>

          {/* Students Table */}
          {filteredStudents.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No students found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="w-12 dark:text-gray-300">Select</TableHead>
                    <TableHead className="dark:text-gray-300">Student</TableHead>
                    <TableHead className="dark:text-gray-300">Program</TableHead>
                    <TableHead className="dark:text-gray-300">Level</TableHead>
                    <TableHead className="dark:text-gray-300">Fee Status</TableHead>
                    <TableHead className="dark:text-gray-300">Fees</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell>
                        <Checkbox
                          checked={selectedStudents.includes(student.id)}
                          onCheckedChange={() => handleSelectStudent(student.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{student.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {student.matricNumber || student.applicationNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{getProgramBadge(student.programType)}</TableCell>
                      <TableCell className="dark:text-gray-300">
                        {student.currentLevel || 'N/A'}
                      </TableCell>
                      <TableCell>{getFeeStatusBadge(student)}</TableCell>
                      <TableCell className="dark:text-gray-300">
                        {student.feeCount} fee(s)
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Confirm Fee Assignment</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              You are about to assign fees to {selectedStudents.length} students.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500 dark:text-gray-400">Students</p>
                <p className="font-medium dark:text-white">{selectedStudents.length}</p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400">Session</p>
                <p className="font-medium dark:text-white">{session}</p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400">Semester</p>
                <p className="font-medium dark:text-white">{semester}</p>
              </div>
              <div>
                <p className="text-gray-500 dark:text-gray-400">Fee Structure</p>
                <p className="font-medium dark:text-white">
                  {feeStructures.find(f => f.id === selectedFee)?.feeName || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowConfirmDialog(false)}
              className="dark:border-gray-600"
            >
              Cancel
            </Button>
            <Button
              className="bg-green-700 hover:bg-green-800"
              onClick={handleBulkAssign}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Confirm Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
