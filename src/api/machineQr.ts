import { ApiError } from './ApiError'
import { API_BASE_URL, getAuthorizationHeader } from './client'

export interface MachineQr {
  blob: Blob
  /** The link encoded in the QR code (X-Deep-Link header). May be unavailable without Access-Control-Expose-Headers */
  deepLink: string | null
}

/** GET /api/machines/{id}/qr — a PNG behind auth, so it is fetched rather than used as <img src> */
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
