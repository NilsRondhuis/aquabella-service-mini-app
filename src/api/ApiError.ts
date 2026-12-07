import type { components } from './schema'

type ErrorBody = components['schemas']['Error']

const isErrorBody = (value: unknown): value is ErrorBody =>
  typeof value === 'object' && value !== null && 'message' in value

/** API error. `status: 0` means the network is unreachable */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }

  static fromResponse(response: Response, body: unknown) {
    return ApiError.fromStatus(response.status, body, response.statusText)
  }

  /** For XHR: status and the parsed response body */
  static fromStatus(status: number, body: unknown, fallbackMessage = '') {
    return new ApiError(status, isErrorBody(body) ? body.message : fallbackMessage)
  }

  static network(cause: unknown) {
    const error = new ApiError(0, 'Network error')
    error.cause = cause
    return error
  }
}

export const isApiError = (error: unknown, status?: number): error is ApiError =>
  error instanceof ApiError && (status === undefined || error.status === status)

/** Generic text for the UI. The backend `message` is for developers and is never shown in the UI (spec §7) */
export const getErrorText = (error: unknown) => {
  if (!(error instanceof ApiError)) return 'Щось пішло не так'

  switch (error.status) {
    case 0:
      return 'Немає з’єднання з сервером. Перевірте інтернет'
    case 401:
      return 'Відкрийте застосунок через бота'
    case 403:
      return 'Недостатньо прав'
    case 404:
      return 'Не знайдено'
    default:
      return error.status >= 500 ? 'Помилка сервера. Спробуйте пізніше' : 'Щось пішло не так'
  }
}
