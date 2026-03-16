/**
 * Session Management Module
 * 
 * Features:
 * - Track user login/logout times
 * - Calculate session duration
 * - Support for multiple session reasons (manual, inactivity, forced)
 */

import { db } from './db'

// Configuration
export const SESSION_CONFIG = {
  INACTIVITY_TIMEOUT_MINUTES: 30,  // Auto logout after 30 minutes of inactivity
  WARNING_BEFORE_MINUTES: 5,       // Show warning 5 minutes before logout
  SESSION_CHECK_INTERVAL_MS: 60000, // Check session every minute
}

export interface SessionInfo {
  sessionId: string
  userId: string
  userType: 'student' | 'admin'
  identifier: string
  userName: string
  loginAt: Date
  isActive: boolean
}

export interface SessionStats {
  totalSessions: number
  activeSessions: number
  studentSessions: number
  adminSessions: number
  averageDuration: number
}

/**
 * Create a new session when user logs in
 */
export async function createSession(
  userId: string,
  userType: 'student' | 'admin',
  identifier: string,
  userName: string,
  ipAddress?: string,
  userAgent?: string
): Promise<SessionInfo> {
  const session = await db.userSession.create({
    data: {
      userId,
      userType,
      identifier: identifier.toLowerCase(),
      userName,
      loginAt: new Date(),
      ipAddress,
      userAgent,
      isActive: true,
    }
  })

  return {
    sessionId: session.id,
    userId: session.userId,
    userType: session.userType as 'student' | 'admin',
    identifier: session.identifier,
    userName: session.userName,
    loginAt: session.loginAt,
    isActive: session.isActive,
  }
}

/**
 * End a session when user logs out
 */
export async function endSession(
  sessionId: string,
  reason: 'manual' | 'inactivity' | 'forced' = 'manual'
): Promise<{ success: boolean; duration: number }> {
  const session = await db.userSession.findUnique({
    where: { id: sessionId }
  })

  if (!session) {
    return { success: false, duration: 0 }
  }

  const logoutAt = new Date()
  const duration = Math.floor((logoutAt.getTime() - session.loginAt.getTime()) / 1000)

  await db.userSession.update({
    where: { id: sessionId },
    data: {
      logoutAt,
      sessionDuration: duration,
      isActive: false,
      logoutReason: reason,
    }
  })

  return { success: true, duration }
}

/**
 * End all active sessions for a user (for forced logout)
 */
export async function endAllUserSessions(
  userId: string,
  userType: 'student' | 'admin',
  reason: 'forced' | 'inactivity' = 'forced'
): Promise<number> {
  const activeSessions = await db.userSession.findMany({
    where: {
      userId,
      userType,
      isActive: true,
    }
  })

  const logoutAt = new Date()

  for (const session of activeSessions) {
    const duration = Math.floor((logoutAt.getTime() - session.loginAt.getTime()) / 1000)
    
    await db.userSession.update({
      where: { id: session.id },
      data: {
        logoutAt,
        sessionDuration: duration,
        isActive: false,
        logoutReason: reason,
      }
    })
  }

  return activeSessions.length
}

/**
 * Get active sessions for a user
 */
export async function getActiveSessions(
  userId: string,
  userType: 'student' | 'admin'
): Promise<SessionInfo[]> {
  const sessions = await db.userSession.findMany({
    where: {
      userId,
      userType,
      isActive: true,
    },
    orderBy: { loginAt: 'desc' }
  })

  return sessions.map(s => ({
    sessionId: s.id,
    userId: s.userId,
    userType: s.userType as 'student' | 'admin',
    identifier: s.identifier,
    userName: s.userName,
    loginAt: s.loginAt,
    isActive: s.isActive,
  }))
}

/**
 * Get session history with pagination
 */
export async function getSessionHistory(options: {
  userId?: string
  userType?: 'student' | 'admin'
  isActive?: boolean
  limit?: number
  offset?: number
}) {
  const { userId, userType, isActive, limit = 50, offset = 0 } = options

  const where: Record<string, unknown> = {}
  if (userId) where.userId = userId
  if (userType) where.userType = userType
  if (isActive !== undefined) where.isActive = isActive

  const sessions = await db.userSession.findMany({
    where,
    orderBy: { loginAt: 'desc' },
    take: limit,
    skip: offset,
  })

  const total = await db.userSession.count({ where })

  return { sessions, total }
}

/**
 * Get session statistics
 */
export async function getSessionStats(): Promise<SessionStats> {
  const [totalSessions, activeSessions, studentSessions, adminSessions, sessions] = await Promise.all([
    db.userSession.count(),
    db.userSession.count({ where: { isActive: true } }),
    db.userSession.count({ where: { userType: 'student' } }),
    db.userSession.count({ where: { userType: 'admin' } }),
    db.userSession.findMany({
      where: {
        sessionDuration: { not: null },
      },
      select: { sessionDuration: true },
    }),
  ])

  const totalDuration = sessions.reduce((sum, s) => sum + (s.sessionDuration || 0), 0)
  const averageDuration = sessions.length > 0 ? Math.floor(totalDuration / sessions.length) : 0

  return {
    totalSessions,
    activeSessions,
    studentSessions,
    adminSessions,
    averageDuration,
  }
}

/**
 * Get currently active users (for admin dashboard)
 */
export async function getActiveUsers() {
  const activeSessions = await db.userSession.findMany({
    where: { isActive: true },
    orderBy: { loginAt: 'desc' },
  })

  return activeSessions.map(session => ({
    id: session.id,
    userId: session.userId,
    userType: session.userType,
    identifier: session.identifier,
    userName: session.userName,
    loginAt: session.loginAt,
    ipAddress: session.ipAddress,
    duration: Math.floor((Date.now() - session.loginAt.getTime()) / 1000),
  }))
}

/**
 * Format duration in human-readable format
 */
export function formatSessionDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} second${seconds !== 1 ? 's' : ''}`
  }
  
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  
  if (minutes < 60) {
    return `${minutes} min${minutes !== 1 ? 's' : ''}${remainingSeconds > 0 ? ` ${remainingSeconds}s` : ''}`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  
  if (hours < 24) {
    return `${hours} hr${hours !== 1 ? 's' : ''}${remainingMinutes > 0 ? ` ${remainingMinutes} min` : ''}`
  }
  
  const days = Math.floor(hours / 24)
  const remainingHours = hours % 24
  
  return `${days} day${days !== 1 ? 's' : ''}${remainingHours > 0 ? ` ${remainingHours} hr` : ''}`
}
