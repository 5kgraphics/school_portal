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
  Video,
  Link2,
  Upload,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
  Search,
  RefreshCw,
  Trash2,
  Edit,
  Download,
  File,
  Music,
  BookOpen,
  Folder,
  HardDrive,
  ExternalLink
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface CourseMaterial {
  id: string
  title: string
  description: string | null
  materialType: string
  fileUrl: string | null
  fileName: string | null
  fileSize: number | null
  externalUrl: string | null
  weekNumber: number | null
  topic: string | null
  status: string
  isPublished: boolean
  downloadCount: number
  createdAt: string
  course: {
    id: string
    code: string
    title: string
    creditUnit: number
    programType: string | null
    level: string
    semester: string
  }
}

interface Statistics {
  total: number
  active: number
  documents: number
  videos: number
  links: number
  totalDownloads: number
}

export default function CourseMaterialsManager() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [materials, setMaterials] = useState<CourseMaterial[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<CourseMaterial | null>(null)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  // Upload form
  const [uploadForm, setUploadForm] = useState({
    courseId: '',
    title: '',
    description: '',
    materialType: 'document',
    fileUrl: '',
    fileName: '',
    externalUrl: '',
    weekNumber: '',
    topic: ''
  })

  // Edit form
  const [editForm, setEditForm] = useState({
    id: '',
    title: '',
    description: '',
    materialType: 'document',
    weekNumber: '',
    topic: '',
    status: 'active',
    isPublished: true
  })

  // Available courses for dropdown
  const [courses, setCourses] = useState<Array<{ id: string; code: string; title: string }>>([])

  useEffect(() => {
    fetchMaterials()
    fetchCourses()
  }, [typeFilter])

  const fetchMaterials = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (typeFilter !== 'all') params.append('materialType', typeFilter)

      const response = await fetch(`/api/course-materials?${params.toString()}`)
      const data = await response.json()
      
      if (response.ok) {
        setMaterials(data.materials || [])
        setStatistics(data.statistics)
      }
    } catch (error) {
      console.error('Failed to fetch materials:', error)
      toast({
        title: 'Error',
        description: 'Failed to fetch course materials',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses')
      const data = await response.json()
      if (response.ok) {
        setCourses(data.courses || [])
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!uploadForm.courseId || !uploadForm.title) {
      toast({
        title: 'Error',
        description: 'Please select a course and enter a title',
        variant: 'destructive'
      })
      return
    }

    setUploading(true)
    try {
      const response = await fetch('/api/course-materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...uploadForm,
          weekNumber: uploadForm.weekNumber ? parseInt(uploadForm.weekNumber) : null,
          uploadedBy: 'admin',
          uploaderName: 'Administrator'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload material')
      }

      toast({
        title: 'Success',
        description: 'Course material uploaded successfully'
      })
      setShowUploadDialog(false)
      resetUploadForm()
      fetchMaterials()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to upload material',
        variant: 'destructive'
      })
    } finally {
      setUploading(false)
    }
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    setUploading(true)
    try {
      const response = await fetch('/api/course-materials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialId: editForm.id,
          title: editForm.title,
          description: editForm.description,
          materialType: editForm.materialType,
          weekNumber: editForm.weekNumber ? parseInt(editForm.weekNumber) : null,
          topic: editForm.topic,
          status: editForm.status,
          isPublished: editForm.isPublished
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update material')
      }

      toast({
        title: 'Success',
        description: 'Course material updated successfully'
      })
      setShowEditDialog(false)
      fetchMaterials()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update material',
        variant: 'destructive'
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (materialId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) {
      return
    }

    setDeleting(materialId)
    try {
      const response = await fetch(`/api/course-materials?materialId=${materialId}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete material')
      }

      toast({
        title: 'Success',
        description: 'Course material deleted successfully'
      })
      fetchMaterials()
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete material',
        variant: 'destructive'
      })
    } finally {
      setDeleting(null)
    }
  }

  const resetUploadForm = () => {
    setUploadForm({
      courseId: '',
      title: '',
      description: '',
      materialType: 'document',
      fileUrl: '',
      fileName: '',
      externalUrl: '',
      weekNumber: '',
      topic: ''
    })
  }

  const openEditDialog = (material: CourseMaterial) => {
    setEditForm({
      id: material.id,
      title: material.title,
      description: material.description || '',
      materialType: material.materialType,
      weekNumber: material.weekNumber?.toString() || '',
      topic: material.topic || '',
      status: material.status,
      isPublished: material.isPublished
    })
    setShowEditDialog(true)
  }

  const openViewDialog = (material: CourseMaterial) => {
    setSelectedMaterial(material)
    setShowViewDialog(true)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'document': return <FileText className="w-4 h-4" />
      case 'video': return <Video className="w-4 h-4" />
      case 'audio': return <Music className="w-4 h-4" />
      case 'link': return <Link2 className="w-4 h-4" />
      default: return <File className="w-4 h-4" />
    }
  }

  const getTypeBadge = (type: string) => {
    const styles = {
      document: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      video: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      audio: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      link: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      other: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
    return <Badge className={styles[type as keyof typeof styles] || styles.other}>{getTypeIcon(type)}<span className="ml-1 capitalize">{type}</span></Badge>
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return 'N/A'
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const filteredMaterials = materials.filter(material => {
    const matchesSearch = 
      material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.course.title.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <Folder className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                <p className="text-lg font-bold text-blue-700 dark:text-blue-400">{statistics?.total || 0}</p>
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
                <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
                <p className="text-lg font-bold text-green-700 dark:text-green-400">{statistics?.active || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-gray-800 dark:to-indigo-900/30 border-indigo-200 dark:border-indigo-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-200 dark:bg-indigo-800 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-indigo-700 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Documents</p>
                <p className="text-lg font-bold text-indigo-700 dark:text-indigo-400">{statistics?.documents || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-800 dark:to-red-900/30 border-red-200 dark:border-red-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-red-200 dark:bg-red-800 rounded-lg flex items-center justify-center">
                <Video className="w-4 h-4 text-red-700 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Videos</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-400">{statistics?.videos || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-gray-800 dark:to-emerald-900/30 border-emerald-200 dark:border-emerald-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-200 dark:bg-emerald-800 rounded-lg flex items-center justify-center">
                <Link2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Links</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{statistics?.links || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <Download className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Downloads</p>
                <p className="text-lg font-bold text-purple-700 dark:text-purple-400">{statistics?.totalDownloads || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by title, course code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 dark:bg-gray-800 dark:border-gray-700"
          />
        </div>
        <div className="flex gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40 dark:bg-gray-800 dark:border-gray-700">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="document">Documents</SelectItem>
              <SelectItem value="video">Videos</SelectItem>
              <SelectItem value="audio">Audio</SelectItem>
              <SelectItem value="link">Links</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={fetchMaterials} variant="outline" className="dark:border-gray-700">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={() => setShowUploadDialog(true)} 
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Material
          </Button>
        </div>
      </div>

      {/* Materials Table */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">Course Materials</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Manage learning resources for courses
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No course materials found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="dark:border-gray-700">
                    <TableHead className="dark:text-gray-300">Title</TableHead>
                    <TableHead className="dark:text-gray-300">Course</TableHead>
                    <TableHead className="dark:text-gray-300">Type</TableHead>
                    <TableHead className="dark:text-gray-300">Week</TableHead>
                    <TableHead className="dark:text-gray-300">Status</TableHead>
                    <TableHead className="dark:text-gray-300">Downloads</TableHead>
                    <TableHead className="dark:text-gray-300">Date</TableHead>
                    <TableHead className="dark:text-gray-300">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMaterials.map((material) => (
                    <TableRow key={material.id} className="dark:border-gray-700">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTypeIcon(material.materialType)}
                          <div>
                            <p className="font-medium dark:text-white">{material.title}</p>
                            {material.topic && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">{material.topic}</p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-mono text-sm dark:text-gray-300">{material.course.code}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{material.course.title}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(material.materialType)}</TableCell>
                      <TableCell className="dark:text-gray-300">
                        {material.weekNumber ? `Week ${material.weekNumber}` : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className={
                          material.status === 'active' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        }>
                          {material.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="dark:text-gray-300">{material.downloadCount}</TableCell>
                      <TableCell className="text-sm dark:text-gray-300">
                        {new Date(material.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openViewDialog(material)}
                            className="dark:border-gray-600"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditDialog(material)}
                            className="dark:border-gray-600"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(material.id, material.title)}
                            disabled={deleting === material.id}
                            className="text-red-600 hover:text-red-700 dark:border-gray-600"
                          >
                            {deleting === material.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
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

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Course Material</DialogTitle>
            <DialogDescription>
              Add learning resources for students
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="space-y-2">
              <Label>Course *</Label>
              <Select value={uploadForm.courseId} onValueChange={(v) => setUploadForm({ ...uploadForm, courseId: v })}>
                <SelectTrigger className="dark:bg-gray-800 dark:border-gray-700">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent className="dark:bg-gray-800">
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.code} - {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                value={uploadForm.title}
                onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                placeholder="Material title"
                className="dark:bg-gray-800 dark:border-gray-700"
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={uploadForm.description}
                onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                placeholder="Brief description of the material"
                rows={2}
                className="dark:bg-gray-800 dark:border-gray-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={uploadForm.materialType} onValueChange={(v) => setUploadForm({ ...uploadForm, materialType: v })}>
                  <SelectTrigger className="dark:bg-gray-800 dark:border-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-gray-800">
                    <SelectItem value="document">Document</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                    <SelectItem value="link">External Link</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Week Number</Label>
                <Input
                  type="number"
                  value={uploadForm.weekNumber}
                  onChange={(e) => setUploadForm({ ...uploadForm, weekNumber: e.target.value })}
                  placeholder="e.g., 1"
                  className="dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
            </div>

            {uploadForm.materialType === 'link' ? (
              <div className="space-y-2">
                <Label>External URL *</Label>
                <Input
                  value={uploadForm.externalUrl}
                  onChange={(e) => setUploadForm({ ...uploadForm, externalUrl: e.target.value })}
                  placeholder="https://..."
                  className="dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>File URL</Label>
                  <Input
                    value={uploadForm.fileUrl}
                    onChange={(e) => setUploadForm({ ...uploadForm, fileUrl: e.target.value })}
                    placeholder="URL to the file"
                    className="dark:bg-gray-800 dark:border-gray-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>File Name</Label>
                    <Input
                      value={uploadForm.fileName}
                      onChange={(e) => setUploadForm({ ...uploadForm, fileName: e.target.value })}
                      placeholder="e.g., lecture1.pdf"
                      className="dark:bg-gray-800 dark:border-gray-700"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Topic</Label>
              <Input
                value={uploadForm.topic}
                onChange={(e) => setUploadForm({ ...uploadForm, topic: e.target.value })}
                placeholder="Topic title (optional)"
                className="dark:bg-gray-800 dark:border-gray-700"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowUploadDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={uploading} className="bg-blue-600 hover:bg-blue-700">
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Material</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="dark:bg-gray-800 dark:border-gray-700"
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={2}
                className="dark:bg-gray-800 dark:border-gray-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={editForm.materialType} onValueChange={(v) => setEditForm({ ...editForm, materialType: v })}>
                  <SelectTrigger className="dark:bg-gray-800 dark:border-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-gray-800">
                    <SelectItem value="document">Document</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                    <SelectItem value="link">Link</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                  <SelectTrigger className="dark:bg-gray-800 dark:border-gray-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-gray-800">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Week</Label>
                <Input
                  type="number"
                  value={editForm.weekNumber}
                  onChange={(e) => setEditForm({ ...editForm, weekNumber: e.target.value })}
                  className="dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Topic</Label>
                <Input
                  value={editForm.topic}
                  onChange={(e) => setEditForm({ ...editForm, topic: e.target.value })}
                  className="dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={uploading} className="bg-blue-600 hover:bg-blue-700">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Material Details</DialogTitle>
          </DialogHeader>
          
          {selectedMaterial && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                {getTypeIcon(selectedMaterial.materialType)}
                <div className="flex-1">
                  <h3 className="font-semibold dark:text-white">{selectedMaterial.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedMaterial.course.code} - {selectedMaterial.course.title}
                  </p>
                </div>
                {getTypeBadge(selectedMaterial.materialType)}
              </div>

              {selectedMaterial.description && (
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Description</p>
                  <p className="dark:text-white">{selectedMaterial.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Week</p>
                  <p className="font-medium dark:text-white">{selectedMaterial.weekNumber || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Topic</p>
                  <p className="font-medium dark:text-white">{selectedMaterial.topic || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">File Size</p>
                  <p className="font-medium dark:text-white">{formatFileSize(selectedMaterial.fileSize)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Downloads</p>
                  <p className="font-medium dark:text-white">{selectedMaterial.downloadCount}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                  <Badge className={
                    selectedMaterial.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }>
                    {selectedMaterial.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Published</p>
                  <Badge className={selectedMaterial.isPublished ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                    {selectedMaterial.isPublished ? 'Yes' : 'No'}
                  </Badge>
                </div>
              </div>

              {(selectedMaterial.fileUrl || selectedMaterial.externalUrl) && (
                <Button 
                  className="w-full" 
                  onClick={() => {
                    const url = selectedMaterial.externalUrl || selectedMaterial.fileUrl
                    if (url) window.open(url, '_blank')
                  }}
                >
                  {selectedMaterial.materialType === 'link' ? (
                    <>
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open Link
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </>
                  )}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
