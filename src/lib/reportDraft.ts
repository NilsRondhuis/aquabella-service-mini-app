/** Ключ чернетки звіту в localStorage (§5 ТЗ, S3): один звіт — одна задача */
export const getReportDraftKey = (taskId: string) => `report:${taskId}`

/** Версія формату чернетки: несумісну стару чернетку ігноруємо */
export const REPORT_DRAFT_VERSION = 1
