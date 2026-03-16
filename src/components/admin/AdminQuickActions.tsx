'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Users,
  UserPlus,
  DollarSign,
  FileText,
  Download,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  CreditCard,
  BarChart3,
  Settings,
  Zap
} from 'lucide-react'

interface QuickStat {
  label: string
  value: number | string
  icon: React.ReactNode
  color: string
  href?: string
}

interface AdminQuickActionsProps {
  stats?: {
    pendingApplications?: number
    pendingPayments?: number
    totalRevenue?: number
    approvedToday?: number
  }
}

export default function AdminQuickActions({ stats }: AdminQuickActionsProps) {
  const [loading, setLoading] = useState(!stats)

  useEffect(() => {
    if (!stats) {
      fetchQuickStats()
    }
  }, [stats])

  const fetchQuickStats = async () => {
    try {
      const response = await fetch('/api/admin/stats')
      const data = await response.json()
      if (response.ok) {
        // Stats would be set here if needed
      }
    } catch (error) {
      console.error('Error fetching quick stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      title: 'Approve Applications',
      description: `${stats?.pendingApplications || 0} pending reviews`,
      icon: <UserPlus className="w-5 h-5" />,
      color: 'bg-blue-500',
      href: '#students',
      badge: stats?.pendingApplications || 0,
      badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
    },
    {
      title: 'Verify Payments',
      description: `${stats?.pendingPayments || 0} payment proofs pending`,
      icon: <CreditCard className="w-5 h-5" />,
      color: 'bg-orange-500',
      href: '#payment-proofs',
      badge: stats?.pendingPayments || 0,
      badgeColor: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
    },
    {
      title: 'Generate Reports',
      description: 'Download student & financial reports',
      icon: <Download className="w-5 h-5" />,
      color: 'bg-green-500',
      href: '#analytics'
    },
    {
      title: 'Manage Courses',
      description: 'Add or update course offerings',
      icon: <FileText className="w-5 h-5" />,
      color: 'bg-purple-500',
      href: '#courses'
    }
  ]

  const statsCards = [
    {
      label: 'Total Revenue',
      value: `₦${(stats?.totalRevenue || 0).toLocaleString()}`,
      icon: <DollarSign className="w-4 h-4" />,
      trend: '+12%',
      trendUp: true
    },
    {
      label: 'Approved Today',
      value: stats?.approvedToday || 0,
      icon: <CheckCircle className="w-4 h-4" />,
      trend: '+5',
      trendUp: true
    }
  ]

  return (
    <Card className="bg-gradient-to-br from-blue-900 to-blue-800 dark:from-gray-900 dark:to-gray-800 text-white border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Zap className="w-5 h-5" />
          Quick Actions
        </CardTitle>
        <CardDescription className="text-blue-200">
          Frequently used admin tasks
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, index) => (
            <button
              key={index}
              className="flex flex-col items-start p-3 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-left group"
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className={`w-8 h-8 rounded-lg ${action.color} flex items-center justify-center`}>
                  {action.icon}
                </div>
                {action.badge !== undefined && action.badge > 0 && (
                  <Badge className={action.badgeColor || 'bg-white/20 text-white'}>
                    {action.badge}
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium">{action.title}</p>
              <p className="text-xs text-blue-200">{action.description}</p>
            </button>
          ))}
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/20">
          {statsCards.map((stat, index) => (
            <div key={index} className="p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 text-blue-200 mb-1">
                {stat.icon}
                <span className="text-xs">{stat.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{stat.value}</span>
                {stat.trend && (
                  <span className={`text-xs flex items-center ${stat.trendUp ? 'text-green-400' : 'text-red-400'}`}>
                    <TrendingUp className={`w-3 h-3 mr-0.5 ${stat.trendUp ? '' : 'rotate-180'}`} />
                    {stat.trend}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Additional Quick Links */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-white/20">
          <Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-white/10">
            <BarChart3 className="w-4 h-4 mr-1" />
            Analytics
          </Button>
          <Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-white/10">
            <Users className="w-4 h-4 mr-1" />
            All Students
          </Button>
          <Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-white/10">
            <Settings className="w-4 h-4 mr-1" />
            Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
