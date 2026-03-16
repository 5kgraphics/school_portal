'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts'
import {
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  GraduationCap,
  BookOpen,
  CreditCard,
  Download,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Loader2
} from 'lucide-react'

interface AnalyticsData {
  overview: {
    totalStudents: number
    newStudentsThisMonth: number
    totalRevenue: number
    pendingPayments: number
    approvedStudents: number
    pendingApplications: number
    activeCourses: number
    totalCreditUnits: number
  }
  programDistribution: { name: string; value: number; color: string }[]
  monthlyEnrollment: { month: string; students: number; revenue: number }[]
  feeCollection: { feeType: string; collected: number; pending: number; total: number }[]
  levelDistribution: { level: string; count: number }[]
  performanceOverview: { program: string; avgGPA: number; passRate: number }[]
  paymentTrends: { month: string; amount: number; count: number }[]
  stateDistribution: { state: string; count: number }[]
}

const COLORS = {
  NCE: '#16a34a',
  DIPLOMA: '#2563eb',
  B_ED: '#9333ea',
  B_SC: '#dc2626'
}

const CHART_COLORS = ['#16a34a', '#2563eb', '#9333ea', '#dc2626', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6']

export function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [sessionFilter, setSessionFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchAnalytics()
  }, [sessionFilter])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/analytics?session=${sessionFilter}`)
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-NG').format(value)
  }

  const exportReport = () => {
    // Generate CSV report
    if (!data) return

    let csv = 'Turath College Analytics Report\n\n'
    csv += 'Overview Statistics\n'
    csv += 'Metric,Value\n'
    csv += `Total Students,${data.overview.totalStudents}\n`
    csv += `New Students This Month,${data.overview.newStudentsThisMonth}\n`
    csv += `Total Revenue,${data.overview.totalRevenue}\n`
    csv += `Pending Payments,${data.overview.pendingPayments}\n`
    csv += `Approved Students,${data.overview.approvedStudents}\n`
    csv += `Pending Applications,${data.overview.pendingApplications}\n\n`

    csv += 'Program Distribution\n'
    csv += 'Program,Students\n'
    data.programDistribution.forEach(p => {
      csv += `${p.name},${p.value}\n`
    })

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">Loading analytics...</span>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
        <p>No analytics data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Select value={sessionFilter} onValueChange={setSessionFilter}>
            <SelectTrigger className="w-48 dark:bg-gray-700 dark:border-gray-600">
              <SelectValue placeholder="Select Session" />
            </SelectTrigger>
            <SelectContent className="dark:bg-gray-700">
              <SelectItem value="all">All Sessions</SelectItem>
              <SelectItem value="2024/2025">2024/2025</SelectItem>
              <SelectItem value="2023/2024">2023/2024</SelectItem>
              <SelectItem value="2022/2023">2022/2023</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={exportReport} variant="outline" className="dark:border-gray-600">
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Overview Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-800 dark:to-green-900/30 border-green-200 dark:border-green-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-600 dark:text-green-400 font-medium">Total Students</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                  {formatNumber(data.overview.totalStudents)}
                </p>
                {data.overview.newStudentsThisMonth > 0 && (
                  <p className="text-xs text-green-600 dark:text-green-400 flex items-center mt-1">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    +{data.overview.newStudentsThisMonth} this month
                  </p>
                )}
              </div>
              <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-green-700 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-800 dark:to-blue-900/30 border-blue-200 dark:border-blue-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Total Revenue</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {formatCurrency(data.overview.totalRevenue)}
                </p>
              </div>
              <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-blue-700 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-gray-800 dark:to-yellow-900/30 border-yellow-200 dark:border-yellow-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">Pending Payments</p>
                <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                  {formatCurrency(data.overview.pendingPayments)}
                </p>
              </div>
              <div className="w-10 h-10 bg-yellow-200 dark:bg-yellow-800 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-yellow-700 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-gray-800 dark:to-purple-900/30 border-purple-200 dark:border-purple-800">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">Pending Applications</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {formatNumber(data.overview.pendingApplications)}
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-purple-700 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 dark:bg-gray-800">
          <TabsTrigger value="overview" className="dark:data-[state=active]:bg-gray-700">
            <Activity className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="students" className="dark:data-[state=active]:bg-gray-700">
            <Users className="w-4 h-4 mr-2" />
            Students
          </TabsTrigger>
          <TabsTrigger value="financials" className="dark:data-[state=active]:bg-gray-700">
            <DollarSign className="w-4 h-4 mr-2" />
            Financials
          </TabsTrigger>
          <TabsTrigger value="performance" className="dark:data-[state=active]:bg-gray-700">
            <TrendingUp className="w-4 h-4 mr-2" />
            Performance
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Program Distribution Pie Chart */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <PieChartIcon className="w-5 h-5" />
                  Program Distribution
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Students enrolled by program type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.programDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {data.programDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-4">
                  {data.programDistribution.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-sm dark:text-gray-300">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Level Distribution Bar Chart */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <BarChart3 className="w-5 h-5" />
                  Level Distribution
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Students by academic level
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.levelDistribution}>
                      <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
                      <XAxis dataKey="level" className="dark:fill-gray-400" />
                      <YAxis className="dark:fill-gray-400" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--tooltip-bg, #fff)',
                          border: '1px solid var(--tooltip-border, #e5e7eb)',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Enrollment Trend */}
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 dark:text-white">
                <TrendingUp className="w-5 h-5" />
                Enrollment Trend
              </CardTitle>
              <CardDescription className="dark:text-gray-400">
                Monthly student enrollment over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyEnrollment}>
                    <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
                    <XAxis dataKey="month" className="dark:fill-gray-400" />
                    <YAxis className="dark:fill-gray-400" />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="students"
                      stroke="#16a34a"
                      fill="#16a34a"
                      fillOpacity={0.3}
                      name="Students"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* State Distribution */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <Users className="w-5 h-5" />
                  Students by State
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Geographic distribution of students
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.stateDistribution.slice(0, 10)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
                      <XAxis type="number" className="dark:fill-gray-400" />
                      <YAxis dataKey="state" type="category" width={80} className="dark:fill-gray-400" />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Program Stats */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <GraduationCap className="w-5 h-5" />
                  Program Statistics
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Detailed breakdown by program
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.programDistribution.map((program, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: program.color }}
                        />
                        <span className="font-medium dark:text-white">{program.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="dark:border-gray-600">
                          {formatNumber(program.value)} students
                        </Badge>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {((program.value / data.overview.totalStudents) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Financials Tab */}
        <TabsContent value="financials" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Fee Collection Status */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <CreditCard className="w-5 h-5" />
                  Fee Collection Status
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Collected vs Pending fees by type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.feeCollection}>
                      <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
                      <XAxis dataKey="feeType" className="dark:fill-gray-400" />
                      <YAxis className="dark:fill-gray-400" />
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Legend />
                      <Bar dataKey="collected" fill="#16a34a" name="Collected" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="pending" fill="#f59e0b" name="Pending" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Payment Trends */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <DollarSign className="w-5 h-5" />
                  Payment Trends
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Monthly payment activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.paymentTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
                      <XAxis dataKey="month" className="dark:fill-gray-400" />
                      <YAxis className="dark:fill-gray-400" />
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="amount"
                        stroke="#16a34a"
                        strokeWidth={2}
                        name="Amount"
                        dot={{ fill: '#16a34a' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Fee Summary Table */}
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="dark:text-white">Fee Collection Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b dark:border-gray-700">
                      <th className="text-left py-3 px-4 dark:text-gray-300">Fee Type</th>
                      <th className="text-right py-3 px-4 dark:text-gray-300">Total Expected</th>
                      <th className="text-right py-3 px-4 dark:text-gray-300">Collected</th>
                      <th className="text-right py-3 px-4 dark:text-gray-300">Pending</th>
                      <th className="text-right py-3 px-4 dark:text-gray-300">Collection Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.feeCollection.map((fee, index) => (
                      <tr key={index} className="border-b dark:border-gray-700">
                        <td className="py-3 px-4 dark:text-white">{fee.feeType}</td>
                        <td className="text-right py-3 px-4 dark:text-gray-300">{formatCurrency(fee.total)}</td>
                        <td className="text-right py-3 px-4 text-green-600 dark:text-green-400">{formatCurrency(fee.collected)}</td>
                        <td className="text-right py-3 px-4 text-yellow-600 dark:text-yellow-400">{formatCurrency(fee.pending)}</td>
                        <td className="text-right py-3 px-4">
                          <Badge className={
                            fee.total > 0 && (fee.collected / fee.total) >= 0.7
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                              : fee.total > 0 && (fee.collected / fee.total) >= 0.4
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                          }>
                            {fee.total > 0 ? ((fee.collected / fee.total) * 100).toFixed(1) : 0}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Average GPA by Program */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <TrendingUp className="w-5 h-5" />
                  Average GPA by Program
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Academic performance across programs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.performanceOverview}>
                      <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
                      <XAxis dataKey="program" className="dark:fill-gray-400" />
                      <YAxis domain={[0, 5]} className="dark:fill-gray-400" />
                      <Tooltip />
                      <Bar dataKey="avgGPA" fill="#9333ea" radius={[4, 4, 0, 0]} name="Avg GPA" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Pass Rate by Program */}
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <Activity className="w-5 h-5" />
                  Pass Rate by Program
                </CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Course pass rates across programs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.performanceOverview}>
                      <CartesianGrid strokeDasharray="3 3" className="dark:stroke-gray-700" />
                      <XAxis dataKey="program" className="dark:fill-gray-400" />
                      <YAxis domain={[0, 100]} className="dark:fill-gray-400" />
                      <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                      <Bar dataKey="passRate" fill="#16a34a" radius={[4, 4, 0, 0]} name="Pass Rate %" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Summary */}
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="dark:text-white">Performance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                {data.performanceOverview.map((perf, index) => (
                  <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg text-center">
                    <h4 className="font-medium dark:text-white mb-2">{perf.program}</h4>
                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                      {perf.avgGPA.toFixed(2)}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Avg GPA</p>
                    <div className="mt-2 pt-2 border-t dark:border-gray-600">
                      <span className={`text-sm font-medium ${
                        perf.passRate >= 80
                          ? 'text-green-600 dark:text-green-400'
                          : perf.passRate >= 60
                          ? 'text-yellow-600 dark:text-yellow-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {perf.passRate.toFixed(1)}% Pass Rate
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AnalyticsDashboard
