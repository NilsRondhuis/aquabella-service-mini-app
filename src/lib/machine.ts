import type { Machine, MachineComponent, MetricDefinition, MetricValue } from '../api/types'
import { daysSince, formatNumber, pluralDays } from './format'
import { MEMBRANE_METRIC_KEYS, MEMBRANE_WARNING_RATIO } from '../constants/machine'

/** "№3 · Космос" */
export const getMachineTitle = ({ number, name }: Pick<Machine, 'number' | 'name'>) => `№${number} · ${name}`

/** Machine from related data (stats, incident): the backend returns a deleted one incomplete */
export const getLinkedMachineTitle = ({ number, name }: { number?: number; name?: string }) =>
  number === undefined ? (name ?? 'Автомат видалено') : getMachineTitle({ number, name: name ?? '' })

/** Component replacement state: "replace in N days" / "overdue". null — no date or period */
export const getComponentReplacement = ({ installedAt, replaceEveryDays }: MachineComponent) => {
  if (!installedAt || !replaceEveryDays) return null

  const daysFromInstall = daysSince(installedAt)
  const daysLeft = replaceEveryDays - daysFromInstall
  return {
    daysFromInstall,
    daysLeft,
    isOverdue: daysLeft < 0,
    text: daysLeft < 0 ? `прострочено на ${pluralDays(-daysLeft)}` : `заміна через ${pluralDays(daysLeft)}`,
  }
}

/** Value outside the dictionary's min/max range */
export const isMetricOutOfRange = (value: MetricValue['value'], definition: MetricDefinition | undefined) => {
  if (typeof value !== 'number' || !definition) return false
  const { min, max } = definition
  return (min !== undefined && value < min) || (max !== undefined && value > max)
}

export const formatMetricValue = (value: MetricValue['value'], unit?: string) => {
  if (typeof value === 'boolean') return value ? 'Так' : 'Ні'
  if (typeof value === 'number') return unit ? `${formatNumber(value)} ${unit}` : formatNumber(value)
  return value
}

/** Normal range for the hint: "0,6–1,2 л/хв", "≥ 2 бар" */
export const formatMetricNorm = ({ min, max, unit }: MetricDefinition) => {
  const suffix = unit ? ` ${unit}` : ''
  if (min !== undefined && max !== undefined) return `${formatNumber(min)}–${formatNumber(max)}${suffix}`
  if (min !== undefined) return `≥ ${formatNumber(min)}${suffix}`
  if (max !== undefined) return `≤ ${formatNumber(max)}${suffix}`
  return null
}

const getNumericMetric = (metrics: MetricValue[], key: string) => {
  const value = metrics.find((metric) => metric.key === key)?.value
  return typeof value === 'number' ? value : null
}

/** "−30%" / "+88%": change relative to the new membrane */
const formatChange = (current: number, baseline: number) => {
  const percent = Math.round(((current - baseline) / baseline) * 100)
  return `${percent > 0 ? '+' : percent < 0 ? '−' : '±'}${Math.abs(percent)}%`
}

/**
 * Membrane condition: latest report readings vs. new-membrane readings (baseline).
 * "1,4 л/хв (нова 2, −30%) · TDS пермеату 15 ppm (нова 8, +88%)". null — no readings at all
 */
export const getMembraneState = ({ baseline }: MachineComponent, lastMetrics: MetricValue[]) => {
  const performance = getNumericMetric(lastMetrics, MEMBRANE_METRIC_KEYS.performance)
  const tds = getNumericMetric(lastMetrics, MEMBRANE_METRIC_KEYS.tds)
  const parts: string[] = []
  let isWarning = false

  if (performance !== null) {
    const base = baseline?.performance
    // Compare only against a positive baseline — a percentage from zero is undefined
    if (base) {
      parts.push(`${formatNumber(performance)} л/хв (нова ${formatNumber(base)}, ${formatChange(performance, base)})`)
      isWarning ||= (base - performance) / base > MEMBRANE_WARNING_RATIO
    } else {
      parts.push(`${formatNumber(performance)} л/хв`)
    }
  }

  if (tds !== null) {
    const base = baseline?.tds
    if (base) {
      parts.push(`TDS пермеату ${formatNumber(tds)} ppm (нова ${formatNumber(base)}, ${formatChange(tds, base)})`)
      isWarning ||= (tds - base) / base > MEMBRANE_WARNING_RATIO
    } else {
      parts.push(`TDS пермеату ${formatNumber(tds)} ppm`)
    }
  }

  // No report with readings yet — show at least the new-membrane values
  if (!parts.length && (baseline?.performance || baseline?.tds)) {
    const base = [
      baseline.performance && `${formatNumber(baseline.performance)} л/хв`,
      baseline.tds && `TDS пермеату ${formatNumber(baseline.tds)} ppm`,
    ]
    return { text: `нова: ${base.filter(Boolean).join(' · ')}`, isWarning: false }
  }

  return parts.length ? { text: parts.join(' · '), isWarning } : null
}
