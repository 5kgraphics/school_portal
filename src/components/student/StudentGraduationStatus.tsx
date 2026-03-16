'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  GraduationCap,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  FileText,
  Loader2,
  AlertCircle,
  BookOpen,
  DollarSign,
  Building
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface EligibilityInfo {
  isEligible: boolean
  notes: string
  cgpa: number
  classification: string
  totalCreditUnits: number
  totalCourses: number
  passedCourses: number
  failedCourses: number
  hasPendingFees: boolean
  totalDebt: number
  isInFinalYear: boolean
  expectedFinalLevel: string
  currentLevel: string
  programDuration: number
}

interface GraduationApplication {
  id: string
  session: string
  applicationDate: string
  status: string
  isEligible: boolean
  eligibilityNotes: string
  finalCGPA: number
  classification: string
  totalCreditUnits: number
  passedCourses: number
  failedCourses: number
  libraryCleared: boolean
  financeCleared: boolean
  hostelCleared: boolean
  departmentCleared: boolean
  certificateIssued: boolean
  certificateNumber: string
}

interface StudentGraduationStatusProps {
  studentId: string
}

export function StudentGraduationStatus({ studentId }: StudentGraduationStatusProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [eligibility, setEligibility] = useState<EligibilityInfo | null>(null)
  const [application, setApplication] = useState<GraduationApplication | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    fetchGraduationStatus()
  }, [studentId])

  const fetchGraduationStatus = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/graduation?studentId=${studentId}&action=eligibility`)
      if (response.ok) {
        const data = await response.json()
        
        if (data.application) {
          // Has existing application
          setApplication(data.application)
          setEligibility({
            isEligible: data.application.isEligible,
            notes: data.application.eligibilityNotes,
            cgpa: data.application.finalCGPA,
            classification: data.application.classification,
            totalCreditUnits: data.application.totalCreditUnits,
            totalCourses: data.application.totalCourses,
            passedCourses: data.application.passedCourses,
            failedCourses: data.application.failedCourses,
            hasPendingFees: !data.application.financeCleared,
            totalDebt: 0,
            isInFinalYear: true,
            expectedFinalLevel: '',
            currentLevel: '',
            programDuration: 0
          })
        } else {
          // Just eligibility info
          setEligibility(data)
        }
      }
    } catch (error) {
      console.error('Failed to fetch graduation status:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    try {
      setApplying(true)
      const response = await fetch('/api/graduation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId })
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: 'Application Submitted',
          description: 'Your graduation application has been submitted successfully.'
        })
        setApplication(data.application)
        setConfirmOpen(false)
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to submit application',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit application',
        variant: 'destructive'
      })
    } finally {
      setApplying(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      pending: { bg: 'bg-yellow-100 dark:bg-yellow-900', text: 'text-yellow-800 dark:text-yellow-300', icon: <Clock className="w-4 h-4 mr-1" /> },
      approved: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-300', icon: <CheckCircle className="w-4 h-4 mr-1" /> },
      rejected: { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-300', icon: <XCircle className="w-4 h-4 mr-1" /> },
      graduated: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300', icon: <Award className="w-4 h-4 mr-1" /> }
    }
    const style = styles[status] || styles.pending
    return (
      <Badge className={`${style.bg} ${style.text} flex items-center`}>
        {style.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading graduation status...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Application Status Banner */}
      {application && (
        <Card className={`border-2 ${
          application.status === 'graduated' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' :
          application.status === 'approved' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' :
          application.status === 'rejected' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
          'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
        }`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  application.status === 'graduated' ? 'bg-green-200 dark:bg-green-800' :
                  application.status === 'approved' ? 'bg-blue-200 dark:bg-blue-800' :
                  'bg-yellow-200 dark:bg-yellow-800'
                }`}>
                  <GraduationCap className="w-8 h-8 text-green-700 dark:text-green-300" />
                </div>
                <div>
                  <h3 className="text-xl font-bold dark:text-white">Graduation Application</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Session: {application.session} • Applied: {new Date(application.applicationDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {getStatusBadge(application.status)}
            </div>

            {application.certificateIssued && (
              <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <FileText className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="font-medium dark:text-white">Certificate Issued</p>
                    <p className="text-sm font-mono text-gray-600 dark:text-gray-400">
                      {application.certificateNumber}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Eligibility Check */}
      {eligibility && (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 dark:text-white">
              <Award className="w-5 h-5" />
              Graduation Eligibility
            </CardTitle>
            <CardDescription className="dark:text-gray-400">
              Your current status for graduation
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Main Eligibility Status */}
            <div className={`p-6 rounded-lg mb-6 ${
              eligibility.isEligible 
                ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800' 
                : 'bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800'
            }`}>
              <div className="flex items-center gap-4">
                {eligibility.isEligible ? (
                  <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
                ) : (
                  <AlertCircle className="w-12 h-12 text-yellow-600 dark:text-yellow-400" />
                )}
                <div>
                  <h3 className={`text-xl font-bold ${
                    eligibility.isEligible ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'
                  }`}>
                    {eligibility.isEligible ? 'Eligible for Graduation' : 'Not Yet Eligible'}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{eligibility.notes}</p>
                </div>
              </div>
            </div>

            {/* Academic Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800">
                <CardContent className="pt-4 text-center">
                  <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                    {eligibility.cgpa?.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">CGPA</p>
                </CardContent>
              </Card>
              <Card className="bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800">
                <CardContent className="pt-4 text-center">
                  <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                    {eligibility.totalCreditUnits || 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Credit Units</p>
                </CardContent>
              </Card>
              <Card className="bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800">
                <CardContent className="pt-4 text-center">
                  <p className="text-3xl font-bold text-green-700 dark:text-green-300">
                    {eligibility.passedCourses || 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Passed Courses</p>
                </CardContent>
              </Card>
              <Card className="bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800">
                <CardContent className="pt-4 text-center">
                  <p className="text-3xl font-bold text-red-700 dark:text-red-300">
                    {eligibility.failedCourses || 0}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Failed Courses</p>
                </CardContent>
              </Card>
            </div>

            {/* Classification */}
            {eligibility.classification && (
              <div className="p-4 bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/30 dark:to-green-900/30 rounded-lg border border-emerald-200 dark:border-emerald-800 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Expected Classification</p>
                    <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                      {eligibility.classification}
                    </p>
                  </div>
                  <Award className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            )}

            {/* Clearance Status */}
            {application && (
              <div className="space-y-4 mb-6">
                <h4 className="font-medium dark:text-white">Clearance Status</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className={`p-3 rounded-lg flex items-center gap-2 ${
                    application.libraryCleared 
                      ? 'bg-green-100 dark:bg-green-900/30' 
                      : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    {application.libraryCleared ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="text-sm dark:text-white">Library</span>
                  </div>
                  <div className={`p-3 rounded-lg flex items-center gap-2 ${
                    application.financeCleared 
                      ? 'bg-green-100 dark:bg-green-900/30' 
                      : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    {application.financeCleared ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="text-sm dark:text-white">Finance</span>
                  </div>
                  <div className={`p-3 rounded-lg flex items-center gap-2 ${
                    application.hostelCleared 
                      ? 'bg-green-100 dark:bg-green-900/30' 
                      : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    {application.hostelCleared ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="text-sm dark:text-white">Hostel</span>
                  </div>
                  <div className={`p-3 rounded-lg flex items-center gap-2 ${
                    application.departmentCleared 
                      ? 'bg-green-100 dark:bg-green-900/30' 
                      : 'bg-red-100 dark:bg-red-900/30'
                  }`}>
                    {application.departmentCleared ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <span className="text-sm dark:text-white">Department</span>
                  </div>
                </div>
              </div>
            )}

            {/* Apply Button */}
            {!application && eligibility.isEligible && (
              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={() => setConfirmOpen(true)}
              >
                <GraduationCap className="w-4 h-4 mr-2" />
                Apply for Graduation
              </Button>
            )}

            {!application && !eligibility.isEligible && (
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  You must meet all graduation requirements before applying. Please resolve the issues listed above.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Requirements Checklist */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">Graduation Requirements Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-gray-500" />
                <span className="dark:text-white">Complete all required courses</span>
              </div>
              {eligibility?.failedCourses === 0 ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-gray-500" />
                <span className="dark:text-white">Minimum CGPA (1.0)</span>
              </div>
              {(eligibility?.cgpa || 0) >= 1.0 ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-gray-500" />
                <span className="dark:text-white">Final year student</span>
              </div>
              {eligibility?.isInFinalYear ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-gray-500" />
                <span className="dark:text-white">No outstanding fees</span>
              </div>
              {!eligibility?.hasPendingFees ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirm Application Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="dark:text-white">Confirm Graduation Application</DialogTitle>
            <DialogDescription className="dark:text-gray-400">
              Are you sure you want to apply for graduation? Please ensure all your information is correct.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {eligibility && (
              <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-sm text-green-700 dark:text-green-300">
                  <strong>Classification:</strong> {eligibility.classification}
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  <strong>CGPA:</strong> {eligibility.cgpa?.toFixed(2)}
                </p>
              </div>
            )}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 dark:border-gray-600"
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={handleApply}
                disabled={applying}
              >
                {applying ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <GraduationCap className="w-4 h-4 mr-2" />
                )}
                Confirm Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default StudentGraduationStatus
