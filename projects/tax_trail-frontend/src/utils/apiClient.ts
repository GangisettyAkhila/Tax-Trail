export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export interface BackendStatus {
  online: boolean
  message: string
}

/**
 * Health check helper to verify connection to FastAPI backend.
 */
export async function checkBackendHealth(): Promise<BackendStatus> {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 3000)

    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal })
    clearTimeout(timeoutId)

    if (res.ok) {
      const data = await res.json()
      if (data.status === 'ok') {
        return { online: true, message: 'Backend connected and operational' }
      }
    }
    return { online: false, message: 'Backend returned unhealthy response' }
  } catch (e: any) {
    if (e.name === 'AbortError') {
      return { online: false, message: 'Backend health check timed out (http://localhost:8000)' }
    }
    return { online: false, message: 'FastAPI backend service is offline. Please start uvicorn on http://localhost:8000' }
  }
}

/**
 * Formats API errors into user-friendly messages.
 */
export function formatApiError(error: any): string {
  if (typeof error === 'string') return error
  if (error?.detail) return error.detail
  if (error?.message) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      return 'Unable to reach TaxTrail server. Ensure FastAPI backend is running on http://localhost:8000'
    }
    return error.message
  }
  return 'An unexpected error occurred while communicating with TaxTrail servers.'
}
