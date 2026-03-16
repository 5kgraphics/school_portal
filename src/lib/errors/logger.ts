/**
 * Error Logging Service
 * 
 * Provides centralized logging for the application
 */

// ============================================
// LOG LEVELS
// ============================================

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

// ============================================
// LOG ENTRY INTERFACE
// ============================================

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  context?: string
  data?: Record<string, unknown>
  error?: {
    name: string
    message: string
    stack?: string
  }
  request?: {
    method?: string
    url?: string
    ip?: string
    userAgent?: string
  }
  user?: {
    id?: string
    email?: string
    role?: string
  }
}

// ============================================
// LOGGER CONFIGURATION
// ============================================

interface LoggerConfig {
  level: LogLevel
  context?: string
  includeTimestamp: boolean
  includeStackTrace: boolean
  logToConsole: boolean
  logToFile: boolean
  logFilePath?: string
}

const defaultConfig: LoggerConfig = {
  level: process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG,
  includeTimestamp: true,
  includeStackTrace: true,
  logToConsole: true,
  logToFile: false,
}

// ============================================
// LOG LEVEL PRIORITY
// ============================================

const logLevelPriority: Record<LogLevel, number> = {
  [LogLevel.DEBUG]: 0,
  [LogLevel.INFO]: 1,
  [LogLevel.WARN]: 2,
  [LogLevel.ERROR]: 3,
  [LogLevel.FATAL]: 4,
}

// ============================================
// LOGGER CLASS
// ============================================

class Logger {
  private config: LoggerConfig
  private context: string

  constructor(context: string = 'App', config: Partial<LoggerConfig> = {}) {
    this.context = context
    this.config = { ...defaultConfig, ...config }
  }

  private shouldLog(level: LogLevel): boolean {
    return logLevelPriority[level] >= logLevelPriority[this.config.level]
  }

  private formatEntry(
    level: LogLevel,
    message: string,
    data?: Record<string, unknown>
  ): LogEntry {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context: this.context,
    }

    if (data) {
      // Check if there's an error object in data
      if (data.error instanceof Error) {
        entry.error = {
          name: data.error.name,
          message: data.error.message,
          stack: this.config.includeStackTrace ? data.error.stack : undefined,
        }
        delete data.error
      }
      entry.data = data
    }

    return entry
  }

  private formatOutput(entry: LogEntry): string {
    const parts = [
      `[${entry.timestamp}]`,
      `[${entry.level}]`,
      `[${entry.context}]`,
      entry.message,
    ]

    if (entry.data) {
      parts.push(JSON.stringify(entry.data, null, 2))
    }

    if (entry.error && this.config.includeStackTrace) {
      parts.push(`\nError: ${entry.error.name}: ${entry.error.message}`)
      if (entry.error.stack) {
        parts.push(`\nStack: ${entry.error.stack}`)
      }
    }

    return parts.join(' ')
  }

  private log(entry: LogEntry): void {
    if (!this.shouldLog(entry.level)) {
      return
    }

    if (this.config.logToConsole) {
      const output = this.formatOutput(entry)
      
      switch (entry.level) {
        case LogLevel.DEBUG:
          console.debug(output)
          break
        case LogLevel.INFO:
          console.info(output)
          break
        case LogLevel.WARN:
          console.warn(output)
          break
        case LogLevel.ERROR:
        case LogLevel.FATAL:
          console.error(output)
          break
      }
    }

    // In production, you could send to external logging service
    // like Datadog, Sentry, LogRocket, etc.
    if (process.env.NODE_ENV === 'production') {
      this.sendToExternalService(entry)
    }
  }

  private sendToExternalService(entry: LogEntry): void {
    // Placeholder for external logging service integration
    // Implement integration with Sentry, Datadog, etc.
    if (entry.level === LogLevel.ERROR || entry.level === LogLevel.FATAL) {
      // Example: Sentry capture
      // Sentry.captureException(new Error(entry.message), {
      //   extra: entry.data,
      //   tags: { context: entry.context }
      // })
    }
  }

  debug(message: string, data?: Record<string, unknown>): void {
    this.log(this.formatEntry(LogLevel.DEBUG, message, data))
  }

  info(message: string, data?: Record<string, unknown>): void {
    this.log(this.formatEntry(LogLevel.INFO, message, data))
  }

  warn(message: string, data?: Record<string, unknown>): void {
    this.log(this.formatEntry(LogLevel.WARN, message, data))
  }

  error(message: string, data?: Record<string, unknown>): void {
    this.log(this.formatEntry(LogLevel.ERROR, message, data))
  }

  fatal(message: string, data?: Record<string, unknown>): void {
    this.log(this.formatEntry(LogLevel.FATAL, message, data))
  }

  // Create a child logger with additional context
  child(childContext: string): Logger {
    return new Logger(`${this.context}:${childContext}`, this.config)
  }
}

// ============================================
// GLOBAL LOGGER INSTANCES
// ============================================

export const logger = new Logger('App')
export const apiLogger = new Logger('API')
export const dbLogger = new Logger('Database')
export const authLogger = new Logger('Auth')

// ============================================
// CONVENIENCE FUNCTIONS
// ============================================

export function logDebug(message: string, data?: Record<string, unknown>): void {
  logger.debug(message, data)
}

export function logInfo(message: string, data?: Record<string, unknown>): void {
  logger.info(message, data)
}

export function logWarn(message: string, data?: Record<string, unknown>): void {
  logger.warn(message, data)
}

export function logError(message: string, data?: Record<string, unknown>): void {
  logger.error(message, data)
}

export function logFatal(message: string, data?: Record<string, unknown>): void {
  logger.fatal(message, data)
}

// ============================================
// ERROR TRACKING
// ============================================

interface ErrorTrackerConfig {
  enabled: boolean
  environment: string
  version: string
}

const errorTrackerConfig: ErrorTrackerConfig = {
  enabled: process.env.NODE_ENV === 'production',
  environment: process.env.NODE_ENV || 'development',
  version: process.env.npm_package_version || '1.0.0',
}

/**
 * Track an error for monitoring
 */
export function trackError(
  error: Error,
  context?: {
    user?: { id: string; email?: string; role?: string }
    request?: { method: string; url: string; ip?: string }
    tags?: Record<string, string>
    extra?: Record<string, unknown>
  }
): void {
  if (!errorTrackerConfig.enabled) {
    return
  }

  // In production, integrate with error tracking service
  // Example: Sentry, Bugsnag, etc.
  logError('Error tracked', {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
    context,
    environment: errorTrackerConfig.environment,
    version: errorTrackerConfig.version,
  })
}

/**
 * Track a performance metric
 */
export function trackPerformance(
  operation: string,
  duration: number,
  metadata?: Record<string, unknown>
): void {
  logger.debug(`Performance: ${operation}`, {
    duration: `${duration}ms`,
    ...metadata,
  })
}

/**
 * Measure execution time of an async function
 */
export async function measurePerformance<T>(
  operation: string,
  fn: () => Promise<T>
): Promise<T> {
  const start = performance.now()
  try {
    const result = await fn()
    const duration = performance.now() - start
    trackPerformance(operation, duration, { success: true })
    return result
  } catch (error) {
    const duration = performance.now() - start
    trackPerformance(operation, duration, { success: false })
    throw error
  }
}

export default Logger
