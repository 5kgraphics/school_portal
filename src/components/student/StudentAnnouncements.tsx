'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Megaphone,
  Newspaper,
  AlertTriangle,
  Info,
  Calendar,
  ChevronRight,
  Bell,
  Pin,
  Clock
} from 'lucide-react'

interface Announcement {
  id: string
  title: string
  content: string
  type: string
  priority: string
  isPinned: boolean
  publishedAt: string | null
  createdAt: string
  authorName: string
  expiresAt: string | null
}

interface StudentAnnouncementsProps {
  limit?: number
  showViewAll?: boolean
}

export default function StudentAnnouncements({ limit = 5, showViewAll = true }: StudentAnnouncementsProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(`/api/announcements?status=published&target=students&limit=${limit}`)
      const data = await response.json()
      if (response.ok) {
        setAnnouncements(data.announcements || [])
      }
    } catch (error) {
      console.error('Error fetching announcements:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'important_notice':
        return <AlertTriangle className="w-5 h-5 text-red-500" />
      case 'news':
        return <Newspaper className="w-5 h-5 text-blue-500" />
      case 'event':
        return <Calendar className="w-5 h-5 text-purple-500" />
      default:
        return <Megaphone className="w-5 h-5 text-green-500" />
    }
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'important_notice':
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">Important</Badge>
      case 'news':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">News</Badge>
      case 'event':
        return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">Event</Badge>
      default:
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Announcement</Badge>
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-red-500'
      case 'high':
        return 'border-l-orange-500'
      case 'normal':
        return 'border-l-green-500'
      default:
        return 'border-l-gray-300'
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60))
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60))
        return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`
      }
      return hours === 1 ? '1 hour ago' : `${hours} hours ago`
    } else if (days === 1) {
      return 'Yesterday'
    } else if (days < 7) {
      return `${days} days ago`
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }
  }

  if (loading) {
    return (
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-700"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (announcements.length === 0) {
    return (
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg dark:text-white">
            <Bell className="w-5 h-5" />
            Announcements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 text-gray-500 dark:text-gray-400">
            <Bell className="w-10 h-10 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
            <p>No announcements at this time</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg dark:text-white">
            <Bell className="w-5 h-5" />
            Announcements
            {announcements.some(a => a.isPinned) && (
              <Pin className="w-4 h-4 text-orange-500" />
            )}
          </CardTitle>
          {announcements.filter(a => a.priority === 'urgent' || a.type === 'important_notice').length > 0 && (
            <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 animate-pulse">
              {announcements.filter(a => a.priority === 'urgent' || a.type === 'important_notice').length} Important
            </Badge>
          )}
        </div>
        <CardDescription className="dark:text-gray-400">
          Stay updated with the latest news and notices
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {announcements.map((announcement) => (
          <div
            key={announcement.id}
            className={`p-3 rounded-lg border-l-4 bg-gray-50 dark:bg-gray-700 cursor-pointer transition-all hover:bg-gray-100 dark:hover:bg-gray-600 ${getPriorityColor(announcement.priority)}`}
            onClick={() => setExpandedId(expandedId === announcement.id ? null : announcement.id)}
          >
            <div className="flex items-start gap-3">
              <div className="mt-1">
                {getTypeIcon(announcement.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-medium text-sm dark:text-white truncate">
                    {announcement.title}
                  </h4>
                  {announcement.isPinned && (
                    <Pin className="w-3 h-3 text-orange-500 flex-shrink-0" />
                  )}
                  {getTypeBadge(announcement.type)}
                </div>
                <p className={`text-sm text-gray-600 dark:text-gray-300 mt-1 ${expandedId === announcement.id ? '' : 'line-clamp-2'}`}>
                  {announcement.content}
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(announcement.publishedAt || announcement.createdAt)}
                  </span>
                  <span>By {announcement.authorName}</span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${expandedId === announcement.id ? 'rotate-90' : ''}`} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
