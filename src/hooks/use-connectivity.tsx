'use client'

import { useState, useEffect, useCallback } from 'react'

/**
 * Hook to monitor frontend-backend connectivity
 * 
 * Tests connection status and provides health monitoring
 */

interface ConnectivityStatus {
  isConnected: boolean
  lastChecked: Date | null
  latency: number | null
  error: string | null
  backendStatus: 'healthy' | 'degraded' | 'unhealthy' | 'unknown'
}

interface UseConnectivityOptions {
  checkInterval?: number // milliseconds
  onError?: (error: string) => void
  onReconnect?: () => void
}

export function useConnectivity(options: UseConnectivityOptions = {}) {
  const { checkInterval = 30000, onError, onReconnect } = options
  
  const [status, setStatus] = useState<ConnectivityStatus>({
    isConnected: false,
    lastChecked: null,
    latency: null,
    error: null,
    backendStatus: 'unknown'
  })

  const [isChecking, setIsChecking] = useState(false)

  const checkConnectivity = useCallback(async () => {
    setIsChecking(true)
    const startTime = performance.now()
    
    try {
      // Use the health endpoint for a lightweight check
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout
      
      const response = await fetch('/api/health?check=ping', {
        method: 'GET',
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      
      const latency = Math.round(performance.now() - startTime)
      
      if (response.ok) {
        const data = await response.json()
        
        setStatus(prev => {
          const wasDisconnected = !prev.isConnected
          const newState: ConnectivityStatus = {
            isConnected: true,
            lastChecked: new Date(),
            latency,
            error: null,
            backendStatus: data.status || 'healthy'
          }
          
          // Trigger reconnect callback if was disconnected
          if (wasDisconnected && onReconnect) {
            onReconnect()
          }
          
          return newState
        })
      } else {
        const errorMsg = `Server returned ${response.status}`
        setStatus(prev => {
          if (prev.isConnected && onError) {
            onError(errorMsg)
          }
          return {
            isConnected: false,
            lastChecked: new Date(),
            latency,
            error: errorMsg,
            backendStatus: 'unhealthy'
          }
        })
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Connection failed'
      
      setStatus(prev => {
        if (prev.isConnected && onError) {
          onError(errorMsg)
        }
        return {
          isConnected: false,
          lastChecked: new Date(),
          latency: null,
          error: errorMsg,
          backendStatus: 'unknown'
        }
      })
    } finally {
      setIsChecking(false)
    }
  }, [onError, onReconnect])

  // Initial check
  useEffect(() => {
    checkConnectivity()
  }, [checkConnectivity])

  // Periodic checks
  useEffect(() => {
    const interval = setInterval(checkConnectivity, checkInterval)
    return () => clearInterval(interval)
  }, [checkConnectivity, checkInterval])

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => {
      checkConnectivity()
    }
    
    const handleOffline = () => {
      setStatus(prev => ({
        ...prev,
        isConnected: false,
        error: 'Browser is offline',
        backendStatus: 'unknown'
      }))
    }
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [checkConnectivity])

  return {
    ...status,
    isChecking,
    checkNow: checkConnectivity
  }
}

/**
 * Hook to test API endpoint connectivity
 */
export function useApiTest() {
  const [results, setResults] = useState<Record<string, { 
    status: 'success' | 'error' | 'pending'
    message: string
    duration?: number 
  }>>({})

  const testEndpoint = useCallback(async (
    name: string, 
    url: string, 
    options?: RequestInit
  ) => {
    setResults(prev => ({
      ...prev,
      [name]: { status: 'pending', message: 'Testing...' }
    }))

    const startTime = performance.now()
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers
        }
      })
      
      const duration = Math.round(performance.now() - startTime)
      
      if (response.ok) {
        setResults(prev => ({
          ...prev,
          [name]: { 
            status: 'success', 
            message: `OK (${response.status})`,
            duration 
          }
        }))
      } else {
        setResults(prev => ({
          ...prev,
          [name]: { 
            status: 'error', 
            message: `Failed (${response.status})`,
            duration 
          }
        }))
      }
    } catch (error) {
      const duration = Math.round(performance.now() - startTime)
      setResults(prev => ({
        ...prev,
        [name]: { 
          status: 'error', 
          message: error instanceof Error ? error.message : 'Request failed',
          duration 
        }
      }))
    }
  }, [])

  const testAllEndpoints = useCallback(async () => {
    const endpoints = [
      { name: 'Health', url: '/api/health?check=ping' },
      { name: 'Students', url: '/api/students' },
      { name: 'Courses', url: '/api/courses' },
      { name: 'Results', url: '/api/results' },
      { name: 'Payments', url: '/api/payments' },
      { name: 'Error Log', url: '/api/log-error' }
    ]

    // Run all tests in parallel
    await Promise.all(
      endpoints.map(ep => testEndpoint(ep.name, ep.url))
    )
  }, [testEndpoint])

  const clearResults = useCallback(() => {
    setResults({})
  }, [])

  return {
    results,
    testEndpoint,
    testAllEndpoints,
    clearResults
  }
}

/**
 * Component to display connectivity status
 */
export function ConnectivityIndicator() {
  const { isConnected, latency, backendStatus, isChecking, checkNow } = useConnectivity({
    checkInterval: 60000 // Check every minute
  })

  return (
    <div 
      className="flex items-center gap-2 cursor-pointer"
      onClick={checkNow}
      title={isConnected ? `Connected (${latency}ms)` : 'Disconnected'}
    >
      {isChecking ? (
        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
      ) : isConnected ? (
        <div className={`w-2 h-2 rounded-full ${
          backendStatus === 'healthy' ? 'bg-green-500' : 
          backendStatus === 'degraded' ? 'bg-yellow-500' : 
          'bg-orange-500'
        }`} />
      ) : (
        <div className="w-2 h-2 rounded-full bg-red-500" />
      )}
      <span className="text-xs text-gray-500">
        {isConnected ? `${latency}ms` : 'Offline'}
      </span>
    </div>
  )
}

export default useConnectivity
