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
  Plus,
  Search,
  Filter,
  RefreshCw,
  Loader2,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  CreditCard
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface FeeStructure {
  id: string
  programType: string | null
  feeName: string
  feeType: string
  amount: number
  session: string | null
  semester: string | null
  level: string | null
  isMandatory: boolean
  isRecurring: boolean
  dueDate: string | null
  lateFee: number
  isActive: boolean
  description: string | null
  _count?: {
    studentFees: number
  }
}

interface FeeStats {
  totalFees: number
  activeFees: number
  totalPotential: number
  byProgram: Record<string, number>
}

export default function FeeManagement() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([])
  const [filteredFees, setFilteredFees] = useState<FeeStructure[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [selectedFee, setSelectedFee] = useState<FeeStructure | null>(null)
  const [submitting, setSubmitting] = useState(false)
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterProgram, setFilterProgram] = useState('all')
  const [filterFeeType, setFilterFeeType] = useState('all')

  // Form state
  const [formData, setFormData] = useState({
    programType: '',
    feeName: '',
    feeType: '',
    amount: '',
    session: '',
    semester: '',
    level: '',
    isMandatory: true,
    isRecurring: false,
    dueDate: '',
    lateFee: '0',
    description: ''
  })

  useEffect(() => {
    fetchFeeStructures()
  }, [])

  useEffect(() => {
    filterFees()
  }, [feeStructures, searchTerm, filterProgram, filterFeeType])

  const fetchFeeStructures = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/fee-structures')
      const data = await response.json()

      if (response.ok) {
        setFeeStructures(data.feeStructures || [])
      } else {
        throw new Error(data.error || 'Failed to fetch fee structures')
      }
    } catch (error) {
      console.error('Failed to fetch fee structures:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch fee structures',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const filterFees = () => {
    let filtered = [...feeStructures]

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(fee =>
        fee.feeName.toLowerCase().includes(term) ||
        fee.feeType.toLowerCase().includes(term)
      )
    }

    // Program filter
    if (filterProgram !== 'all') {
      filtered = filtered.filter(fee => 
        fee.programType === filterProgram || (filterProgram === 'general' && !fee.programType)
      )
    }

    // Fee type filter
    if (filterFeeType !== 'all') {
      filtered = filtered.filter(fee => fee.feeType === filterFeeType)
    }

    setFilteredFees(filtered)
  }

  const handleAddFee = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.feeName || !formData.feeType || !formData.amount) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/fee-structures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programType: formData.programType || null,
          feeName: formData.feeName,
          feeType: formData.feeType,
          amount: formData.amount,
          session: formData.session || null,
          semester: formData.semester || null,
          level: formData.level || null,
          isMandatory: formData.isMandatory,
          isRecurring: formData.isRecurring,
          dueDate: formData.dueDate || null,
          lateFee: formData.lateFee,
          description: formData.description || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create fee structure')
      }

      toast({
        title: 'Success',
        description: 'Fee structure created successfully'
      })
      setShowAddDialog(false)
      resetForm()
      fetchFeeStructures()
    } catch (error) {
      console.error('Failed to create fee structure:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create fee structure',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditFee = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedFee || !formData.feeName || !formData.feeType || !formData.amount) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive'
      })
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/fee-structures', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedFee.id,
          programType: formData.programType || null,
          feeName: formData.feeName,
          feeType: formData.feeType,
          amount: formData.amount,
          session: formData.session || null,
          semester: formData.semester || null,
          level: formData.level || null,
          isMandatory: formData.isMandatory,
          isRecurring: formData.isRecurring,
          dueDate: formData.dueDate || null,
          lateFee: formData.lateFee,
          description: formData.description || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update fee structure')
      }

      toast({
        title: 'Success',
        description: 'Fee structure updated successfully'
      })
      setShowEditDialog(false)
      resetForm()
      fetchFeeStructures()
    } catch (error) {
      console.error('Failed to update fee structure:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update fee structure',
        variant: 'destructive'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteFee = async (feeId: string, feeName: string) => {
    if (!confirm(`Are you sure you want to delete "${feeName}"?`)) {
      return
    }

    try {
      const response = await fetch(`/api/fee-structures?id=${feeId}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete fee structure')
      }

      toast({
        title: 'Success',
        description: data.deactivated 
          ? 'Fee structure deactivated (has associated student fees)'
          : 'Fee structure deleted successfully'
      })
      fetchFeeStructures()
    } catch (error) {
      console.error('Failed to delete fee structure:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete fee structure',
        variant: 'destructive'
      })
    }
  }

  const openEditDialog = (fee: FeeStructure) => {
    setSelectedFee(fee)
    setFormData({
      programType: fee.programType || '',
      feeName: fee.feeName,
      feeType: fee.feeType,
      amount: fee.amount.toString(),
      session: fee.session || '',
      semester: fee.semester || '',
      level: fee.level || '',
      isMandatory: fee.isMandatory,
      isRecurring: fee.isRecurring,
      dueDate: fee.dueDate ? fee.dueDate.split('T')[0] : '',
      lateFee: fee.lateFee.toString(),
      description: fee.description || ''
    })
    setShowEditDialog(true)
  }

  const resetForm = () => {
    setFormData({
      programType: '',
      feeName: '',
      feeType: '',
      amount: '',
      session: '',
      semester: '',
      level: '',
      isMandatory: true,
      isRecurring: false,
      dueDate: '',
      lateFee: '0',
      description: ''
    })
    setSelectedFee(null)
  }

  const getProgramBadge = (programType: string | null) => {
    if (!programType) {
      return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">All Programs</Badge>
    }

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

  const getFeeTypeBadge = (feeType: string) => {
    const colors: Record<string, string> = {
      'application': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'tuition': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'acceptance': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'registration': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'library': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      'lab': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      'exam': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300'
    }

    return (
      <Badge className={colors[feeType] || 'bg-gray-100 text-gray-800'}>
        {feeType.charAt(0).toUpperCase() + feeType.slice(1)}
      </Badge>
    )
  }

  // Calculate stats
  const stats = {
    total: feeStructures.length,
    active: feeStructures.filter(f => f.isActive).length,
    totalPotential: feeStructures.filter(f => f.isActive).reduce((sum, f) => sum + f.amount, 0)
  }

  // Get unique fee types for filter
  const uniqueFeeTypes = [...new Set(feeStructures.map(f => f.feeType))]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading fee structures...</span>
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
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Fees</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">{stats.total}</p>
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
                <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-400">{stats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Potential Revenue</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-400">
                  ₦{stats.totalPotential.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Assignments</p>
                <p className="text-xl font-bold text-orange-700 dark:text-orange-400">
                  {feeStructures.reduce((sum, f) => sum + (f._count?.studentFees || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="dark:text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Fee Structures
              </CardTitle>
              <CardDescription className="dark:text-gray-400">
                Manage program-specific fee configurations
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={fetchFeeStructures} className="dark:border-gray-600 dark:text-gray-300">
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button 
                className="bg-green-700 hover:bg-green-800"
                onClick={() => {
                  resetForm()
                  setShowAddDialog(true)
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Fee
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by fee name or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterProgram} onValueChange={setFilterProgram}>
                <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
                  <SelectValue placeholder="Program" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Programs</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="NCE">NCE</SelectItem>
                  <SelectItem value="DIPLOMA">Diploma</SelectItem>
                  <SelectItem value="B_ED">B.Ed</SelectItem>
                  <SelectItem value="B_SC">B.Sc</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterFeeType} onValueChange={setFilterFeeType}>
                <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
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

          {/* Fee Structures Table */}
          {filteredFees.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <DollarSign className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No fee structures found</p>
              <p className="text-sm mt-2">Click "Add Fee" to create a new fee structure</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Fee Name</TableHead>
                    <TableHead className="dark:text-gray-300">Program</TableHead>
                    <TableHead className="dark:text-gray-300">Type</TableHead>
                    <TableHead className="dark:text-gray-300 text-right">Amount</TableHead>
                    <TableHead className="dark:text-gray-300">Session</TableHead>
                    <TableHead className="dark:text-gray-300">Level</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFees.map((fee) => (
                    <TableRow key={fee.id} className="border-gray-200 dark:border-gray-700">
                      <TableCell>
                        <div>
                          <p className="font-medium dark:text-white">{fee.feeName}</p>
                          {fee.isMandatory && (
                            <span className="text-xs text-red-600 dark:text-red-400">*Required</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getProgramBadge(fee.programType)}</TableCell>
                      <TableCell>{getFeeTypeBadge(fee.feeType)}</TableCell>
                      <TableCell className="text-right font-medium dark:text-white">
                        ₦{fee.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="dark:text-gray-300">
                        <div>
                          <p>{fee.session || 'All Sessions'}</p>
                          {fee.semester && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">{fee.semester}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="dark:text-gray-300">
                        {fee.level || 'All Levels'}
                      </TableCell>
                      <TableCell>
                        {fee.isActive ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                            Active
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                            Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(fee)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDeleteFee(fee.id, fee.feeName)}
                              className="text-red-600"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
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

      {/* Add Fee Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Add New Fee Structure</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Create a new fee structure for student assessment
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddFee} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Fee Name *</Label>
                <Input
                  value={formData.feeName}
                  onChange={(e) => setFormData({ ...formData, feeName: e.target.value })}
                  placeholder="e.g., Application Fee"
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Fee Type *</Label>
                <Select value={formData.feeType} onValueChange={(v) => setFormData({ ...formData, feeType: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="application">Application</SelectItem>
                    <SelectItem value="tuition">Tuition</SelectItem>
                    <SelectItem value="acceptance">Acceptance</SelectItem>
                    <SelectItem value="registration">Registration</SelectItem>
                    <SelectItem value="library">Library</SelectItem>
                    <SelectItem value="lab">Laboratory</SelectItem>
                    <SelectItem value="exam">Examination</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Amount (₦) *</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Program</Label>
                <Select value={formData.programType} onValueChange={(v) => setFormData({ ...formData, programType: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue placeholder="All Programs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Programs</SelectItem>
                    <SelectItem value="NCE">NCE</SelectItem>
                    <SelectItem value="DIPLOMA">Diploma</SelectItem>
                    <SelectItem value="B_ED">B.Ed</SelectItem>
                    <SelectItem value="B_SC">B.Sc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Session</Label>
                <Input
                  value={formData.session}
                  onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                  placeholder="e.g., 2024/2025 (leave empty for all)"
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Semester</Label>
                <Select value={formData.semester} onValueChange={(v) => setFormData({ ...formData, semester: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue placeholder="Both Semesters" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Both Semesters</SelectItem>
                    <SelectItem value="1st Semester">1st Semester</SelectItem>
                    <SelectItem value="2nd Semester">2nd Semester</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Level</Label>
                <Input
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  placeholder="e.g., NCE I, 100L (leave empty for all)"
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Late Fee (₦)</Label>
                <Input
                  type="number"
                  value={formData.lateFee}
                  onChange={(e) => setFormData({ ...formData, lateFee: e.target.value })}
                  placeholder="0.00"
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isMandatory}
                  onChange={(e) => setFormData({ ...formData, isMandatory: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm dark:text-gray-200">Mandatory Fee</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isRecurring}
                  onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm dark:text-gray-200">Recurring (Every Semester)</span>
              </label>
            </div>
            <div className="space-y-2">
              <Label className="dark:text-gray-200">Description</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
                className="dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)} className="dark:border-gray-600">
                Cancel
              </Button>
              <Button type="submit" className="bg-green-700 hover:bg-green-800" disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Create Fee
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Fee Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Edit Fee Structure</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Update fee structure details
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditFee} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Fee Name *</Label>
                <Input
                  value={formData.feeName}
                  onChange={(e) => setFormData({ ...formData, feeName: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Fee Type *</Label>
                <Select value={formData.feeType} onValueChange={(v) => setFormData({ ...formData, feeType: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="application">Application</SelectItem>
                    <SelectItem value="tuition">Tuition</SelectItem>
                    <SelectItem value="acceptance">Acceptance</SelectItem>
                    <SelectItem value="registration">Registration</SelectItem>
                    <SelectItem value="library">Library</SelectItem>
                    <SelectItem value="lab">Laboratory</SelectItem>
                    <SelectItem value="exam">Examination</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Amount (₦) *</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Program</Label>
                <Select value={formData.programType} onValueChange={(v) => setFormData({ ...formData, programType: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue placeholder="All Programs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Programs</SelectItem>
                    <SelectItem value="NCE">NCE</SelectItem>
                    <SelectItem value="DIPLOMA">Diploma</SelectItem>
                    <SelectItem value="B_ED">B.Ed</SelectItem>
                    <SelectItem value="B_SC">B.Sc</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Session</Label>
                <Input
                  value={formData.session}
                  onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Semester</Label>
                <Select value={formData.semester} onValueChange={(v) => setFormData({ ...formData, semester: v })}>
                  <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                    <SelectValue placeholder="Both Semesters" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Both Semesters</SelectItem>
                    <SelectItem value="1st Semester">1st Semester</SelectItem>
                    <SelectItem value="2nd Semester">2nd Semester</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="dark:text-gray-200">Late Fee (₦)</Label>
                <Input
                  type="number"
                  value={formData.lateFee}
                  onChange={(e) => setFormData({ ...formData, lateFee: e.target.value })}
                  className="dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isMandatory}
                  onChange={(e) => setFormData({ ...formData, isMandatory: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm dark:text-gray-200">Mandatory Fee</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isRecurring}
                  onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span className="text-sm dark:text-gray-200">Recurring</span>
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)} className="dark:border-gray-600">
                Cancel
              </Button>
              <Button type="submit" className="bg-green-700 hover:bg-green-800" disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Update Fee
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
