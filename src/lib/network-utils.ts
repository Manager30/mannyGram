/**
 * Network error utilities and detection
 */

export enum NetworkErrorType {
  TIMEOUT = 'TIMEOUT',
  DNS_FAILED = 'DNS_FAILED',
  CONNECTION_REFUSED = 'CONNECTION_REFUSED',
  NO_INTERNET = 'NO_INTERNET',
  CORS_ERROR = 'CORS_ERROR',
  UNKNOWN = 'UNKNOWN'
}

/**
 * Detect the type of network error from browser/fetch error
 */
export function detectNetworkErrorType(error: any): NetworkErrorType {
  const message = error?.message || error?.toString() || ''
  const errorName = error?.name || ''

  // Check for specific error patterns
  if (
    message.includes('Network request failed') ||
    message.includes('Failed to fetch') ||
    message.includes('ERR_CONNECTION_TIMED_OUT')
  ) {
    return NetworkErrorType.TIMEOUT
  }

  if (
    message.includes('ERR_NAME_NOT_RESOLVED') ||
    message.includes('getaddrinfo') ||
    message.includes('DNS')
  ) {
    return NetworkErrorType.DNS_FAILED
  }

  if (
    message.includes('ERR_CONNECTION_REFUSED') ||
    message.includes('ECONNREFUSED')
  ) {
    return NetworkErrorType.CONNECTION_REFUSED
  }

  if (
    message.includes('Network is unreachable') ||
    message.includes('No internet') ||
    errorName === 'NetworkError'
  ) {
    return NetworkErrorType.NO_INTERNET
  }

  if (
    message.includes('CORS') ||
    message.includes('cross-origin') ||
    message.includes('ERR_BLOCKED_BY_RESPONSE')
  ) {
    return NetworkErrorType.CORS_ERROR
  }

  return NetworkErrorType.UNKNOWN
}

/**
 * Get a user-friendly error message
 */
export function getNetworkErrorMessage(errorType: NetworkErrorType): string {
  const messages: Record<NetworkErrorType, string> = {
    [NetworkErrorType.TIMEOUT]: 'Connection timed out. Please check your internet connection.',
    [NetworkErrorType.DNS_FAILED]: 'Unable to resolve the server address. Please check your internet.',
    [NetworkErrorType.CONNECTION_REFUSED]: 'Cannot connect to the server. It may be temporarily down.',
    [NetworkErrorType.NO_INTERNET]: 'No internet connection detected. Please check your network.',
    [NetworkErrorType.CORS_ERROR]: 'Cross-origin request error. This is a security restriction.',
    [NetworkErrorType.UNKNOWN]: 'An unexpected network error occurred. Please try again.'
  }
  return messages[errorType]
}

/**
 * Fetch with timeout and retry
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit & { timeout?: number; maxRetries?: number } = {}
): Promise<Response> {
  const { timeout = 10000, maxRetries = 3, ...fetchOptions } = options
  let lastError: Error | null = null

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal
      })

      clearTimeout(timeoutId)
      return response
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      const errorType = detectNetworkErrorType(lastError)

      // Don't retry on CORS errors
      if (errorType === NetworkErrorType.CORS_ERROR) {
        throw lastError
      }

      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries - 1) {
        const delay = Math.pow(2, attempt + 1) * 1000 // 2s, 4s, 8s...
        console.debug(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }

  throw lastError || new Error('Max retries exceeded')
}

/**
 * Check if the device is online
 */
export function isOnline(): boolean {
  return typeof window !== 'undefined' && navigator.onLine
}

/**
 * Monitor network status changes
 */
export function onNetworkStatusChange(callback: (isOnline: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {}

  const handleOnline = () => callback(true)
  const handleOffline = () => callback(false)

  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)

  return () => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  }
}
