'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Send,
  Eye,
  AlertCircle,
  Search,
  Filter,
  DollarSign,
  Package,
  RefreshCw,
  Mail,
  Phone,
  Building,
  User,
  Calendar
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface TranscriptRequest {
  id: string
  requestType: string
  purpose: string | null
  recipientName: string | null
  recipientEmail: string | null
  recipientPhone: string | null
  recipientAddress: string | null
  institutionName: string | null
  status: string
  paymentStatus: string
  processingFee: number
  requestedAt: string
  processedAt: string | null
  dispatchedAt: string | null
  trackingNumber: string | null
  remarks: string | null
  student: {
    id: string
    fullName: string
    matricNumber: string | null
    applicationNumber: string
    email: string
    phone: string
    course: string
    programType: string
    currentLevel: string | null
  }
}

interface Statistics {
  total: number
  pending: number
  processing: number
  ready: number
  dispatched: number
  cancelled: number
  pendingPayments: number
}

export default function TranscriptManager() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [requests, setRequests] = useState<TranscriptRequest[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedRequest, setSelectedRequest] = useState<TranscriptRequest | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showProcessDialog, setShowProcessDialog] = useState(false)
  const [processing, setProcessing] = useState(false)
  
  // Process form
  const [newStatus, setNewStatus] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [remarks, setRemarks] = useState('')

  useEffect(() => {
    fetchRequests()
  }, [statusFilter, typeFilter])

  const fetchRequests = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.append('status', statusFilter)
      if (typeFilter !== 'all') params.append('requestType', typeFilter)

      const response = await fetch(`/api/admin/transcripts?${params.toString()}`)
      const data = await response.json()
      
      if (response.ok) {
        setRequests(data.requests || [])
        setStatistics(data.statistics)
      }
    } catch (error) {
      console.error('Failed to fetch transcript requests:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch transcript requests',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleProcessRequest = async () => {
    if (!selectedRequest || !newStatus) {
      toast({
        title: 'Error',
        description: 'Please select a status',
        variant: 'destructive'
      })
      return
    }

    setProcessing(true)
    try {
      const response = await fetch('/api/transcript', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: selectedRequest.id,
          status: newStatus,
          paymentStatus: newStatus !== 'cancelled' ? 'paid' : undefined,
          trackingNumber: newStatus === 'dispatched' ? trackingNumber : undefined,
          remarks,
          processedBy: 'admin'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update request')
      }

      toast({
        title: 'Success',
        description: 'Transcript request updated successfully'
      })
      setShowProcessDialog(false)
      resetProcessForm()
      fetchRequests()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update request',
        variant: 'destructive'
      })
    } finally {
      setProcessing(false)
    }
  }

  const resetProcessForm = () => {
    setNewStatus('')
    setTrackingNumber('')
    setRemarks('')
    setSelectedRequest(null)
  }

  const openProcessDialog = (request: TranscriptRequest) => {
    setSelectedRequest(request)
    setNewStatus(request.status)
    setTrackingNumber(request.trackingNumber || '')
    setRemarks(request.remarks || '')
    setShowProcessDialog(true)
  }

  const openDetailsDialog = (request: TranscriptRequest) => {
    setSelectedRequest(request)
    setShowDetailsDialog(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
      case 'processing':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"><Loader2 className="w-3 h-3 mr-1" />Processing</Badge>
      case 'ready':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Ready</Badge>
      case 'dispatched':
        return <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300"><Send className="w-3 h-3 mr-1" />Dispatched</Badge>
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getPaymentBadge = (status: string) => {
    return status === 'paid' 
      ? <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Paid</Badge>
      : <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'official':
        return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">Official</Badge>
      case 'student_copy':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Student Copy</Badge>
      case 'verification':
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">Verification</Badge>
      default:
        return <Badge>{type}</Badge>
    }
  }

  const filteredRequests = requests.filter(request => {
    const matchesSearch = 
      request.student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.student.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (request.student.matricNumber?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (request.institutionName?.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{statistics?.total || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4 text-yellow-700 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
                <p className="text-lg font-bold text-yellow-700 dark:text-yellow-400">{statistics?.pending || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <Loader2 className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Processing</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{statistics?.processing || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Ready</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-400">{statistics?.ready || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-emerald-900/30 border-emerald-200 dark:border-emerald-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-200 dark:bg-emerald-800 rounded-lg flex items-center justify-center">
                <Send className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Dispatched</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{statistics?.dispatched || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-orange-900/30 border-orange-200 dark:border-orange-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-orange-700 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Pending Pay</p>
                <p className="text-lg font-bold text-orange-700 dark:text-orange-400">{statistics?.pendingPayments || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <XCircle className="w-4 h-4 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Cancelled</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-400">{statistics?.cancelled || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by student name, matric number, or institution..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 dark:bg-gray-800 dark:border-gray-700"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 dark:bg-gray-800 dark:border-gray-700">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="ready">Ready</SelectItem>
            <SelectItem value="dispatched">Dispatched</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40 dark:bg-gray-800 dark:border-gray-700">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="official">Official</SelectItem>
            <SelectItem value="student_copy">Student Copy</SelectItem>
            <SelectItem value="verification">Verification</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={fetchRequests} variant="outline" className="dark:border-gray-700">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Requests Table */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">Transcript Requests</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Manage and process student transcript requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No transcript requests found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Student</TableHead>
                    <TableHead className="dark:text-gray-300">Type</TableHead>
                    <TableHead className="dark:text-gray-300">Institution</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Payment</TableHead>
                    <TableHead className="dark:text-gray-300">Date</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id} className="dark:border-gray-700">
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{request.student.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {request.student.matricNumber || request.student.applicationNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(request.requestType)}</TableCell>
                      <TableCell className="dark:text-gray-300">
                        {request.institutionName || 'Self'}
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>{getPaymentBadge(request.paymentStatus)}</TableCell>
                      <TableCell className="text-sm dark:text-gray-300">
                        {new Date(request.requestedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openDetailsDialog(request)}
                            className="dark:border-gray-600"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={() => openProcessDialog(request)}
                          >
                            Process
                          </Button>
                        </div>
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Request Details</DialogTitle>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              {/* Student Info */}
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-semibold mb-3 dark:text-white">Student Information</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Name</p>
                    <p className="font-medium dark:text-white">{selectedRequest.student.fullName}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Matric Number</p>
                    <p className="font-medium dark:text-white">{selectedRequest.student.matricNumber || 'Not Assigned'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Email</p>
                    <p className="font-medium dark:text-white">{selectedRequest.student.email}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Phone</p>
                    <p className="font-medium dark:text-white">{selectedRequest.student.phone}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Program</p>
                    <p className="font-medium dark:text-white">{selectedRequest.student.programType}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Course</p>
                    <p className="font-medium dark:text-white">{selectedRequest.student.course}</p>
                  </div>
                </div>
              </div>

              {/* Request Info */}
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <h4 className="font-semibold mb-3 dark:text-white">Request Information</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Type</p>
                    {getTypeBadge(selectedRequest.requestType)}
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Status</p>
                    {getStatusBadge(selectedRequest.status)}
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Payment</p>
                    {getPaymentBadge(selectedRequest.paymentStatus)}
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Fee</p>
                    <p className="font-medium dark:text-white">₦{selectedRequest.processingFee.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Purpose</p>
                    <p className="font-medium dark:text-white capitalize">{selectedRequest.purpose || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 dark:text-gray-400">Requested</p>
                    <p className="font-medium dark:text-white">{new Date(selectedRequest.requestedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Recipient Info */}
              {selectedRequest.requestType === 'official' && (
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3 dark:text-white">Recipient Information</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-gray-400" />
                      <span className="dark:text-white">{selectedRequest.institutionName}</span>
                    </div>
                    {selectedRequest.recipientName && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="dark:text-white">{selectedRequest.recipientName}</span>
                      </div>
                    )}
                    {selectedRequest.recipientEmail && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="dark:text-white">{selectedRequest.recipientEmail}</span>
                      </div>
                    )}
                    {selectedRequest.recipientPhone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="dark:text-white">{selectedRequest.recipientPhone}</span>
                      </div>
                    )}
                    {selectedRequest.recipientAddress && (
                      <div className="text-gray-600 dark:text-gray-300">
                        {selectedRequest.recipientAddress}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tracking */}
              {selectedRequest.trackingNumber && (
                <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-green-600" />
                    <span className="text-green-700 dark:text-green-300">Tracking: {selectedRequest.trackingNumber}</span>
                  </div>
                </div>
              )}

              {selectedRequest.remarks && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Remarks</p>
                  <p className="dark:text-white">{selectedRequest.remarks}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Process Dialog */}
      <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Process Transcript Request</DialogTitle>
            <DialogDescription>
              Update the status for this transcript request
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">Student</p>
                <p className="font-medium dark:text-white">{selectedRequest.student.fullName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedRequest.student.matricNumber || selectedRequest.student.applicationNumber}
                </p>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="dark:bg-gray-800 dark:border-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="ready">Ready for Collection</SelectItem>
                    <SelectItem value="dispatched">Dispatched</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {newStatus === 'dispatched' && (
                <div className="space-y-2">
                  <Label>Tracking Number</Label>
                  <Input
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="Enter tracking/courier number"
                    className="dark:bg-gray-800 dark:border-gray-700"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Remarks (Optional)</Label>
                <Textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add any notes or remarks..."
                  rows={3}
                  className="dark:bg-gray-800 dark:border-gray-700"
                />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowProcessDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleProcessRequest} 
                  disabled={processing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Update Status'
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
