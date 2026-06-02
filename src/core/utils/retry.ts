/**
 * Retry wrapper for Supabase operations.
 * Retries on network errors, timeouts, and 5xx server errors.
 */

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  retryableStatuses?: number[];
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  baseDelayMs: 1000,
  maxDelayMs: 10000,
  retryableStatuses: [408, 429, 500, 502, 503, 504],
};

function isRetryableError(error: any, retryableStatuses: number[]): boolean {
  if (!error) return false;

  // Network errors (no connection)
  if (
    error.message?.includes('network request failed') ||
    error.message?.includes('fetch failed') ||
    error.message?.includes('timeout') ||
    error.message?.includes('TIMED_OUT')
  ) {
    return true;
  }

  // HTTP status-based retry
  if (error.status && retryableStatuses.includes(error.status)) return true;
  if (error.code && retryableStatuses.includes(Number(error.code))) return true;

  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffDelay(attempt: number, baseDelayMs: number, maxDelayMs: number): number {
  const exponential = baseDelayMs * Math.pow(2, attempt - 1);
  const jitter = Math.random() * baseDelayMs;
  return Math.min(exponential + jitter, maxDelayMs);
}

/**
 * Execute an async function with automatic retry on transient failures.
 *
 * Usage:
 *   const { data, error } = await withRetry(() =>
 *     supabase.from('orders').select('*')
 *   );
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: any;

  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      if (attempt === opts.maxAttempts) break;
      if (!isRetryableError(error, opts.retryableStatuses)) break;

      const delay = backoffDelay(attempt, opts.baseDelayMs, opts.maxDelayMs);
      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Check if the error is a network/offline error.
 */
export function isOfflineError(error: any): boolean {
  if (!error?.message) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes('network request failed') ||
    msg.includes('fetch failed') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('eai_again') ||
    msg.includes('getaddrinfo') ||
    msg.includes('connection refused')
  );
}
