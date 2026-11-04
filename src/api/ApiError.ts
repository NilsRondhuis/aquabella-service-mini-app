import type { components } from './schema'

type ErrorBody = components['schemas']['Error']

const isErrorBody = (value: unknown): value is ErrorBody =>
  typeof value === 'object' && value !== null && 'message' in value

/** Помилка API. `status: 0` — мережа недоступна */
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

  /** Для XHR: статус і розібране тіло відповіді */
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

/** Загальний текст для UI. `message` бекенду — для розробника, у UI не показуємо (§7 ТЗ) */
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
