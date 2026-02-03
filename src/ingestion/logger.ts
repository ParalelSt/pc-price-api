import * as fs from "fs";
import * as path from "path";

/**
 * Simple logging utility for ingestion operations
 */

const LOG_DIR = path.join(process.cwd(), "data-cache");
const LOG_FILE = path.join(LOG_DIR, "ingestion.log");

export interface LogEntry {
  timestamp: string;
  level: "info" | "warning" | "error";
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Ensure log directory exists
 */
function ensureLogDir(): void {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

/**
 * Log a message
 */
export function log(
  level: "info" | "warning" | "error",
  message: string,
  details?: Record<string, unknown>,
): void {
  ensureLogDir();

  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    details,
  };

  const logLine = JSON.stringify(entry);
  console.log(logLine);

  // Append to log file
  fs.appendFileSync(LOG_FILE, logLine + "\n");
}

/**
 * Log info level
 */
export function logInfo(
  message: string,
  details?: Record<string, unknown>,
): void {
  log("info", message, details);
}

/**
 * Log warning level
 */
export function logWarning(
  message: string,
  details?: Record<string, unknown>,
): void {
  log("warning", message, details);
}

/**
 * Log error level
 */
export function logError(
  message: string,
  details?: Record<string, unknown>,
): void {
  log("error", message, details);
}

/**
 * Get the last update time from log file
 */
export function getLastUpdateTime(componentType: string): string | null {
  ensureLogDir();

  if (!fs.existsSync(LOG_FILE)) {
    return null;
  }

  const logs = fs.readFileSync(LOG_FILE, "utf-8").split("\n");

  for (let i = logs.length - 1; i >= 0; i--) {
    if (!logs[i]) continue;

    try {
      const entry = JSON.parse(logs[i]) as LogEntry;
      if (
        entry.message.includes(`Successfully ingested ${componentType}`) &&
        entry.level === "info"
      ) {
        return entry.timestamp;
      }
    } catch {
      // Skip malformed log entries
    }
  }

  return null;
}
