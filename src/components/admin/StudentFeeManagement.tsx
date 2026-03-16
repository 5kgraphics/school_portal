'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  DollarSign,
  Search,
  RefreshCw,
  Loader2,
  MoreVertical,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  Users,
  TrendingUp,
  AlertCircle,
  FileText,
  Download
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface StudentFee {
  id: string
  studentId: string
  feeName: string
  feeType: string
  amount: number
  originalAmount: number
  session: string
  semester: string | null
  level: string | null
  status: string
  amountPaid: number
  balance: number
  discountType: string | null
  discountAmount: number
  discountReason: string | null
  paidAt: string | null
  createdAt: string
  student: {
    id: string
    fullName: string
    applicationNumber: string
    matricNumber: string | null
    programType: string
    currentLevel: string | null
    email: string
  }
  feeStructure: {
    id: string
    feeName: string
    feeType: string
    programType: string | null
  } | null
}

interface FeeSummary {
  totalAmount: number
  totalPaid: number
  totalBalance: number
}

export default function StudentFeeManagement() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [studentFees, setStudentFees] = useState<StudentFee[]>([])
  const [filteredFees, setFilteredFees] = useState<StudentFee[]>([])
  const [summary, setSummary] = useState<FeeSummary | null>(null)
  const [processing, setProcessing] = useState<string | null>(null)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null)
  const [paymentAmount, setPaymentAmount] = useState('')
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterSession, setFilterSession] = useState('all')
  const [filterFeeType, setFilterFeeType] = useState('all')

  useEffect(() => {
    fetchStudentFees()
  }, [])

  useEffect(() => {
    filterFees()
  }, [studentFees, searchTerm, filterStatus, filterSession, filterFeeType])

  const fetchStudentFees = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/student-fees')
      const data = await response.json()

      if (response.ok) {
        setStudentFees(data.studentFees || [])
        setSummary(data.summary || null)
      }
    } catch (error) {
      console.error('Failed to fetch student fees:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch student fees',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const filterFees = () => {
    let filtered = [...studentFees]

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(fee =>
        fee.student.fullName.toLowerCase().includes(term) ||
        fee.student.applicationNumber.toLowerCase().includes(term) ||
        (fee.student.matricNumber && fee.student.matricNumber.toLowerCase().includes(term))
      )
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(fee => fee.status === filterStatus)
    }

    if (filterSession !== 'all') {
      filtered = filtered.filter(fee => fee.session === filterSession)
    }

    if (filterFeeType !== 'all') {
      filtered = filtered.filter(fee => fee.feeType === filterFeeType)
    }

    setFilteredFees(filtered)
  }

  const handleRecordPayment = async () => {
    if (!selectedFee || !paymentAmount) {
      toast({
        title: 'Error',
        description: 'Please enter a payment amount',
        variant: 'destructive'
      })
      return
    }

    const amount = parseFloat(paymentAmount)
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: 'Error',
        description: 'Please enter a valid payment amount',
        variant: 'destructive'
      })
      return
    }

    if (amount > selectedFee.balance) {
      toast({
        title: 'Error',
        description: 'Payment amount cannot exceed balance',
        variant: 'destructive'
      })
      return
    }

    setProcessing(selectedFee.id)
    try {
      const response = await fetch('/api/student-fees', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedFee.id,
          action: 'record_payment',
          amount
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to record payment')
      }

      toast({
        title: 'Success',
        description: 'Payment recorded successfully'
      })
      setShowPaymentDialog(false)
      setPaymentAmount('')
      setSelectedFee(null)
      fetchStudentFees()
    } catch (error) {
      console.error('Failed to record payment:', error)
      toast({
        title: 'Error',
        description: 'Failed to record payment',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const handleWaiveFee = async (feeId: string, reason: string) => {
    if (!confirm('Are you sure you want to waive this fee? This action cannot be undone.')) {
      return
    }

    setProcessing(feeId)
    try {
      const response = await fetch('/api/student-fees', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: feeId,
          action: 'waive',
          discountReason: reason
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to waive fee')
      }

      toast({
        title: 'Success',
        description: 'Fee waived successfully'
      })
      fetchStudentFees()
    } catch (error) {
      console.error('Failed to waive fee:', error)
      toast({
        title: 'Error',
        description: 'Failed to waive fee',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
      'pending': { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', icon: <Clock className="w-3 h-3 mr-1" /> },
      'partial': { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300', icon: <DollarSign className="w-3 h-3 mr-1" /> },
      'paid': { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
      'waived': { color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300', icon: <CheckCircle className="w-3 h-3 mr-1" /> }
    }

    const config = statusConfig[status] || statusConfig['pending']
    return (
      <Badge className={config.color}>
        {config.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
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

  // Get unique values for filters
  const uniqueSessions = [...new Set(studentFees.map(f => f.session))]
  const uniqueFeeTypes = [...new Set(studentFees.map(f => f.feeType))]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading student fees...</span>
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
                <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Assessed</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">
                  ₦{(summary?.totalAmount || 0).toLocaleString()}
                </p>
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
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Collected</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-400">
                  ₦{(summary?.totalPaid || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Outstanding</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-400">
                  ₦{(summary?.totalBalance || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Items</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-400">{studentFees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Student Fee Assessments
            </CardTitle>
            <Button variant="outline" onClick={fetchStudentFees} className="dark:border-gray-600 dark:text-gray-300">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-36 dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="waived">Waived</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterSession} onValueChange={setFilterSession}>
                <SelectTrigger className="w-36 dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="Session" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sessions</SelectItem>
                  {uniqueSessions.map(session => (
                    <SelectItem key={session} value={session}>{session}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterFeeType} onValueChange={setFilterFeeType}>
                <SelectTrigger className="w-36 dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="Fee Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {uniqueFeeTypes.map(type => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Table */}
          {filteredFees.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <DollarSign className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No fee assessments found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Student</TableHead>
                    <TableHead className="dark:text-gray-300">Program</TableHead>
                    <TableHead className="dark:text-gray-300">Fee</TableHead>
                    <TableHead className="dark:text-gray-300">Session</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Amount</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Paid</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Balance</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFees.map((fee) => (
                    <TableRow key={fee.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{fee.student.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {fee.student.matricNumber || fee.student.applicationNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{getProgramBadge(fee.student.programType)}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{fee.feeName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {fee.feeType.charAt(0).toUpperCase() + fee.feeType.slice(1)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="dark:text-gray-300">
                        <div>
                          <p>{fee.session}</p>
                          {fee.semester && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">{fee.semester}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right dark:text-gray-300">
                        ₦{fee.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right dark:text-gray-300">
                        ₦{fee.amountPaid.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <span className={fee.balance > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}>
                          ₦{fee.balance.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(fee.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={processing === fee.id}>
                              {processing === fee.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <MoreVertical className="w-4 h-4" />
                              )}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {fee.status !== 'paid' && fee.status !== 'waived' && (
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedFee(fee)
                                  setPaymentAmount(fee.balance.toString())
                                  setShowPaymentDialog(true)
                                }}
                              >
                                <DollarSign className="w-4 h-4 mr-2" />
                                Record Payment
                              </DropdownMenuItem>
                            )}
                            {fee.status === 'pending' && (
                              <DropdownMenuItem
                                onClick={() => handleWaiveFee(fee.id, 'Admin waiver')}
                                className="text-purple-600"
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Waive Fee
                              </DropdownMenuItem>
                            )}
                            {fee.status === 'paid' && (
                              <DropdownMenuItem>
                                <Download className="w-4 h-4 mr-2" />
                                Receipt
                              </DropdownMenuItem>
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

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Record Payment</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Record a payment for {selectedFee?.student?.fullName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Fee</p>
                  <p className="font-medium dark:text-white">{selectedFee?.feeName}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Session</p>
                  <p className="font-medium dark:text-white">{selectedFee?.session}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Total Amount</p>
                  <p className="font-medium dark:text-white">₦{selectedFee?.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Already Paid</p>
                  <p className="font-medium dark:text-white">₦{selectedFee?.amountPaid.toLocaleString()}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500 dark:text-gray-400">Balance</p>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">
                    ₦{selectedFee?.balance.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Payment Amount (₦) *</Label>
              <Input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter amount"
                className="dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowPaymentDialog(false)
                setPaymentAmount('')
                setSelectedFee(null)
              }}
              className="dark:border-gray-600"
            >
              Cancel
            </Button>
            <Button
              className="bg-green-700 hover:bg-green-800"
              onClick={handleRecordPayment}
              disabled={processing === selectedFee?.id}
            >
              {processing === selectedFee?.id ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
