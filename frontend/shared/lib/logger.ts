/**
 * Frontend logger with configurable log levels.
 *
 * Log levels: debug (0), info (1), warn (2), error (3), fatal (4).
 * Configured via NEXT_PUBLIC_LOG_LEVEL env var or localStorage key "logLevel".
 * Defaults to "info" in production, "debug" in development.
 */

type Level = "debug" | "info" | "warn" | "error" | "fatal";

const LEVELS: Record<Level, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4,
};

const LEVEL_NAMES: Level[] = ["debug", "info", "warn", "error", "fatal"];

/** Resolve the effective log level from env → localStorage → environment default. */
function resolveLevel(): number {
  // 1. Env var (server-side next config)
  if (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_LOG_LEVEL) {
    const level = process.env.NEXT_PUBLIC_LOG_LEVEL.toLowerCase() as Level;
    if (level in LEVELS) return LEVELS[level];
  }

  // 2. localStorage (browser-only, allows runtime override without rebuild)
  if (typeof window !== "undefined") {
    try {
      const stored = (window.localStorage.getItem("logLevel") ?? "").toLowerCase() as Level;
      if (stored in LEVELS) return LEVELS[stored];
    } catch {
      // localStorage may be blocked (private browsing, permission denied)
    }
  }

  // 3. Environment default
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "development") {
    return LEVELS.debug;
  }

  return LEVELS.info;
}

let cachedLevel: number | undefined;

function getLevel(): number {
  if (cachedLevel === undefined) {
    cachedLevel = resolveLevel();
  }
  return cachedLevel;
}

/** Reset the cached level (call after changing localStorage at runtime). */
export function resetLogLevel(): void {
  cachedLevel = undefined;
}

function shouldLog(level: Level): boolean {
  return LEVELS[level] >= getLevel();
}

function formatMessage(level: Level, event: string, data?: unknown): string {
  // Start with data so level/event always win at the end
  const payload: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
  };

  if (data !== undefined) {
    if (typeof data === "object" && data !== null && !Array.isArray(data)) {
      Object.assign(payload, data as Record<string, unknown>);
    } else {
      payload.data = data;
    }
  }

  // Always set last — never overwrite these
  payload.level = level;
  payload.event = event;

  return JSON.stringify(payload);
}

/**
 * Structured JSON logger for browser / Next.js.
 *
 * Usage:
 *   import { logger } from "@/shared/lib/logger";
 *   logger.info("cart.added", { productId: 42 });
 *   logger.error("api.failed", new Error("timeout"), { path: "/orders" });
 */
export const logger = {
  debug(event: string, data?: unknown): void {
    if (!shouldLog("debug")) return;
    console.debug(formatMessage("debug", event, data));
  },

  info(event: string, data?: unknown): void {
    if (!shouldLog("info")) return;
    console.info(formatMessage("info", event, data));
  },

  warn(event: string, data?: unknown): void {
    if (!shouldLog("warn")) return;
    console.warn(formatMessage("warn", event, data));
  },

  error(event: string, data?: unknown): void {
    if (!shouldLog("error")) return;
    console.error(formatMessage("error", event, data));
  },

  fatal(event: string, data?: unknown): void {
    if (!shouldLog("fatal")) return;
    console.error(formatMessage("fatal", event, data));
  },
};
