'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DollarSign,
  AlertCircle,
  Loader2,
  CheckCircle,
  Clock,
  CreditCard,
  FileText,
  Download,
  Filter,
  TrendingUp,
  Wallet
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface StudentFee {
  id: string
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
  paymentDueDate: string | null
  paidAt: string | null
  createdAt: string
}

interface FeeSummary {
  totalAmount: number
  totalPaid: number
  totalBalance: number
}

interface StudentFeesProps {
  studentId: string
  studentStatus: string
  programType?: string
}

export default function StudentFees({ studentId, studentStatus, programType }: StudentFeesProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [fees, setFees] = useState<StudentFee[]>([])
  const [summary, setSummary] = useState<FeeSummary | null>(null)
  const [filterSession, setFilterSession] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [paying, setPaying] = useState<string | null>(null)

  useEffect(() => {
    if (studentStatus === 'approved') {
      fetchFees()
    }
  }, [studentId, studentStatus, filterSession, filterStatus])

  const fetchFees = async () => {
    setLoading(true)
    try {
      let url = `/api/student-fees?studentId=${studentId}`
      if (filterSession !== 'all') {
        url += `&session=${filterSession}`
      }
      if (filterStatus !== 'all') {
        url += `&status=${filterStatus}`
      }

      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setFees(data.studentFees || [])
        setSummary(data.summary || null)
      }
    } catch (error) {
      console.error('Failed to fetch fees:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch fee information',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePay = async (feeId: string) => {
    setPaying(feeId)
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Record payment via API
      const response = await fetch('/api/student-fees', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: feeId,
          action: 'record_payment',
          amount: fees.find(f => f.id === feeId)?.balance || 0
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Payment Successful',
          description: 'Your payment has been processed successfully'
        })
        fetchFees()
      } else {
        throw new Error(data.error || 'Payment failed')
      }
    } catch (error) {
      console.error('Payment error:', error)
      toast({
        title: 'Payment Error',
        description: 'Failed to process payment. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setPaying(null)
    }
  }

  const handleDownloadReceipt = async (feeId: string) => {
    try {
      const response = await fetch(`/api/fee-receipt?studentFeeId=${feeId}`)
      
      if (!response.ok) {
        throw new Error('Failed to generate receipt')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fee_receipt_${studentId}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      toast({
        title: 'Success',
        description: 'Receipt downloaded successfully'
      })
    } catch (error) {
      console.error('Failed to download receipt:', error)
      toast({
        title: 'Error',
        description: 'Failed to download receipt',
        variant: 'destructive'
      })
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

  const getFeeTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'application': 'Application Fee',
      'tuition': 'Tuition Fee',
      'acceptance': 'Acceptance Fee',
      'registration': 'Registration Fee',
      'library': 'Library Fee',
      'lab': 'Laboratory Fee',
      'exam': 'Examination Fee',
      'other': 'Other Fee'
    }
    return labels[type] || type
  }

  // Get unique sessions for filter
  const uniqueSessions = [...new Set(fees.map(f => f.session))]

  if (studentStatus !== 'approved') {
    return (
      <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
        <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
          Fee information is only available after your application is approved.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading fee information...</span>
      </div>
    )
  }

  const pendingFees = fees.filter(f => f.status === 'pending' || f.status === 'partial')
  const totalBalance = summary?.totalBalance || 0

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <Wallet className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Fees</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">
                  ₦{(summary?.totalAmount || 0).toLocaleString()}
                </p>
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
                <p className="text-xs text-gray-500 dark:text-gray-400">Paid</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-400">
                  ₦{(summary?.totalPaid || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Balance</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-400">
                  ₦{totalBalance.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-400">
                  {pendingFees.length} item{pendingFees.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Outstanding Balance Alert */}
      {totalBalance > 0 && (
        <Alert className="bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
          <AlertDescription className="text-red-700 dark:text-red-300">
            <strong>Outstanding Balance:</strong> You have an outstanding balance of ₦{totalBalance.toLocaleString()}. 
            Please make payment to avoid any restrictions on your account.
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-lg dark:text-white flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter Fees
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Select value={filterSession} onValueChange={setFilterSession}>
              <SelectTrigger className="w-48 dark:bg-gray-700 dark:border-gray-600">
                <SelectValue placeholder="All Sessions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sessions</SelectItem>
                {uniqueSessions.map(session => (
                  <SelectItem key={session} value={session}>{session}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48 dark:bg-gray-700 dark:border-gray-600">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="waived">Waived</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Fee Items */}
      {fees.length === 0 ? (
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="py-12">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <DollarSign className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
              <h3 className="text-lg font-medium dark:text-white mb-2">No Fees Assigned</h3>
              <p className="text-sm">No fee items have been assigned to your account yet.</p>
              <p className="text-sm mt-2">Please check back later or contact the bursary department.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Fee Items
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              View and pay your assigned fees
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Fee Item</TableHead>
                    <TableHead className="dark:text-gray-300">Session</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Amount</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Discount</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Paid</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Balance</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fees.map((fee) => (
                    <TableRow key={fee.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{fee.feeName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {getFeeTypeLabel(fee.feeType)}
                            {fee.level && ` • ${fee.level}`}
                            {fee.semester && ` • ${fee.semester}`}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="dark:text-gray-300">{fee.session}</TableCell>
                      <TableCell className="text-right dark:text-gray-300">
                        ₦{fee.originalAmount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {fee.discountAmount > 0 ? (
                          <span className="text-green-600 dark:text-green-400">
                            -₦{fee.discountAmount.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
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
                        {fee.status !== 'paid' && fee.status !== 'waived' && fee.balance > 0 && (
                          <Button
                            size="sm"
                            className="bg-green-700 hover:bg-green-800"
                            onClick={() => handlePay(fee.id)}
                            disabled={paying === fee.id}
                          >
                            {paying === fee.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <CreditCard className="w-4 h-4 mr-1" />
                                Pay
                              </>
                            )}
                          </Button>
                        )}
                        {fee.status === 'paid' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="dark:border-gray-600 dark:text-gray-300"
                            onClick={() => handleDownloadReceipt(fee.id)}
                          >
                            <Download className="w-4 h-4 mr-1" />
                            Receipt
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Instructions */}
      <Card className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="text-lg dark:text-white flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Payment Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm text-blue-700 dark:text-blue-300">
            <p><strong>Online Payment:</strong> Click the "Pay" button next to any pending fee item to make payment via our secure payment gateway.</p>
            <p><strong>Bank Payment:</strong> You can also pay at any designated bank branch using your invoice number.</p>
            <p><strong>Payment Verification:</strong> All payments are verified within 24 hours. You will receive a confirmation email once verified.</p>
            <p><strong>Support:</strong> For payment-related issues, contact the bursary department at bursary@turathcollege.edu.ng</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
