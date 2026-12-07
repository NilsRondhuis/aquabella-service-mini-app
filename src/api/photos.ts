import { ApiError } from './ApiError'
import { API_BASE_URL, getAuthorizationHeader } from './client'
import type { Photo } from './types'

// Photos bypass openapi-fetch: we need upload progress (XHR) and authorized byte downloads

interface UploadOptions {
  /** 0–1 */
  onProgress?: (progress: number) => void
  signal?: AbortSignal
}

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/** POST /api/photos (multipart: file + machineId) with progress */
export const uploadPhoto = (file: Blob, machineId: string, { onProgress, signal }: UploadOptions = {}) =>
  new Promise<Photo>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE_URL}/api/photos`)
    const authorization = getAuthorizationHeader()
    if (authorization) xhr.setRequestHeader('Authorization', authorization)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total)
    }
    xhr.onload = () => {
      const body = parseJson(xhr.responseText)
      if (xhr.status >= 200 && xhr.status < 300) resolve(body as Photo)
      else reject(ApiError.fromStatus(xhr.status, body, xhr.statusText))
    }
    xhr.onerror = () => reject(ApiError.network(new Error('Photo upload failed')))
    xhr.onabort = () => reject(new DOMException('Upload aborted', 'AbortError'))
    signal?.addEventListener('abort', () => xhr.abort(), { once: true })

    const form = new FormData()
    form.append('machineId', machineId)
    form.append('file', file, 'photo.jpg')
    xhr.send(form)
  })

/**
 * GET /api/photos/{id} serves bytes only with Authorization — a plain <img src> will not work.
 * @param url — Photo.url from the backend, e.g. "/api/photos/<id>"
 */
export const fetchPhotoBlob = async (url: string, signal?: AbortSignal) => {
  const authorization = getAuthorizationHeader()
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${url}`, {
      headers: authorization ? { Authorization: authorization } : undefined,
      signal,
    })
  } catch (error) {
    throw ApiError.network(error)
  }
  if (!response.ok) throw ApiError.fromStatus(response.status, undefined, response.statusText)
  return response.blob()
}
