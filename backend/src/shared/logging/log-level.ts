/**
 * Log levels i ubtascending order of severity.
 */
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

const LOG_LEVEL_NAMES: Record<string, LogLevel> = {
  debug: LogLevel.DEBUG,
  info: LogLevel.INFO,
  warn: LogLevel.WARN,
  error: LogLevel.ERROR,
  fatal: LogLevel.FATAL,
};

let cachedLogLevel: LogLevel | undefined;

/**
 * Resolve the configured log level from the LOG_LEVEL env var.
 * Defaults to INFO if not set or invalid.
 */
export function getConfiguredLogLevel(): LogLevel {
  if (cachedLogLevel !== undefined) {
    return cachedLogLevel;
  }

  const raw = (process.env.LOG_LEVEL ?? 'info').toLowerCase().trim();
  const level = LOG_LEVEL_NAMES[raw];

  cachedLogLevel = level ?? LogLevel.INFO;
  return cachedLogLevel;
}

/**
 * Check whether a message at the given level should be logged.
 */
export function shouldLog(level: LogLevel): boolean {
  return level >= getConfiguredLogLevel();
}

/**
 * Reset the cached log level (useful for testing).
 */
export function resetLogLevelCache(): void {
  cachedLogLevel = undefined;
}
