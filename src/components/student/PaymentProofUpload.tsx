'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  Image as ImageIcon,
  CreditCard,
  Building2,
  Calendar,
  AlertCircle,
  Eye,
  Trash2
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
}

interface PaymentProofUploadProps {
  studentId: string
  pendingPayments?: { id: string; purpose: string; amount: number }[]
}

export default function PaymentProofUpload({ studentId, pendingPayments = [] }: PaymentProofUploadProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [proofs, setProofs] = useState<PaymentProof[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewDialog, setPreviewDialog] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    paymentId: '',
    paymentPurpose: '',
    amount: '',
    proofType: 'bank_transfer',
    bankName: '',
    accountNumber: '',
    accountName: '',
    transactionRef: '',
    paymentDate: ''
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [filePreview, setFilePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchProofs()
  }, [studentId])

  const fetchProofs = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/payment-proof?studentId=${studentId}`)
      const data = await response.json()
      if (response.ok) {
        setProofs(data.proofs || [])
      }
    } catch (error) {
      console.error('Error fetching proofs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'File Too Large',
          description: 'Please select a file smaller than 5MB',
          variant: 'destructive'
        })
        return
      }

      // Check file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: 'Invalid File Type',
          description: 'Please select an image (JPEG, PNG, GIF) or PDF file',
          variant: 'destructive'
        })
        return
      }

      setSelectedFile(file)

      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => setFilePreview(e.target?.result as string)
        reader.readAsDataURL(file)
      } else {
        setFilePreview(null)
      }
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !formData.paymentPurpose || !formData.amount) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields and select a file',
        variant: 'destructive'
      })
      return
    }

    setUploading(true)
    try {
      // Convert file to base64
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = e.target?.result as string

        const response = await fetch('/api/payment-proof', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId,
            paymentId: formData.paymentId || null,
            paymentPurpose: formData.paymentPurpose,
            amount: formData.amount,
            proofType: formData.proofType,
            proofUrl: base64,
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            bankName: formData.bankName,
            accountNumber: formData.accountNumber,
            accountName: formData.accountName,
            transactionRef: formData.transactionRef,
            paymentDate: formData.paymentDate || null
          })
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Upload failed')
        }

        toast({
          title: 'Success',
          description: 'Payment proof uploaded successfully. It will be reviewed shortly.'
        })

        setShowUploadDialog(false)
        resetForm()
        fetchProofs()
      }
      reader.readAsDataURL(selectedFile)
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Upload failed',
        variant: 'destructive'
      })
    } finally {
      setUploading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      paymentId: '',
      paymentPurpose: '',
      amount: '',
      proofType: 'bank_transfer',
      bankName: '',
      accountNumber: '',
      accountName: '',
      transactionRef: '',
      paymentDate: ''
    })
    setSelectedFile(null)
    setFilePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handlePaymentSelect = (paymentId: string) => {
    const payment = pendingPayments.find(p => p.id === paymentId)
    if (payment) {
      setFormData(prev => ({
        ...prev,
        paymentId: payment.id,
        paymentPurpose: payment.purpose,
        amount: payment.amount.toString()
      }))
    }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Upload Button */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold dark:text-white">Payment Proofs</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Upload proof of your payments for verification</p>
        </div>
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Upload className="w-4 h-4 mr-2" />
              Upload Proof
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Upload Payment Proof</DialogTitle>
              <DialogDescription>
                Upload a screenshot or document showing your payment
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              {/* Select from pending payments */}
              {pendingPayments.length > 0 && (
                <div className="space-y-2">
                  <Label>Link to Payment (Optional)</Label>
                  <Select onValueChange={handlePaymentSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a pending payment" />
                    </SelectTrigger>
                    <SelectContent>
                      {pendingPayments.map(payment => (
                        <SelectItem key={payment.id} value={payment.id}>
                          {payment.purpose} - ₦{payment.amount.toLocaleString()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Payment Purpose */}
              <div className="space-y-2">
                <Label>Payment Purpose *</Label>
                <Input
                  value={formData.paymentPurpose}
                  onChange={(e) => setFormData(prev => ({ ...prev, paymentPurpose: e.target.value }))}
                  placeholder="e.g., Tuition Fee, Acceptance Fee"
                />
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label>Amount (₦) *</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="Enter amount"
                />
              </div>

              {/* Proof Type */}
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select
                  value={formData.proofType}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, proofType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="pos">POS Payment</SelectItem>
                    <SelectItem value="online">Online Payment</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Bank Details */}
              {formData.proofType === 'bank_transfer' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bank Name</Label>
                    <Input
                      value={formData.bankName}
                      onChange={(e) => setFormData(prev => ({ ...prev, bankName: e.target.value }))}
                      placeholder="e.g., First Bank"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Transaction Reference</Label>
                    <Input
                      value={formData.transactionRef}
                      onChange={(e) => setFormData(prev => ({ ...prev, transactionRef: e.target.value }))}
                      placeholder="Transaction ref number"
                    />
                  </div>
                </div>
              )}

              {/* Payment Date */}
              <div className="space-y-2">
                <Label>Payment Date</Label>
                <Input
                  type="date"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, paymentDate: e.target.value }))}
                />
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <Label>Upload Proof *</Label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {selectedFile ? selectedFile.name : 'Select File'}
                  </Button>
                  <p className="text-xs text-center text-gray-500 mt-2">
                    Accepted: JPEG, PNG, GIF, PDF (Max 5MB)
                  </p>
                </div>

                {/* File Preview */}
                {filePreview && (
                  <div className="mt-4">
                    <img
                      src={filePreview}
                      alt="Preview"
                      className="max-h-48 rounded-lg mx-auto border dark:border-gray-700"
                    />
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Proof
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Proofs List */}
      {proofs.length === 0 ? (
        <Card className="bg-gray-50 dark:bg-gray-800 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <CreditCard className="w-12 h-12 text-gray-400 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 text-center">
              No payment proofs uploaded yet.<br />
              Click the button above to upload your first proof.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {proofs.map((proof) => (
            <Card key={proof.id} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  {/* Preview Image */}
                  <div className="w-full md:w-48 h-32 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    {proof.proofUrl ? (
                      proof.proofUrl.startsWith('data:image') || proof.proofUrl.startsWith('http') ? (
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
                        <FileText className="w-10 h-10 text-gray-400" />
                      )
                    ) : (
                      <ImageIcon className="w-10 h-10 text-gray-400" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold dark:text-white">{proof.paymentPurpose}</h4>
                        <p className="text-lg font-bold text-green-600">₦{proof.amount.toLocaleString()}</p>
                      </div>
                      {getStatusBadge(proof.status)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-gray-600 dark:text-gray-400 mt-2">
                      <div className="flex items-center gap-1">
                        <Building2 className="w-3 h-3" />
                        {proof.bankName || 'N/A'}
                      </div>
                      <div className="flex items-center gap-1">
                        <CreditCard className="w-3 h-3" />
                        {getProofTypeLabel(proof.proofType)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {proof.paymentDate ? new Date(proof.paymentDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>

                    {proof.status === 'rejected' && proof.rejectionReason && (
                      <Alert className="mt-3 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800">
                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                        <AlertDescription className="text-red-700 dark:text-red-300 text-sm">
                          <strong>Rejection Reason:</strong> {proof.rejectionReason}
                        </AlertDescription>
                      </Alert>
                    )}

                    {proof.status === 'approved' && proof.adminNotes && (
                      <Alert className="mt-3 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800">
                        <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                        <AlertDescription className="text-green-700 dark:text-green-300 text-sm">
                          <strong>Note:</strong> {proof.adminNotes}
                        </AlertDescription>
                      </Alert>
                    )}

                    <p className="text-xs text-gray-500 mt-2">
                      Uploaded: {new Date(proof.uploadedAt).toLocaleString()}
                    </p>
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
            <DialogTitle>Payment Proof Preview</DialogTitle>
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
    </div>
  )
}
