'use client'

import { useEffect, useRef, useCallback, useState } from 'react'

interface UseInactivityTimeoutOptions {
  timeoutMinutes?: number
  warningMinutes?: number
  sessionId?: string
  userType?: 'student' | 'admin'
  userId?: string
  onLogout: () => void
  onWarning?: () => void
}

interface InactivityState {
  lastActivity: Date | null
  timeRemaining: number // in seconds
  showWarning: boolean
}

/**
 * Hook to track user activity and auto-logout on inactivity
 */
export function useInactivityTimeout({
  timeoutMinutes = 30,
  warningMinutes = 5,
  sessionId,
  userType,
  userId,
  onLogout,
  onWarning,
}: UseInactivityTimeoutOptions) {
  const [state, setState] = useState<InactivityState>({
    lastActivity: null,
    timeRemaining: timeoutMinutes * 60,
    showWarning: false,
  })

  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const warningRef = useRef<NodeJS.Timeout | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastActivityRef = useRef<Date>(new Date())

  // Logout function
  const performLogout = useCallback(async (reason: 'inactivity' | 'manual' = 'inactivity') => {
    // Clear all timers
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (warningRef.current) clearTimeout(warningRef.current)
    if (intervalRef.current) clearInterval(intervalRef.current)

    // Call logout API if session info is available
    if (sessionId && userType && userId) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            userId,
            userType,
            reason,
          }),
        })
      } catch (error) {
        console.error('Failed to record logout:', error)
      }
    }

    // Call the onLogout callback
    onLogout()
  }, [sessionId, userType, userId, onLogout])

  // Reset timers on activity
  const resetTimers = useCallback(() => {
    const now = new Date()
    lastActivityRef.current = now

    // Clear existing timers
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (warningRef.current) clearTimeout(warningRef.current)

    // Hide warning
    setState(prev => ({ ...prev, showWarning: false, lastActivity: now }))

    // Set warning timer
    warningRef.current = setTimeout(() => {
      setState(prev => ({ ...prev, showWarning: true }))
      if (onWarning) onWarning()
    }, (timeoutMinutes - warningMinutes) * 60 * 1000)

    // Set logout timer
    timeoutRef.current = setTimeout(() => {
      performLogout('inactivity')
    }, timeoutMinutes * 60 * 1000)
  }, [timeoutMinutes, warningMinutes, onWarning, performLogout])

  // Update time remaining display
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - (lastActivityRef.current?.getTime() || 0)) / 1000)
      const remaining = Math.max(0, (timeoutMinutes * 60) - elapsed)
      setState(prev => ({ ...prev, timeRemaining: remaining }))
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [timeoutMinutes])

  // Set up activity listeners
  useEffect(() => {
    // Events to track as user activity
    const events = [
      'mousedown',
      'mousemove',
      'keydown',
      'scroll',
      'touchstart',
      'click',
    ]

    // Throttle function to avoid too many calls
    let throttleTimer: NodeJS.Timeout | null = null
    const throttledReset = () => {
      if (!throttleTimer) {
        throttleTimer = setTimeout(() => {
          resetTimers()
          throttleTimer = null
        }, 60000) // Only reset every minute max
      }
    }

    // Add event listeners
    events.forEach(event => {
      window.addEventListener(event, throttledReset, { passive: true })
    })

    // Set initial timers after a short delay to avoid SSR issues
    const initialTimer = setTimeout(() => {
      resetTimers()
    }, 100)

    // Cleanup
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, throttledReset)
      })
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      if (warningRef.current) clearTimeout(warningRef.current)
      if (throttleTimer) clearTimeout(throttleTimer)
      if (initialTimer) clearTimeout(initialTimer)
    }
  }, [])

  // Manual logout function
  const logout = useCallback(() => {
    performLogout('manual')
  }, [performLogout])

  // Extend session (user clicked "stay logged in")
  const extendSession = useCallback(() => {
    resetTimers()
  }, [resetTimers])

  return {
    ...state,
    logout,
    extendSession,
  }
}

/**
 * Format remaining time for display
 */
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return '0:00'
  
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
