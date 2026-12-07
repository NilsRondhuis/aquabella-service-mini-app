/** localStorage key for a report draft (spec §5, S3): one report per task */
export const getReportDraftKey = (taskId: string) => `report:${taskId}`

/** Draft format version: an incompatible old draft is ignored */
export const REPORT_DRAFT_VERSION = 1
