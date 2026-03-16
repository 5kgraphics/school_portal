'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Megaphone,
  Plus,
  Edit,
  Trash2,
  Eye,
  Loader2,
  CheckCircle,
  Clock,
  XCircle,
  Pin,
  Globe,
  Users,
  Newspaper,
  AlertCircle
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Announcement {
  id: string
  title: string
  content: string
  type: string
  priority: string
  targetAudience: string
  showOnHomepage: boolean
  showOnStudentPortal: boolean
  isPinned: boolean
  status: string
  publishedAt: string | null
  authorId: string
  authorName: string
  createdAt: string
  updatedAt: string
  expiresAt: string | null
}

interface AnnouncementManagerProps {
  adminId: string
  adminName: string
}

export function AnnouncementManager({ adminId, adminName }: AnnouncementManagerProps) {
  const { toast } = useToast()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'announcement',
    priority: 'normal',
    targetAudience: 'all',
    showOnHomepage: true,
    showOnStudentPortal: true,
    isPinned: false,
    status: 'draft',
    expiresAt: ''
  })

  useEffect(() => {
    fetchAnnouncements()
  }, [filter])

  const fetchAnnouncements = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/announcements?status=${filter}`)
      const data = await response.json()
      setAnnouncements(data.announcements || [])
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch announcements', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title || !formData.content) {
      toast({ title: 'Error', description: 'Title and content are required', variant: 'destructive' })
      return
    }

    setSaving(true)
    try {
      const url = '/api/announcements'
      const method = editingId ? 'PUT' : 'POST'
      const body = editingId 
        ? { id: editingId, ...formData }
        : { ...formData, authorId: adminId, authorName: adminName }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save announcement')
      }

      toast({ 
        title: 'Success', 
        description: `Announcement ${editingId ? 'updated' : 'created'} successfully` 
      })
      
      setShowDialog(false)
      resetForm()
      fetchAnnouncements()
    } catch (error) {
      toast({ 
        title: 'Error', 
        description: error instanceof Error ? error.message : 'Failed to save', 
        variant: 'destructive' 
      })
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (announcement: Announcement) => {
    setEditingId(announcement.id)
    setFormData({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      priority: announcement.priority,
      targetAudience: announcement.targetAudience,
      showOnHomepage: announcement.showOnHomepage,
      showOnStudentPortal: announcement.showOnStudentPortal,
      isPinned: announcement.isPinned,
      status: announcement.status,
      expiresAt: announcement.expiresAt ? announcement.expiresAt.split('T')[0] : ''
    })
    setShowDialog(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) {
      return
    }

    try {
      const response = await fetch(`/api/announcements?id=${id}`, { method: 'DELETE' })
      
      if (!response.ok) {
        throw new Error('Failed to delete')
      }

      toast({ title: 'Success', description: 'Announcement deleted' })
      fetchAnnouncements()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' })
    }
  }

  const handlePublish = async (id: string) => {
    try {
      const response = await fetch('/api/announcements', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'published' })
      })

      if (!response.ok) {
        throw new Error('Failed to publish')
      }

      toast({ title: 'Success', description: 'Announcement published' })
      fetchAnnouncements()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to publish', variant: 'destructive' })
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({
      title: '',
      content: '',
      type: 'announcement',
      priority: 'normal',
      targetAudience: 'all',
      showOnHomepage: true,
      showOnStudentPortal: true,
      isPinned: false,
      status: 'draft',
      expiresAt: ''
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Published</Badge>
      case 'draft':
        return <Badge className="bg-gray-100 text-gray-800"><Clock className="w-3 h-3 mr-1" />Draft</Badge>
      case 'archived':
        return <Badge className="bg-yellow-100 text-yellow-800"><XCircle className="w-3 h-3 mr-1" />Archived</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'news':
        return <Newspaper className="w-4 h-4 text-blue-500" />
      case 'important_notice':
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return <Megaphone className="w-4 h-4 text-green-500" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex items-center gap-2">
          <Label>Status Filter:</Label>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => { resetForm(); setShowDialog(true); }} className="bg-green-700 hover:bg-green-800">
          <Plus className="w-4 h-4 mr-2" />
          New Announcement
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-green-700" />
        </div>
      ) : announcements.length === 0 ? (
        <Alert>
          <Megaphone className="w-4 h-4" />
          <AlertDescription>No announcements found. Create your first announcement!</AlertDescription>
        </Alert>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {announcements.map((announcement) => (
                <TableRow key={announcement.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getTypeIcon(announcement.type)}
                      <span className="capitalize">{announcement.type.replace('_', ' ')}</span>
                      {announcement.isPinned && <Pin className="w-3 h-3 text-red-500" />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{announcement.title}</p>
                      <p className="text-xs text-gray-500 truncate max-w-xs">
                        {announcement.content.substring(0, 50)}...
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(announcement.status)}</TableCell>
                  <TableCell>
                    <Badge variant={announcement.priority === 'high' ? 'destructive' : 'secondary'}>
                      {announcement.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {announcement.targetAudience === 'all' ? (
                        <Globe className="w-3 h-3" />
                      ) : (
                        <Users className="w-3 h-3" />
                      )}
                      <span className="capitalize">{announcement.targetAudience}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {announcement.publishedAt 
                      ? new Date(announcement.publishedAt).toLocaleDateString()
                      : '-'
                    }
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {announcement.status === 'draft' && (
                        <Button size="sm" variant="outline" onClick={() => handlePublish(announcement.id)}>
                          <Eye className="w-3 h-3 mr-1" />
                          Publish
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(announcement)}>
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-600" onClick={() => handleDelete(announcement.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Announcement' : 'Create Announcement'}</DialogTitle>
            <DialogDescription>
              {editingId ? 'Update the announcement details below.' : 'Create a new announcement or news update.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter announcement title"
              />
            </div>

            <div className="space-y-2">
              <Label>Content *</Label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Enter announcement content..."
                rows={6}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="announcement">Announcement</SelectItem>
                    <SelectItem value="news">News</SelectItem>
                    <SelectItem value="important_notice">Important Notice</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Target Audience</Label>
                <Select value={formData.targetAudience} onValueChange={(value) => setFormData({ ...formData, targetAudience: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All (Public & Students)</SelectItem>
                    <SelectItem value="students">Students Only</SelectItem>
                    <SelectItem value="public">Public Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Expires At (Optional)</Label>
              <Input
                type="date"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
              />
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.showOnHomepage}
                  onChange={(e) => setFormData({ ...formData, showOnHomepage: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">Show on Homepage</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.showOnStudentPortal}
                  onChange={(e) => setFormData({ ...formData, showOnStudentPortal: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">Show on Student Portal</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isPinned}
                  onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                  className="rounded"
                />
                <span className="text-sm">Pin to Top</span>
              </label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="bg-green-700 hover:bg-green-800">
                {saving ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                ) : (
                  <>{editingId ? 'Update' : 'Create'}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
