/**
 * Security Module for Login Attempt Tracking and Progressive Blocking
 * 
 * Features:
 * - 3 failed attempts = Warning
 * - Continued attempts within short period = Temporary block
 * - Progressive blocking: Each offense triples the block duration
 * - After 4 blocks = Permanent block until admin intervention
 */

import { db } from './db'

// Configuration constants
const CONFIG = {
  MAX_ATTEMPTS_BEFORE_WARNING: 3,        // Show warning after 3 failed attempts
  MAX_ATTEMPTS_BEFORE_BLOCK: 5,          // Block after 5 failed attempts
  ATTEMPT_WINDOW_MINUTES: 15,            // Time window for counting attempts
  INITIAL_BLOCK_DURATION_MINUTES: 5,     // First block: 5 minutes
  BLOCK_MULTIPLIER: 3,                   // Each subsequent block is 3x longer
  MAX_TEMP_BLOCKS_BEFORE_PERMANENT: 3,   // After 3 temporary blocks, permanent
}

export interface SecurityCheckResult {
  isBlocked: boolean
  isPermanent: boolean
  remainingAttempts: number
  blockExpiresAt?: Date
  warningMessage?: string
  blockReason?: string
}

export interface AttemptResult {
  blocked: boolean
  isPermanent: boolean
  warningShown: boolean
  remainingAttempts: number
  blockExpiresAt?: Date
  message: string
}

/**
 * Check if a user is currently blocked
 */
export async function checkUserBlockStatus(
  identifier: string,
  userType: 'student' | 'admin'
): Promise<SecurityCheckResult> {
  // Check for active block
  const activeBlock = await db.blockedUser.findFirst({
    where: {
      identifier: identifier.toLowerCase(),
      userType,
      OR: [
        { isPermanent: true },
        { blockExpiresAt: { gt: new Date() } }
      ]
    }
  })

  if (activeBlock) {
    return {
      isBlocked: true,
      isPermanent: activeBlock.isPermanent,
      remainingAttempts: 0,
      blockExpiresAt: activeBlock.blockExpiresAt || undefined,
      blockReason: activeBlock.reason || 'Account temporarily locked due to multiple failed login attempts',
      warningMessage: activeBlock.isPermanent 
        ? 'Your account has been permanently locked due to repeated suspicious activity. Please contact the administrator.'
        : `Your account is temporarily locked. Please try again after ${formatTimeRemaining(activeBlock.blockExpiresAt)}.`
    }
  }

  // Check failed attempts count
  const failedAttempt = await db.failedLoginAttempt.findFirst({
    where: {
      identifier: identifier.toLowerCase(),
      userType,
      lastAttempt: {
        gte: new Date(Date.now() - CONFIG.ATTEMPT_WINDOW_MINUTES * 60 * 1000)
      }
    }
  })

  const attemptCount = failedAttempt?.attemptCount || 0
  const remainingAttempts = Math.max(0, CONFIG.MAX_ATTEMPTS_BEFORE_BLOCK - attemptCount)

  return {
    isBlocked: false,
    isPermanent: false,
    remainingAttempts,
    warningMessage: attemptCount >= CONFIG.MAX_ATTEMPTS_BEFORE_WARNING
      ? `Warning: You have ${remainingAttempts} attempt(s) remaining before your account is temporarily locked.`
      : undefined
  }
}

/**
 * Record a failed login attempt
 */
export async function recordFailedAttempt(
  identifier: string,
  userType: 'student' | 'admin',
  ipAddress?: string,
  userAgent?: string
): Promise<AttemptResult> {
  const normalizedIdentifier = identifier.toLowerCase()
  const now = new Date()
  const windowStart = new Date(Date.now() - CONFIG.ATTEMPT_WINDOW_MINUTES * 60 * 1000)

  // Get or create failed attempt record
  let failedAttempt = await db.failedLoginAttempt.findFirst({
    where: {
      identifier: normalizedIdentifier,
      userType,
      lastAttempt: { gte: windowStart }
    }
  })

  if (failedAttempt) {
    // Update existing record
    failedAttempt = await db.failedLoginAttempt.update({
      where: { id: failedAttempt.id },
      data: {
        attemptCount: { increment: 1 },
        ipAddress,
        userAgent,
        lastAttempt: now
      }
    })
  } else {
    // Create new record (reset counter for new window)
    failedAttempt = await db.failedLoginAttempt.create({
      data: {
        identifier: normalizedIdentifier,
        userType,
        ipAddress,
        userAgent,
        attemptCount: 1,
        lastAttempt: now
      }
    })

    // Also clear any old failed attempts records for this user
    await db.failedLoginAttempt.deleteMany({
      where: {
        identifier: normalizedIdentifier,
        userType,
        lastAttempt: { lt: windowStart }
      }
    })
  }

  const attemptCount = failedAttempt.attemptCount
  const remainingAttempts = Math.max(0, CONFIG.MAX_ATTEMPTS_BEFORE_BLOCK - attemptCount)

  // Check if we should block the user
  if (attemptCount >= CONFIG.MAX_ATTEMPTS_BEFORE_BLOCK) {
    return await blockUser(normalizedIdentifier, userType)
  }

  // Show warning after 3 attempts
  const showWarning = attemptCount >= CONFIG.MAX_ATTEMPTS_BEFORE_WARNING

  return {
    blocked: false,
    isPermanent: false,
    warningShown: showWarning,
    remainingAttempts,
    message: showWarning
      ? `Warning: You have ${remainingAttempts} attempt(s) remaining before your account is temporarily locked. Please verify your credentials.`
      : 'Invalid credentials. Please try again.'
  }
}

/**
 * Block a user with progressive blocking logic
 */
async function blockUser(
  identifier: string,
  userType: 'student' | 'admin'
): Promise<AttemptResult> {
  // Get previous block count (expired blocks)
  const previousBlocks = await db.blockedUser.count({
    where: {
      identifier,
      userType,
      isPermanent: false,
      unblockedAt: { not: null }
    }
  })

  // Check if should be permanently blocked
  const currentBlockCount = previousBlocks + 1
  const isPermanent = currentBlockCount > CONFIG.MAX_TEMP_BLOCKS_BEFORE_PERMANENT

  // Calculate block duration (progressive: 5min, 15min, 45min, permanent)
  const blockDuration = isPermanent 
    ? 0 
    : CONFIG.INITIAL_BLOCK_DURATION_MINUTES * Math.pow(CONFIG.BLOCK_MULTIPLIER, previousBlocks)

  const blockExpiresAt = isPermanent ? null : new Date(Date.now() + blockDuration * 60 * 1000)

  // Create block record
  await db.blockedUser.create({
    data: {
      identifier,
      userType,
      blockCount: currentBlockCount,
      blockDuration,
      blockedAt: new Date(),
      blockExpiresAt,
      isPermanent,
      reason: isPermanent
        ? `Permanently blocked after ${currentBlockCount} temporary blocks due to repeated failed login attempts`
        : `Temporarily blocked for ${blockDuration} minutes due to ${CONFIG.MAX_ATTEMPTS_BEFORE_BLOCK} failed login attempts`
    }
  })

  // Clear failed attempts for this user
  await db.failedLoginAttempt.deleteMany({
    where: { identifier, userType }
  })

  if (isPermanent) {
    return {
      blocked: true,
      isPermanent: true,
      warningShown: true,
      remainingAttempts: 0,
      message: 'Your account has been permanently locked due to repeated suspicious activity. Please contact the administrator to restore access.'
    }
  }

  return {
    blocked: true,
    isPermanent: false,
    warningShown: true,
    remainingAttempts: 0,
    blockExpiresAt: blockExpiresAt || undefined,
    message: `Your account has been temporarily locked for ${formatDuration(blockDuration)}. Please try again later.`
  }
}

/**
 * Clear failed attempts on successful login
 */
export async function clearFailedAttempts(
  identifier: string,
  userType: 'student' | 'admin'
): Promise<void> {
  await db.failedLoginAttempt.deleteMany({
    where: {
      identifier: identifier.toLowerCase(),
      userType
    }
  })
}

/**
 * Unblock a user (admin action)
 */
export async function unblockUser(
  identifier: string,
  userType: 'student' | 'admin',
  adminId: string
): Promise<{ success: boolean; message: string }> {
  const block = await db.blockedUser.findFirst({
    where: {
      identifier: identifier.toLowerCase(),
      userType,
      OR: [
        { isPermanent: true },
        { blockExpiresAt: { gt: new Date() } }
      ]
    }
  })

  if (!block) {
    return { success: false, message: 'No active block found for this user' }
  }

  await db.blockedUser.update({
    where: { id: block.id },
    data: {
      unblockedBy: adminId,
      unblockedAt: new Date()
    }
  })

  // Clear any failed attempts
  await clearFailedAttempts(identifier, userType)

  return { success: true, message: 'User has been unblocked successfully' }
}

/**
 * Get all blocked users (for admin dashboard)
 */
export async function getBlockedUsers(includeExpired = false) {
  const where = includeExpired 
    ? {} 
    : {
        OR: [
          { isPermanent: true },
          { blockExpiresAt: { gt: new Date() } }
        ]
      }

  return db.blockedUser.findMany({
    where,
    orderBy: { blockedAt: 'desc' }
  })
}

/**
 * Helper: Format time remaining
 */
function formatTimeRemaining(expiresAt: Date | null | undefined): string {
  if (!expiresAt) return 'indefinitely'
  
  const now = new Date()
  const diff = expiresAt.getTime() - now.getTime()
  
  if (diff <= 0) return 'now'
  
  const minutes = Math.ceil(diff / (1000 * 60))
  
  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  
  if (hours < 24) {
    return `${hours} hour${hours !== 1 ? 's' : ''}${remainingMinutes > 0 ? ` ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}` : ''}`
  }
  
  const days = Math.floor(hours / 24)
  return `${days} day${days !== 1 ? 's' : ''}`
}

/**
 * Helper: Format duration in minutes
 */
function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  
  if (hours < 24) {
    return `${hours} hour${hours !== 1 ? 's' : ''}${remainingMinutes > 0 ? ` ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}` : ''}`
  }
  
  const days = Math.floor(hours / 24)
  return `${days} day${days !== 1 ? 's' : ''}`
}

/**
 * Get client IP from request headers
 */
export function getClientIp(request: Request): string | undefined {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  
  const realIp = request.headers.get('x-real-ip')
  if (realIp) {
    return realIp
  }
  
  return undefined
}

/**
 * Get user agent from request
 */
export function getUserAgent(request: Request): string | undefined {
  return request.headers.get('user-agent') || undefined
}
