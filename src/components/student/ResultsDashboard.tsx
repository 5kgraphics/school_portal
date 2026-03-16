'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import {
  FileText,
  AlertCircle,
  TrendingUp,
  Award,
  BookOpen,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Result {
  id: string
  session: string
  semester: string
  level: string
  courseCode: string
  courseTitle: string
  creditUnit: number
  score: number
  grade: string
  gradePoint: number
  remarks: string
}

interface SemesterStats {
  results: Result[]
  gpa: number
  totalUnits: number
  totalPoints: number
  passedCourses: number
  failedCourses: number
}

interface ResultsSummary {
  cgpa: number
  classification: string
  totalCreditUnits: number
  totalCourses: number
  gradingScale: GradingScale[]
}

interface GradingScale {
  grade: string
  minScore: number
  maxScore: number
  gradePoint: number
  remarks: string
}

interface StudentInfo {
  id: string
  fullName: string
  matricNumber: string | null
  applicationNumber: string
  course: string
  programType: string
  level: string
  programConfig: {
    type: string
    gradingStandard: string
    passMark: number
  }
}

interface ResultsDashboardProps {
  studentId: string
  studentStatus: string
}

export default function ResultsDashboard({ studentId, studentStatus }: ResultsDashboardProps) {
  const [loading, setLoading] = useState(true)
  const [results, setResults] = useState<Result[]>([])
  const [semesterStats, setSemesterStats] = useState<Record<string, SemesterStats>>({})
  const [summary, setSummary] = useState<ResultsSummary | null>(null)
  const [student, setStudent] = useState<StudentInfo | null>(null)
  const [selectedSession, setSelectedSession] = useState<string>('all')
  const [selectedSemester, setSelectedSemester] = useState<string>('all')

  useEffect(() => {
    if (studentStatus === 'approved') {
      fetchResults()
    }
  }, [studentId, studentStatus])

  const fetchResults = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('studentId', studentId)
      if (selectedSession !== 'all') params.append('session', selectedSession)
      if (selectedSemester !== 'all') params.append('semester', selectedSemester)

      const response = await fetch(`/api/results?${params.toString()}`)
      const data = await response.json()

      if (response.ok) {
        setResults(data.results || [])
        setSemesterStats(data.semesterStats || {})
        setSummary(data.summary || null)
        setStudent(data.student || null)
      }
    } catch (error) {
      console.error('Failed to fetch results:', error)
    } finally {
      setLoading(false)
    }
  }

  const getGradeBadge = (grade: string, score: number) => {
    const gradeColors: Record<string, string> = {
      'A': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'B': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'C': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'D': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      'E': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
      'F': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    }
    return (
      <Badge className={gradeColors[grade] || 'bg-gray-100 text-gray-800'}>
        {grade}
      </Badge>
    )
  }

  const getGPAColor = (gpa: number, programType: string) => {
    const isDiploma = programType === 'DIPLOMA'
    
    if (isDiploma) {
      if (gpa >= 3.5) return 'text-green-600 dark:text-green-400'
      if (gpa >= 2.5) return 'text-blue-600 dark:text-blue-400'
      if (gpa >= 2.0) return 'text-yellow-600 dark:text-yellow-400'
      if (gpa >= 1.0) return 'text-orange-600 dark:text-orange-400'
      return 'text-red-600 dark:text-red-400'
    }
    
    if (gpa >= 4.5) return 'text-green-600 dark:text-green-400'
    if (gpa >= 3.5) return 'text-blue-600 dark:text-blue-400'
    if (gpa >= 2.5) return 'text-yellow-600 dark:text-yellow-400'
    if (gpa >= 1.5) return 'text-orange-600 dark:text-orange-400'
    if (gpa >= 1.0) return 'text-gray-600 dark:text-gray-400'
    return 'text-red-600 dark:text-red-400'
  }

  const sessions = [...new Set(results.map(r => r.session))]
  const semesters = [...new Set(results.map(r => r.semester))]

  if (studentStatus !== 'approved') {
    return (
      <Alert className="bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800">
        <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
          Your results will be available after your application is approved.
        </AlertDescription>
      </Alert>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading results...</span>
      </div>
    )
  }

  const gradingStandard = student?.programConfig?.gradingStandard || 'NCCE'
  const passMark = student?.programConfig?.passMark || 40

  return (
    <div className="space-y-6">
      {/* Program Info & Grading Scale */}
      <div className="grid md:grid-cols-2 gap-4">
        <Alert className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
          <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <AlertDescription className="text-blue-700 dark:text-blue-300">
            <strong>Program:</strong> {student?.course || 'N/A'}<br />
            <strong>Grading Standard:</strong> {gradingStandard} | <strong>Pass Mark:</strong> {passMark}%
          </AlertDescription>
        </Alert>
        
        {summary && (
          <Alert className="bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800">
            <Award className="w-4 h-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-green-700 dark:text-green-300">
              <strong>Total Courses:</strong> {summary.totalCourses} | 
              <strong> Credit Units:</strong> {summary.totalCreditUnits}
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* CGPA Summary Card */}
      {summary && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 border-green-200 dark:border-gray-600">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">CGPA</span>
                </div>
                <p className={`text-4xl font-bold ${getGPAColor(summary.cgpa, student?.programType || 'NCE')}`}>
                  {summary.cgpa.toFixed(2)}
                </p>
                <Progress 
                  value={summary.cgpa * 20} 
                  className="mt-2 h-2"
                />
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">Classification</span>
                </div>
                <p className="text-xl font-bold text-purple-700 dark:text-purple-400">
                  {summary.classification}
                </p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">Total Credits</span>
                </div>
                <p className="text-xl font-bold text-blue-700 dark:text-blue-400">
                  {summary.totalCreditUnits}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      {results.length > 0 && (
        <div className="flex gap-4">
          <Select value={selectedSession} onValueChange={setSelectedSession}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Sessions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sessions</SelectItem>
              {sessions.map(session => (
                <SelectItem key={session} value={session}>{session}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={selectedSemester} onValueChange={setSelectedSemester}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Semesters" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Semesters</SelectItem>
              {semesters.map(semester => (
                <SelectItem key={semester} value={semester}>{semester}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={fetchResults}>
            Apply Filter
          </Button>
        </div>
      )}

      {/* No Results */}
      {results.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
          <h3 className="text-lg font-medium dark:text-white mb-2">No Results Available Yet</h3>
          <p className="text-sm">Your academic results will appear here once they are uploaded by the administration.</p>
          <p className="text-sm mt-2">Check back after examinations have been processed.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Semester Results */}
          {Object.entries(semesterStats).map(([key, stats]) => (
            <Card key={key} className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardHeader className="bg-gray-50 dark:bg-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg dark:text-white">
                      {key.replace('-', ' - ')}
                    </CardTitle>
                    <CardDescription>
                      Level: {stats.results[0]?.level || 'N/A'}
                    </CardDescription>
                  </div>
                  <div className="flex gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">GPA</p>
                      <p className={`text-xl font-bold ${getGPAColor(stats.gpa, student?.programType || 'NCE')}`}>
                        {stats.gpa.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Credits</p>
                      <p className="text-xl font-bold text-blue-600 dark:text-blue-400">{stats.totalUnits}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Passed/Failed</p>
                      <p className="text-lg font-bold">
                        <span className="text-green-600 dark:text-green-400">{stats.passedCourses}</span>
                        <span className="text-gray-400">/</span>
                        <span className="text-red-600 dark:text-red-400">{stats.failedCourses}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-200 dark:border-gray-700">
                        <TableHead className="dark:text-gray-300">Course Code</TableHead>
                        <TableHead className="dark:text-gray-300">Course Title</TableHead>
                        <TableHead className="dark:text-gray-300 text-center">Credit Unit</TableHead>
                        <TableHead className="dark:text-gray-300 text-center">Score</TableHead>
                        <TableHead className="dark:text-gray-300 text-center">Grade</TableHead>
                        <TableHead className="dark:text-gray-300 text-center">Grade Point</TableHead>
                        <TableHead className="dark:text-gray-300">Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.results.map((result) => (
                        <TableRow key={result.id} className="border-gray-200 dark:border-gray-700">
                          <TableCell className="font-mono dark:text-gray-300">{result.courseCode}</TableCell>
                          <TableCell className="dark:text-gray-300">{result.courseTitle}</TableCell>
                          <TableCell className="text-center dark:text-gray-300">{result.creditUnit}</TableCell>
                          <TableCell className="text-center dark:text-gray-300">{result.score}</TableCell>
                          <TableCell className="text-center">{getGradeBadge(result.grade, result.score)}</TableCell>
                          <TableCell className="text-center dark:text-gray-300">{result.gradePoint.toFixed(1)}</TableCell>
                          <TableCell className="dark:text-gray-300">{result.remarks}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Grading Scale Legend */}
      {summary?.gradingScale && (
        <Card className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-sm dark:text-white">Grading Scale ({gradingStandard})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {summary.gradingScale.map((scale) => (
                <div key={scale.grade} className="flex items-center gap-2">
                  {getGradeBadge(scale.grade, scale.minScore)}
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {scale.minScore}-{scale.maxScore}% = {scale.gradePoint} pts ({scale.remarks})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
