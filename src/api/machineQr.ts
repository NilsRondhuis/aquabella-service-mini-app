import { ApiError } from './ApiError'
import { API_BASE_URL, getAuthorizationHeader } from './client'

export interface MachineQr {
  blob: Blob
  /** Посилання, зашите в QR (заголовок X-Deep-Link). Може бути недоступне без Access-Control-Expose-Headers */
  deepLink: string | null
}

/** GET /api/machines/{id}/qr — PNG з авторизацією, тому не <img src>, а fetch */
export const fetchMachineQr = async (id: string, signal?: AbortSignal): Promise<MachineQr> => {
  const authorization = getAuthorizationHeader()
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/api/machines/${encodeURIComponent(id)}/qr`, {
      headers: authorization ? { Authorization: authorization } : undefined,
      signal,
    })
  } catch (error) {
    throw ApiError.network(error)
  }
  if (!response.ok) throw ApiError.fromStatus(response.status, undefined, response.statusText)

  return { blob: await response.blob(), deepLink: response.headers.get('X-Deep-Link') }
}
