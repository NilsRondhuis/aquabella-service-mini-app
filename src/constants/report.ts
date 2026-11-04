import type { ServiceRecordCreate, WorkResult } from '../api/types'

export const WORK_RESULT_LABELS: Record<WorkResult, string> = {
  done: 'Виконано',
  partial: 'Частково',
  not_done: 'Не виконано',
  need_parts: 'Потрібні запчастини',
}

export const REPORT_STATUS_LABELS: Record<ServiceRecordCreate['status'], string> = {
  green: '🟢 Норма',
  yellow: '🟡 Є зауваження',
  red: '🔴 Критично',
}
