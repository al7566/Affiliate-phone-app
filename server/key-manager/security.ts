/**
 * Zero-Trace Security Utilities
 * 
 * Implements critical security measures:
 * - Memory clearing/wiping
 * - Log sanitization
 * - Temporary file cleanup
 * - Secure string handling
 */

import { randomBytes } from "crypto";

/**
 * Patterns that look like API keys, tokens, or sensitive data
 */
const SENSITIVE_PATTERNS = [
  /[a-zA-Z0-9_-]{32,}/g, // Generic API keys (32+ chars)
  /sk-[a-zA-Z0-9]{20,}/g, // OpenAI-style keys
  /ghp_[a-zA-Z0-9]{36}/g, // GitHub Personal Access Tokens
  /gho_[a-zA-Z0-9]{36}/g, // GitHub OAuth tokens
  /AKIA[A-Z0-9]{16}/g, // AWS Access Key IDs
  /eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*/g, // JWT tokens
  /AIza[a-zA-Z0-9_-]{35}/g, // Google Cloud API keys
  /sk_live_[a-zA-Z0-9]{24,}/g, // Stripe live keys
  /sk_test_[a-zA-Z0-9]{24,}/g, // Stripe test keys
];

/**
 * Sanitize a log message by redacting patterns that look like API keys
 */
export function sanitizeLog(message: string): string {
  let sanitized = message;
  
  for (const pattern of SENSITIVE_PATTERNS) {
    sanitized = sanitized.replace(pattern, '***REDACTED***');
  }
  
  return sanitized;
}

/**
 * Securely wipe a string from memory by overwriting it with random data
 * Note: In JavaScript, strings are immutable, so this creates a new buffer
 * and overwrites the original reference. For true memory wiping, use Buffer.
 */
export function secureWipe(value: string | Buffer): void {
  if (typeof value === 'string') {
    // For strings, we can't truly overwrite memory due to immutability
    // But we can clear the reference and let garbage collection handle it
    // For critical security, use Buffer instead
    value = '';
  } else if (Buffer.isBuffer(value)) {
    // For buffers, we can overwrite the memory
    const random = randomBytes(value.length);
    random.copy(value, 0);
    value.fill(0); // Fill with zeros after random data
  }
}

/**
 * Secure wrapper for sensitive string operations
 * Uses Buffer internally for better memory control
 */
export class SecureString {
  private buffer: Buffer;
  
  constructor(value: string) {
    this.buffer = Buffer.from(value, 'utf-8');
  }
  
  /**
   * Get the value (use sparingly)
   */
  getValue(): string {
    return this.buffer.toString('utf-8');
  }
  
  /**
   * Clear the buffer from memory
   */
  clear(): void {
    secureWipe(this.buffer);
    this.buffer = Buffer.alloc(0);
  }
  
  /**
   * Get length without exposing value
   */
  getLength(): number {
    return this.buffer.length;
  }
}

/**
 * Sanitize console output
 * Wraps console methods to automatically redact sensitive data
 */
export const secureConsole = {
  log: (...args: any[]) => {
    const sanitized = args.map(arg => 
      typeof arg === 'string' ? sanitizeLog(arg) : arg
    );
    console.log(...sanitized);
  },
  
  error: (...args: any[]) => {
    const sanitized = args.map(arg => 
      typeof arg === 'string' ? sanitizeLog(arg) : arg
    );
    console.error(...sanitized);
  },
  
  warn: (...args: any[]) => {
    const sanitized = args.map(arg => 
      typeof arg === 'string' ? sanitizeLog(arg) : arg
    );
    console.warn(...sanitized);
  },
  
  info: (...args: any[]) => {
    const sanitized = args.map(arg => 
      typeof arg === 'string' ? sanitizeLog(arg) : arg
    );
    console.info(...sanitized);
  },
};

/**
 * Cleanup temporary files created during key operations
 */
export async function cleanupTempFiles(pattern: string): Promise<void> {
  const { unlink, readdir } = await import('fs/promises');
  const { join } = await import('path');
  const tmpDir = '/tmp';
  
  try {
    const files = await readdir(tmpDir);
    const matchingFiles = files.filter(f => f.includes(pattern));
    
    for (const file of matchingFiles) {
      try {
        await unlink(join(tmpDir, file));
        secureConsole.log(`Cleaned up temp file: ${file}`);
      } catch (err) {
        // File might already be deleted, ignore
      }
    }
  } catch (err) {
    secureConsole.error('Failed to cleanup temp files:', err);
  }
}

/**
 * Execute a function in an isolated context and ensure cleanup
 */
export async function executeIsolated<T>(
  fn: () => Promise<T>,
  cleanup?: () => Promise<void>
): Promise<T> {
  try {
    const result = await fn();
    return result;
  } finally {
    if (cleanup) {
      await cleanup();
    }
  }
}

/**
 * Redact an error message to remove sensitive data
 */
export function sanitizeError(error: Error | unknown): Error {
  if (error instanceof Error) {
    const sanitizedMessage = sanitizeLog(error.message);
    const sanitizedStack = error.stack ? sanitizeLog(error.stack) : undefined;
    
    const sanitizedError = new Error(sanitizedMessage);
    sanitizedError.name = error.name;
    sanitizedError.stack = sanitizedStack;
    
    return sanitizedError;
  }
  
  return new Error(sanitizeLog(String(error)));
}
