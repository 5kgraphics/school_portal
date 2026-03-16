'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  FileText,
  Video,
  Link2,
  Download,
  Loader2,
  Search,
  BookOpen,
  File,
  Music,
  ExternalLink,
  Folder,
  Calendar,
  User,
  Clock
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Material {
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
  downloadCount: number
  createdAt: string
  course: {
    id: string
    code: string
    title: string
  }
}

interface MaterialsByCourse {
  course: {
    id: string
    code: string
    title: string
    creditUnit: number
  }
  materials: Material[]
}

interface StudentMaterialsProps {
  studentId: string
  studentStatus: string
}

export default function StudentMaterials({ studentId, studentStatus }: StudentMaterialsProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [materialsByCourse, setMaterialsByCourse] = useState<MaterialsByCourse[]>([])
  const [allMaterials, setAllMaterials] = useState<Material[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)

  useEffect(() => {
    fetchMaterials()
  }, [studentId])

  const fetchMaterials = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/course-materials?studentId=${studentId}`)
      const data = await response.json()
      
      if (response.ok) {
        setMaterialsByCourse(data.materialsByCourse || [])
        setAllMaterials(data.allMaterials || [])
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

  const handleDownload = async (material: Material) => {
    const url = material.externalUrl || material.fileUrl
    if (!url) {
      toast({
        title: 'Error',
        description: 'No download link available',
        variant: 'destructive'
      })
      return
    }

    // Open in new tab
    window.open(url, '_blank')
    
    toast({
      title: 'Download Started',
      description: material.materialType === 'link' ? 'Opening link...' : 'Your download has started'
    })
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'document': return <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
      case 'video': return <Video className="w-5 h-5 text-red-600 dark:text-red-400" />
      case 'audio': return <Music className="w-5 h-5 text-purple-600 dark:text-purple-400" />
      case 'link': return <Link2 className="w-5 h-5 text-green-600 dark:text-green-400" />
      default: return <File className="w-5 h-5 text-gray-600 dark:text-gray-400" />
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
    return <Badge className={styles[type as keyof typeof styles] || styles.other}>{type}</Badge>
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const filteredMaterials = allMaterials.filter(material => {
    const matchesSearch = 
      material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.course.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.course.title.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCourse = !selectedCourse || material.course.id === selectedCourse
    return matchesSearch && matchesCourse
  })

  if (studentStatus !== 'approved') {
    return (
      <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
        <BookOpen className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
          Course materials are only available to approved students. Please wait for your application to be approved.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    )
  }

  if (allMaterials.length === 0) {
    return (
      <div className="text-center py-12">
        <Folder className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
        <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">No Materials Available</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          You haven&apos;t registered for any courses with materials yet, or materials haven&apos;t been uploaded.
        </p>
        <Button onClick={fetchMaterials} variant="outline" className="dark:border-gray-600">
          <Clock className="w-4 h-4 mr-2" />
          Check Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <Folder className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Materials</p>
                <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{allMaterials.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Documents</p>
                <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                  {allMaterials.filter(m => m.materialType === 'document').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                <Video className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Videos</p>
                <p className="text-xl font-bold text-red-600 dark:text-red-400">
                  {allMaterials.filter(m => m.materialType === 'video').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Courses</p>
                <p className="text-xl font-bold text-green-600 dark:text-green-400">{materialsByCourse.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search materials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 dark:bg-gray-800 dark:border-gray-700"
          />
        </div>
        <select
          value={selectedCourse || ''}
          onChange={(e) => setSelectedCourse(e.target.value || null)}
          className="px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white"
        >
          <option value="">All Courses</option>
          {materialsByCourse.map((item) => (
            <option key={item.course.id} value={item.course.id}>
              {item.course.code} - {item.course.title}
            </option>
          ))}
        </select>
      </div>

      {/* Materials Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredMaterials.map((material) => (
          <Card key={material.id} className="dark:bg-gray-800 dark:border-gray-700 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  {getTypeIcon(material.materialType)}
                  <div>
                    <CardTitle className="text-lg dark:text-white">{material.title}</CardTitle>
                    <CardDescription className="dark:text-gray-400">
                      {material.course.code} - {material.course.title}
                    </CardDescription>
                  </div>
                </div>
                {getTypeBadge(material.materialType)}
              </div>
            </CardHeader>
            <CardContent>
              {material.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                  {material.description}
                </p>
              )}
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                  {material.weekNumber && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Week {material.weekNumber}
                    </span>
                  )}
                  {material.fileSize && (
                    <span>{formatFileSize(material.fileSize)}</span>
                  )}
                  {material.topic && (
                    <span className="truncate max-w-[120px]">{material.topic}</span>
                  )}
                </div>
                <Button
                  size="sm"
                  className="bg-green-700 hover:bg-green-800"
                  onClick={() => handleDownload(material)}
                >
                  {material.materialType === 'link' ? (
                    <>
                      <ExternalLink className="w-4 h-4 mr-1" />
                      Open
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMaterials.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No materials found matching your search</p>
        </div>
      )}
    </div>
  )
}
