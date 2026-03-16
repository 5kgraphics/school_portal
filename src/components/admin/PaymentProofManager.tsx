'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  Eye,
  CreditCard,
  Building2,
  Calendar,
  User,
  AlertCircle,
  Filter,
  DollarSign
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PaymentProof {
  id: string
  paymentPurpose: string
  amount: number
  proofType: string
  proofUrl: string
  fileName: string | null
  bankName: string | null
  transactionRef: string | null
  paymentDate: string | null
  status: string
  rejectionReason: string | null
  adminNotes: string | null
  uploadedAt: string
  reviewedAt: string | null
  student: {
    id: string
    fullName: string
    applicationNumber: string
    matricNumber: string | null
    email: string
    phone: string
    course: string
    programType: string
  }
}

interface Statistics {
  total: number
  pending: number
  approved: number
  rejected: number
  totalAmount: number
  pendingAmount: number
  approvedAmount: number
}

export default function PaymentProofManager() {
  const { toast } = useToast()
  const [proofs, setProofs] = useState<PaymentProof[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewDialog, setPreviewDialog] = useState(false)
  const [selectedProof, setSelectedProof] = useState<PaymentProof | null>(null)
  const [actionDialog, setActionDialog] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject'>('approve')
  const [rejectionReason, setRejectionReason] = useState('')
  const [adminNotes, setAdminNotes] = useState('')

  useEffect(() => {
    fetchProofs()
  }, [statusFilter])

  const fetchProofs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('adminView', 'true')
      if (statusFilter !== 'all') {
        params.append('status', statusFilter)
      }

      const response = await fetch(`/api/payment-proof?${params.toString()}`)
      const data = await response.json()
      if (response.ok) {
        setProofs(data.proofs || [])
        setStatistics(data.statistics)
      }
    } catch (error) {
      console.error('Error fetching proofs:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch payment proofs',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async () => {
    if (!selectedProof) return

    if (actionType === 'reject' && !rejectionReason.trim()) {
      toast({
        title: 'Rejection Reason Required',
        description: 'Please provide a reason for rejection',
        variant: 'destructive'
      })
      return
    }

    setProcessing(selectedProof.id)
    try {
      const response = await fetch('/api/payment-proof', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proofId: selectedProof.id,
          status: actionType === 'approve' ? 'approved' : 'rejected',
          reviewedBy: 'admin',
          rejectionReason: actionType === 'reject' ? rejectionReason : null,
          adminNotes: adminNotes || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Action failed')
      }

      toast({
        title: 'Success',
        description: `Payment proof ${actionType === 'approve' ? 'approved' : 'rejected'} successfully`
      })

      setActionDialog(false)
      setSelectedProof(null)
      setRejectionReason('')
      setAdminNotes('')
      fetchProofs()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Action failed',
        variant: 'destructive'
      })
    } finally {
      setProcessing(null)
    }
  }

  const openActionDialog = (proof: PaymentProof, type: 'approve' | 'reject') => {
    setSelectedProof(proof)
    setActionType(type)
    setRejectionReason('')
    setAdminNotes('')
    setActionDialog(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getProofTypeLabel = (type: string) => {
    switch (type) {
      case 'bank_transfer': return 'Bank Transfer'
      case 'pos': return 'POS Payment'
      case 'online': return 'Online Payment'
      default: return type
    }
  }

  const getProgramBadge = (programType: string) => {
    const colors: Record<string, string> = {
      NCE: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      DIPLOMA: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      B_ED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
      B_SC: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300'
    }
    return <Badge className={colors[programType] || colors.NCE}>{programType}</Badge>
  }

  const filteredProofs = proofs.filter(proof =>
    proof.student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proof.student.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proof.student.matricNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proof.paymentPurpose.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Statistics */}
      {statistics && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                  <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{statistics.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-700 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Pending</p>
                  <p className="text-lg font-bold text-yellow-700 dark:text-yellow-400">{statistics.pending}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-700 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Approved</p>
                  <p className="text-lg font-bold text-green-700 dark:text-green-400">{statistics.approved}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-700 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Rejected</p>
                  <p className="text-lg font-bold text-red-700 dark:text-red-400">{statistics.rejected}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-emerald-900/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-200 dark:bg-emerald-800 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total Amount</p>
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">₦{statistics.totalAmount.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-orange-900/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-orange-700 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Pending ₦</p>
                  <p className="text-sm font-bold text-orange-700 dark:text-orange-400">₦{statistics.pendingAmount.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-teal-50 to-teal-100 dark:from-gray-800 dark:to-teal-900/30">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-200 dark:bg-teal-800 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-teal-700 dark:text-teal-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Approved ₦</p>
                  <p className="text-sm font-bold text-teal-700 dark:text-teal-400">₦{statistics.approvedAmount.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name, application number, or purpose..."
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-40">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Proofs List */}
      {filteredProofs.length === 0 ? (
        <Card className="bg-gray-50 dark:bg-gray-800 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <CreditCard className="w-12 h-12 text-gray-400 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 text-center">
              No payment proofs found
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4 max-h-[600px] overflow-y-auto">
          {filteredProofs.map((proof) => (
            <Card key={proof.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col lg:flex-row">
                  {/* Preview Image */}
                  <div className="w-full lg:w-48 h-40 bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                    {proof.proofUrl ? (
                      <img
                        src={proof.proofUrl}
                        alt="Payment Proof"
                        className="w-full h-full object-cover cursor-pointer"
                        onClick={() => {
                          setPreviewUrl(proof.proofUrl)
                          setPreviewDialog(true)
                        }}
                      />
                    ) : (
                      <CreditCard className="w-10 h-10 text-gray-400" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 p-4">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <h4 className="font-semibold dark:text-white">{proof.student.fullName}</h4>
                          {getProgramBadge(proof.student.programType)}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {proof.student.applicationNumber} | {proof.student.matricNumber || 'No Matric'}
                        </p>
                      </div>
                      {getStatusBadge(proof.status)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Purpose</p>
                        <p className="font-medium dark:text-white">{proof.paymentPurpose}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Amount</p>
                        <p className="font-bold text-green-600">₦{proof.amount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Method</p>
                        <p className="dark:text-white">{getProofTypeLabel(proof.proofType)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400">Uploaded</p>
                        <p className="dark:text-white">{new Date(proof.uploadedAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    {proof.bankName && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                        <Building2 className="w-3 h-3 inline mr-1" />
                        {proof.bankName} {proof.transactionRef && `• Ref: ${proof.transactionRef}`}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setPreviewUrl(proof.proofUrl)
                          setPreviewDialog(true)
                        }}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Proof
                      </Button>
                      {proof.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => openActionDialog(proof, 'approve')}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => openActionDialog(proof, 'reject')}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>

                    {proof.status === 'rejected' && proof.rejectionReason && (
                      <Alert className="mt-3 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800">
                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                        <AlertDescription className="text-red-700 dark:text-red-300 text-sm">
                          <strong>Rejection Reason:</strong> {proof.rejectionReason}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      <Dialog open={previewDialog} onOpenChange={setPreviewDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Payment Proof</DialogTitle>
          </DialogHeader>
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Payment Proof"
              className="w-full h-auto max-h-[70vh] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={actionDialog} onOpenChange={setActionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'approve' ? 'Approve Payment Proof' : 'Reject Payment Proof'}
            </DialogTitle>
            <DialogDescription>
              {selectedProof && (
                <span>
                  {selectedProof.student.fullName} - {selectedProof.paymentPurpose} (₦{selectedProof.amount.toLocaleString()})
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {actionType === 'reject' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Rejection Reason *</label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  rows={3}
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Admin Notes (Optional)</label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add any notes..."
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setActionDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAction}
                disabled={processing === selectedProof?.id}
                className={actionType === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              >
                {processing === selectedProof?.id ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : actionType === 'approve' ? (
                  <CheckCircle className="w-4 h-4 mr-2" />
                ) : (
                  <XCircle className="w-4 h-4 mr-2" />
                )}
                {actionType === 'approve' ? 'Approve' : 'Reject'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
