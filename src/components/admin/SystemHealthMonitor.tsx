'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Activity,
  Database,
  Cpu,
  Server,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  AlertCircle,
  Wifi,
  WifiOff,
  Bug
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

// ============================================
// TYPES
// ============================================

interface HealthCheckResult {
  name: string
  status: 'healthy' | 'degraded' | 'unhealthy'
  responseTime?: number
  message?: string
  details?: Record<string, unknown>
}

interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  uptime: number
  version: string
  environment: string
  checks: HealthCheckResult[]
}

interface ErrorStats {
  total: number
  lastHour: number
  byType: Record<string, number>
  recentErrors: Array<{
    message: string
    type: string
    timestamp: string
    count: number
  }>
}

// ============================================
// HEALTH MONITOR COMPONENT
// ============================================

export function SystemHealthMonitor() {
  const { toast } = useToast()
  const [health, setHealth] = useState<SystemHealth | null>(null)
  const [errorStats, setErrorStats] = useState<ErrorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchHealth = useCallback(async () => {
    try {
      const response = await fetch('/api/health?detailed=true')
      if (response.ok) {
        const data = await response.json()
        setHealth(data)
      }
    } catch (error) {
      console.error('Failed to fetch health:', error)
    }
  }, [])

  const fetchErrorStats = useCallback(async () => {
    try {
      const response = await fetch('/api/log-error')
      if (response.ok) {
        const data = await response.json()
        setErrorStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch error stats:', error)
    }
  }, [])

  const fetchAll = useCallback(async (showToast = false) => {
    setRefreshing(true)
    try {
      await Promise.all([fetchHealth(), fetchErrorStats()])
      setLastUpdated(new Date())
      if (showToast) {
        toast({
          title: 'Refreshed',
          description: 'System status updated'
        })
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [fetchHealth, fetchErrorStats, toast])

  useEffect(() => {
    fetchAll()
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchAll()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [fetchAll])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'degraded':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      case 'unhealthy':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      healthy: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      degraded: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      unhealthy: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
    }
    return (
      <Badge className={colors[status] || colors.degraded}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const getCheckIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'database':
        return <Database className="w-4 h-4" />
      case 'memory':
        return <Cpu className="w-4 h-4" />
      case 'api routes':
        return <Server className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    
    const parts: string[] = []
    if (days > 0) parts.push(`${days}d`)
    if (hours > 0) parts.push(`${hours}h`)
    parts.push(`${mins}m`)
    
    return parts.join(' ')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-8 h-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-600">Loading system status...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overall Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {health && getStatusIcon(health.status)}
          <div>
            <h2 className="text-xl font-semibold">
              System Status: {health?.status?.charAt(0).toUpperCase()}{health?.status?.slice(1)}
            </h2>
            <p className="text-sm text-gray-500">
              Last updated: {lastUpdated?.toLocaleTimeString() || 'Never'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {health && (
            <Badge variant="outline">
              <Clock className="w-3 h-3 mr-1" />
              Uptime: {formatUptime(health.uptime)}
            </Badge>
          )}
          <Button 
            variant="outline" 
            onClick={() => fetchAll(true)}
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Health Checks */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {health?.checks.map((check) => (
          <Card key={check.name} className="border-gray-200 dark:border-gray-700">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  {getCheckIcon(check.name)}
                  {check.name}
                </CardTitle>
                {getStatusIcon(check.status)}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {check.message}
              </p>
              <div className="flex items-center justify-between">
                {getStatusBadge(check.status)}
                {check.responseTime && (
                  <span className="text-xs text-gray-500">
                    {check.responseTime}ms
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Error Statistics */}
      {errorStats && (
        <Card className="border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bug className="w-5 h-5" />
              Error Statistics
            </CardTitle>
            <CardDescription>
              Recent errors tracked by the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-500">Total Errors</p>
                <p className="text-2xl font-bold">{errorStats.total}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-500">Last Hour</p>
                <p className="text-2xl font-bold">{errorStats.lastHour}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-500">By Type</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {Object.entries(errorStats.byType).map(([type, count]) => (
                    <Badge key={type} variant="outline" className="text-xs">
                      {type}: {count}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Errors */}
            {errorStats.recentErrors.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Recent Errors</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {errorStats.recentErrors.slice(0, 10).map((error, index) => (
                    <div 
                      key={index}
                      className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-800 dark:text-red-300">
                            {error.message}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {error.type}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(error.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        {error.count > 1 && (
                          <Badge className="bg-red-100 text-red-800 text-xs">
                            x{error.count}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {errorStats.recentErrors.length === 0 && (
              <Alert className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <AlertDescription className="text-green-700 dark:text-green-300">
                  No errors have been recorded. The system is running smoothly.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* System Info */}
      {health && (
        <Card className="border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="w-5 h-5" />
              System Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">Environment</p>
                <p className="font-medium">{health.environment}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Version</p>
                <p className="font-medium">{health.version}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Server Time</p>
                <p className="font-medium">{new Date(health.timestamp).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default SystemHealthMonitor
