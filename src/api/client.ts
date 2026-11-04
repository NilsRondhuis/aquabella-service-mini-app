import createClient, { type Middleware } from 'openapi-fetch'
import { getRawInitData } from '../lib/telegram'
import { ApiError } from './ApiError'
import type { paths } from './schema'

// У dev — відносний /api через proxy Vite; у production — VITE_API_URL
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''

/** `tma <initData>` — для запитів поза openapi-fetch (XHR з прогресом, байти фото) */
export const getAuthorizationHeader = () => {
  const initData = getRawInitData()
  return initData ? `tma ${initData}` : undefined
}

const authMiddleware: Middleware = {
  onRequest: ({ request }) => {
    const authorization = getAuthorizationHeader()
    if (authorization) request.headers.set('Authorization', authorization)
    return request
  },
}

export const api = createClient<paths>({ baseUrl: API_BASE_URL })
api.use(authMiddleware)

type ApiResult<T> = { data?: T; error?: unknown; response: Response }

/** Повертає `data` або кидає ApiError — для queryFn / mutationFn */
export const unwrap = async <T>(request: Promise<ApiResult<T>>): Promise<T> => {
  let result: ApiResult<T>
  try {
    result = await request
  } catch (error) {
    throw ApiError.network(error)
  }

  const { data, error, response } = result
  if (!response.ok || error !== undefined) throw ApiError.fromResponse(response, error)
  return data as T
}
