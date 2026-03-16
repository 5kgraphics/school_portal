'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  CreditCard,
  FileText,
  BookOpen,
  UserCheck,
  Calendar,
  Download,
  Bell,
  ChevronRight,
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'

interface QuickAction {
  icon: React.ReactNode
  title: string
  description: string
  action: string
  variant: 'default' | 'warning' | 'success' | 'info'
  href?: string
}

interface QuickActionsPanelProps {
  studentStatus: string
  pendingFees: number
  attendanceRate: number
  hasPendingRegistration?: boolean
}

export default function QuickActionsPanel({
  studentStatus,
  pendingFees,
  attendanceRate,
  hasPendingRegistration = false
}: QuickActionsPanelProps) {
  const actions: QuickAction[] = []

  // Payment reminder
  if (pendingFees > 0) {
    actions.push({
      icon: <CreditCard className="w-5 h-5" />,
      title: 'Pay School Fees',
      description: `₦${pendingFees.toLocaleString()} outstanding balance`,
      action: 'Pay Now',
      variant: 'warning'
    })
  }

  // Course registration
  if (hasPendingRegistration && studentStatus === 'approved') {
    actions.push({
      icon: <BookOpen className="w-5 h-5" />,
      title: 'Complete Course Registration',
      description: 'Register for your semester courses',
      action: 'Register',
      variant: 'info'
    })
  }

  // Attendance warning
  if (attendanceRate < 75 && attendanceRate > 0) {
    actions.push({
      icon: <UserCheck className="w-5 h-5" />,
      title: 'Improve Attendance',
      description: `Current rate: ${attendanceRate}% (Min: 75%)`,
      action: 'View Attendance',
      variant: 'warning'
    })
  }

  // Download documents
  if (studentStatus === 'approved') {
    actions.push({
      icon: <Download className="w-5 h-5" />,
      title: 'Download Documents',
      description: 'ID Card, Transcript, Statement of Result',
      action: 'Download',
      variant: 'success'
    })
  }

  // View exam schedule
  actions.push({
    icon: <Calendar className="w-5 h-5" />,
    title: 'Exam Timetable',
    description: 'Check your examination schedule',
    action: 'View Schedule',
    variant: 'info'
  })

  // Announcements
  actions.push({
    icon: <Bell className="w-5 h-5" />,
    title: 'Latest Announcements',
    description: 'Stay updated with college news',
    action: 'View All',
    variant: 'success'
  })

  const getVariantStyles = (variant: string) => {
    switch (variant) {
      case 'warning':
        return {
          bg: 'bg-orange-50 dark:bg-orange-900/20',
          border: 'border-orange-200 dark:border-orange-800',
          icon: 'text-orange-600 dark:text-orange-400',
          button: 'bg-orange-600 hover:bg-orange-700'
        }
      case 'success':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20',
          border: 'border-green-200 dark:border-green-800',
          icon: 'text-green-600 dark:text-green-400',
          button: 'bg-green-600 hover:bg-green-700'
        }
      case 'info':
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          icon: 'text-blue-600 dark:text-blue-400',
          button: 'bg-blue-600 hover:bg-blue-700'
        }
      default:
        return {
          bg: 'bg-gray-50 dark:bg-gray-700',
          border: 'border-gray-200 dark:border-gray-600',
          icon: 'text-gray-600 dark:text-gray-400',
          button: 'bg-gray-600 hover:bg-gray-700'
        }
    }
  }

  return (
    <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg dark:text-white">Quick Actions</CardTitle>
        <CardDescription className="dark:text-gray-400">
          Common tasks and important reminders
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.length === 0 ? (
          <div className="text-center py-6 text-gray-500 dark:text-gray-400">
            <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-500" />
            <p>You're all caught up!</p>
          </div>
        ) : (
          actions.map((action, index) => {
            const styles = getVariantStyles(action.variant)
            return (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 rounded-lg border ${styles.bg} ${styles.border}`}
              >
                <div className={`${styles.icon} flex-shrink-0`}>
                  {action.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm dark:text-white">{action.title}</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                    {action.description}
                  </p>
                </div>
                <Button
                  size="sm"
                  className={`${styles.button} text-white flex-shrink-0`}
                >
                  {action.action}
                  <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            )
          })
        )}

        {/* Status Summary */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2">
              {studentStatus === 'approved' ? (
                <>
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span className="text-green-700 dark:text-green-400">Account Active</span>
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-yellow-500" />
                  <span className="text-yellow-700 dark:text-yellow-400">Account Pending</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {attendanceRate >= 75 ? (
                <>
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span className="text-green-700 dark:text-green-400">Exam Eligible</span>
                </>
              ) : attendanceRate > 0 ? (
                <>
                  <AlertTriangle className="w-3 h-3 text-yellow-500" />
                  <span className="text-yellow-700 dark:text-yellow-400">Attendance Low</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3 text-gray-400" />
                  <span className="text-gray-500 dark:text-gray-400">No Attendance Data</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              {pendingFees > 0 ? (
                <>
                  <AlertTriangle className="w-3 h-3 text-orange-500" />
                  <span className="text-orange-700 dark:text-orange-400">Fees Pending</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-3 h-3 text-green-500" />
                  <span className="text-green-700 dark:text-green-400">Fees Cleared</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-3 h-3 text-green-500" />
              <span className="text-green-700 dark:text-green-400">Session Active</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
