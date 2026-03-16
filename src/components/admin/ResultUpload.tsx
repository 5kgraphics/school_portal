'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Upload,
  FileSpreadsheet,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  History,
  FileText
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { NIGERIAN_SEMESTERS, NCE_LEVELS } from '@/lib/auth'

interface UploadResult {
  id: string
  fileName: string
  uploadedBy: string
  uploaderName: string
  session: string
  semester: string
  level: string
  totalRecords: number
  successCount: number
  errorCount: number
  status: string
  errors: string | null
  uploadedAt: string
  completedAt: string | null
}

interface ResultUploadProps {
  adminId: string
  adminName: string
}

export function ResultUpload({ adminId, adminName }: ResultUploadProps) {
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [history, setHistory] = useState<UploadResult[]>([])
  const [selectedSession, setSelectedSession] = useState('2024/2025')
  const [selectedSemester, setSelectedSemester] = useState('1st Semester')
  const [selectedLevel, setSelectedLevel] = useState('NCE I')
  const [lastUploadResult, setLastUploadResult] = useState<any>(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    setLoadingHistory(true)
    try {
      const response = await fetch('/api/results/upload')
      const data = await response.json()
      setHistory(data.batches || [])
    } catch (error) {
      console.error('Failed to fetch history:', error)
    } finally {
      setLoadingHistory(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
      'application/vnd.ms-excel', // xls
      'text/csv' // csv
    ]
    
    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
      toast({ 
        title: 'Invalid File', 
        description: 'Please upload an Excel (.xlsx, .xls) or CSV file', 
        variant: 'destructive' 
      })
      return
    }

    setUploading(true)
    setLastUploadResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('session', selectedSession)
      formData.append('semester', selectedSemester)
      formData.append('level', selectedLevel)
      formData.append('adminId', adminId)
      formData.append('adminName', adminName)

      const response = await fetch('/api/results/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      setLastUploadResult(data.batch)
      
      if (data.batch.errorCount === 0) {
        toast({ 
          title: 'Upload Successful!', 
          description: `${data.batch.successCount} results uploaded successfully` 
        })
      } else {
        toast({ 
          title: 'Upload Completed with Errors', 
          description: `${data.batch.successCount} successful, ${data.batch.errorCount} failed`,
          variant: 'destructive'
        })
      }

      fetchHistory()
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      toast({ 
        title: 'Upload Failed', 
        description: error instanceof Error ? error.message : 'Failed to upload results', 
        variant: 'destructive' 
      })
    } finally {
      setUploading(false)
    }
  }

  const downloadTemplate = () => {
    const headers = ['Student ID', 'Course Code', 'Course Title', 'Credit Unit', 'Score']
    const sampleData = [
      ['NCE/2024/00001', 'EDU101', 'Introduction to Education', '3', '75'],
      ['NCE/2024/00001', 'EDU102', 'Educational Psychology', '2', '68'],
      ['NCE/2024/00002', 'EDU101', 'Introduction to Education', '3', '82']
    ]

    const csvContent = [
      headers.join(','),
      ...sampleData.map(row => row.join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'result_upload_template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)

    toast({ title: 'Template Downloaded', description: 'Use this template to prepare your results file' })
  }

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <Alert>
        <FileSpreadsheet className="w-4 h-4" />
        <AlertDescription>
          <strong>Instructions:</strong> Upload student results in Excel (.xlsx, .xls) or CSV format.
          The file must contain columns: <strong>Student ID</strong> (Matric/Application Number), 
          <strong>Course Code</strong>, <strong>Course Title</strong>, <strong>Credit Unit</strong>, 
          and <strong>Score</strong> (0-100).
        </AlertDescription>
      </Alert>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload Results
          </CardTitle>
          <CardDescription>
            Select the academic session, semester, and level before uploading
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Session</Label>
              <Input
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                placeholder="e.g., 2024/2025"
              />
            </div>
            <div className="space-y-2">
              <Label>Semester</Label>
              <Select value={selectedSemester} onValueChange={setSelectedSemester}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NIGERIAN_SEMESTERS.map((sem) => (
                    <SelectItem key={sem.value} value={sem.value}>{sem.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Level</Label>
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {NCE_LEVELS.map((level) => (
                    <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="block">
                <Button 
                  asChild 
                  disabled={uploading}
                  className="w-full bg-green-700 hover:bg-green-800"
                >
                  <span>
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Select File to Upload
                      </>
                    )}
                  </span>
                </Button>
              </label>
            </div>
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
          </div>

          {/* Upload Result */}
          {lastUploadResult && (
            <div className={`p-4 rounded-lg ${
              lastUploadResult.errorCount === 0 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-yellow-50 border border-yellow-200'
            }`}>
              <h4 className="font-medium flex items-center gap-2 mb-2">
                {lastUploadResult.errorCount === 0 ? (
                  <><CheckCircle className="w-4 h-4 text-green-600" /> Upload Successful</>
                ) : (
                  <><AlertCircle className="w-4 h-4 text-yellow-600" /> Upload Completed with Errors</>
                )}
              </h4>
              <div className="grid grid-cols-3 gap-4 text-sm mb-2">
                <div>
                  <span className="text-gray-500">Total Records:</span>
                  <span className="ml-2 font-medium">{lastUploadResult.totalRecords}</span>
                </div>
                <div>
                  <span className="text-gray-500">Successful:</span>
                  <span className="ml-2 font-medium text-green-600">{lastUploadResult.successCount}</span>
                </div>
                <div>
                  <span className="text-gray-500">Errors:</span>
                  <span className="ml-2 font-medium text-red-600">{lastUploadResult.errorCount}</span>
                </div>
              </div>
              
              {lastUploadResult.errors && lastUploadResult.errors.length > 0 && (
                <div className="mt-3 p-3 bg-white rounded border max-h-40 overflow-y-auto">
                  <p className="text-sm font-medium mb-1">Errors:</p>
                  <ul className="text-xs text-red-600 space-y-1">
                    {lastUploadResult.errors.slice(0, 10).map((err: string, i: number) => (
                      <li key={i}>{err}</li>
                    ))}
                    {lastUploadResult.errors.length > 10 && (
                      <li>...and {lastUploadResult.errors.length - 10} more errors</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Upload History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-green-700" />
            </div>
          ) : history.length === 0 ? (
            <Alert>
              <FileText className="w-4 h-4" />
              <AlertDescription>No upload history found</AlertDescription>
            </Alert>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>File</TableHead>
                    <TableHead>Session/Semester</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Uploaded By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((batch) => (
                    <TableRow key={batch.id}>
                      <TableCell className="text-sm">
                        {new Date(batch.uploadedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4 text-green-600" />
                          <span className="truncate max-w-[200px]">{batch.fileName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{batch.session} - {batch.semester}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{batch.level}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <span className="text-green-600">{batch.successCount}</span>
                          {batch.errorCount > 0 && (
                            <span className="text-red-600"> / {batch.errorCount} errors</span>
                          )}
                          <span className="text-gray-400 ml-1">({batch.totalRecords})</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {batch.status === 'completed' ? (
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />Completed
                          </Badge>
                        ) : batch.status === 'processing' ? (
                          <Badge className="bg-blue-100 text-blue-800">
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />Processing
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-800">
                            <XCircle className="w-3 h-3 mr-1" />Failed
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">{batch.uploaderName}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
