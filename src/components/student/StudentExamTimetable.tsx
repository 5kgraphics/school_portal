'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  Loader2,
  Download,
  Bell,
  BookOpen
} from 'lucide-react'

interface ExamTimetable {
  id: string
  examType: string
  session: string
  semester: string
  examDate: string
  startTime: string
  endTime: string
  venue: string | null
  status: string
  instructions: string | null
  course: {
    code: string
    title: string
    creditUnit: number
  }
}

interface StudentExamTimetableProps {
  studentId: string
}

export function StudentExamTimetable({ studentId }: StudentExamTimetableProps) {
  const [loading, setLoading] = useState(true)
  const [timetables, setTimetables] = useState<ExamTimetable[]>([])
  const [groupedByDate, setGroupedByDate] = useState<Record<string, ExamTimetable[]>>({})
  const [totalExams, setTotalExams] = useState(0)
  const [upcomingCount, setUpcomingCount] = useState(0)
  const [sessionFilter, setSessionFilter] = useState('2024/2025')
  const [semesterFilter, setSemesterFilter] = useState('1st Semester')

  useEffect(() => {
    fetchTimetables()
  }, [studentId, sessionFilter, semesterFilter])

  const fetchTimetables = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append('studentId', studentId)
      params.append('session', sessionFilter)
      params.append('semester', semesterFilter)

      const response = await fetch(`/api/exam-timetable?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setTimetables(data.timetables || [])
        setGroupedByDate(data.groupedByDate || {})
        setTotalExams(data.totalExams || 0)
        setUpcomingCount(data.upcomingCount || 0)
      }
    } catch (error) {
      console.error('Failed to fetch exam timetables:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      scheduled: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-300' },
      ongoing: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300' },
      completed: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-300' },
      postponed: { bg: 'bg-yellow-100 dark:bg-yellow-900', text: 'text-yellow-800 dark:text-yellow-300' },
      cancelled: { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-300' }
    }
    const style = styles[status] || styles.scheduled
    return (
      <Badge className={`${style.bg} ${style.text}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  const getDaysUntil = (dateStr: string) => {
    const examDate = new Date(dateStr)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    examDate.setHours(0, 0, 0, 0)
    const diff = Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  const downloadTimetable = () => {
    let content = 'TURATH COLLEGE EXAMINATION TIMETABLE\n'
    content += `Session: ${sessionFilter} | Semester: ${semesterFilter}\n`
    content += '='.repeat(50) + '\n\n'

    Object.entries(groupedByDate).forEach(([date, exams]) => {
      content += `${formatDate(date)}\n`
      content += '-'.repeat(40) + '\n'
      exams.forEach(exam => {
        content += `${exam.course.code} - ${exam.course.title}\n`
        content += `  Time: ${formatTime(exam.startTime)} - ${formatTime(exam.endTime)}\n`
        content += `  Venue: ${exam.venue || 'TBA'}\n\n`
      })
    })

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `exam-timetable-${sessionFilter.replace('/', '-')}-${semesterFilter.replace(' ', '-')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading exam schedule...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400">Total Exams</p>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-300">{totalExams}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-green-700 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-green-600 dark:text-green-400">Upcoming</p>
                <p className="text-xl font-bold text-green-700 dark:text-green-300">{upcomingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-purple-600 dark:text-purple-400">Exam Days</p>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-300">{Object.keys(groupedByDate).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-orange-900/30 border-orange-200 dark:border-orange-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-orange-700 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-xs text-orange-600 dark:text-orange-400">Total Hours</p>
                <p className="text-xl font-bold text-orange-700 dark:text-orange-300">
                  {timetables.reduce((sum, e) => {
                    const [sh, sm] = e.startTime.split(':').map(Number)
                    const [eh, em] = e.endTime.split(':').map(Number)
                    return sum + ((eh * 60 + em) - (sh * 60 + sm)) / 60
                  }, 0).toFixed(0)}h
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-4">
          <Select value={sessionFilter} onValueChange={setSessionFilter}>
            <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
              <SelectValue placeholder="Session" />
            </SelectTrigger>
            <SelectContent className="dark:bg-gray-700">
              <SelectItem value="2024/2025">2024/2025</SelectItem>
              <SelectItem value="2023/2024">2023/2024</SelectItem>
            </SelectContent>
          </Select>
          <Select value={semesterFilter} onValueChange={setSemesterFilter}>
            <SelectTrigger className="w-40 dark:bg-gray-700 dark:border-gray-600">
              <SelectValue placeholder="Semester" />
            </SelectTrigger>
            <SelectContent className="dark:bg-gray-700">
              <SelectItem value="1st Semester">1st Semester</SelectItem>
              <SelectItem value="2nd Semester">2nd Semester</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" onClick={downloadTimetable} className="dark:border-gray-600">
          <Download className="w-4 h-4 mr-2" />
          Download Timetable
        </Button>
      </div>

      {/* Exam Schedule */}
      {Object.keys(groupedByDate).length === 0 ? (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="py-12">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
              <p>No exams scheduled</p>
              <p className="text-sm">Your exam timetable will appear here when available</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        Object.entries(groupedByDate)
          .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
          .map(([date, exams]) => {
            const daysUntil = getDaysUntil(date)
            const isToday = daysUntil === 0
            const isPast = daysUntil < 0
            const isUpcoming = daysUntil > 0 && daysUntil <= 7

            return (
              <Card
                key={date}
                className={`dark:bg-gray-800 dark:border-gray-700 ${
                  isToday ? 'border-2 border-green-500 dark:border-green-600' :
                  isUpcoming ? 'border-2 border-yellow-500 dark:border-yellow-600' :
                  isPast ? 'opacity-60' : ''
                }`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg dark:text-white flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      {formatDate(date)}
                    </CardTitle>
                    {isToday && (
                      <Badge className="bg-green-500 text-white">TODAY</Badge>
                    )}
                    {isUpcoming && !isToday && (
                      <Badge className="bg-yellow-500 text-black">
                        In {daysUntil} day{daysUntil !== 1 ? 's' : ''}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {exams.map((exam) => (
                      <div
                        key={exam.id}
                        className={`p-4 rounded-lg border dark:border-gray-600 ${
                          exam.status === 'ongoing' 
                            ? 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700' 
                            : 'bg-gray-50 dark:bg-gray-700'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <h4 className="font-semibold dark:text-white">
                              {exam.course.code}: {exam.course.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {formatTime(exam.startTime)} - {formatTime(exam.endTime)}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                {exam.venue || 'Venue TBA'}
                              </span>
                              <span className="flex items-center gap-1">
                                <BookOpen className="w-4 h-4" />
                                {exam.course.creditUnit} Units
                              </span>
                            </div>
                          </div>
                          {getStatusBadge(exam.status)}
                        </div>
                        {exam.instructions && (
                          <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-900/30 rounded border border-yellow-200 dark:border-yellow-800">
                            <p className="text-xs text-yellow-700 dark:text-yellow-300 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              {exam.instructions}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })
      )}
    </div>
  )
}

export default StudentExamTimetable
