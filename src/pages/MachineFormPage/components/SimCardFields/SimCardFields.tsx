import { Button } from '../../../../components/UI/Button'
import { Input } from '../../../../components/UI/Input'
import { addMonths, getToday } from '../../../../lib/format'
import type { SimCardFieldsProps } from './SimCardFields.types'
import styles from './SimCardFields.module.scss'

const QUICK_PERIODS = [1, 3] as const

/** SIM card block: number and top-up dates. "+1 міс." / "+3 міс." count from the top-up date (or today) */
export const SimCardFields = ({ simKey, title, value, errors, onChange }: SimCardFieldsProps) => (
  <fieldset className={styles.block}>
    <legend className={styles.legend}>{title}</legend>
    <Input
      label="Номер"
      type="tel"
      inputMode="tel"
      placeholder="050 111 22 33"
      value={value.phone}
      onChange={(event) => onChange({ phone: event.target.value })}
      error={errors[`${simKey}.phone`]}
    />
    <Input
      label="Дата поповнення"
      type="date"
      value={value.toppedUpAt}
      onChange={(event) => onChange({ toppedUpAt: event.target.value })}
    />
    <Input
      label="Наступне поповнення"
      type="date"
      min={value.toppedUpAt || undefined}
      value={value.nextTopUpAt}
      onChange={(event) => onChange({ nextTopUpAt: event.target.value })}
      error={errors[`${simKey}.nextTopUpAt`]}
    />
    <div className={styles.quick}>
      {QUICK_PERIODS.map((months) => (
        <Button
          key={months}
          variant="secondary"
          onClick={() => onChange({ nextTopUpAt: addMonths(value.toppedUpAt || getToday(), months) })}
        >
          +{months} міс.
        </Button>
      ))}
    </div>
  </fieldset>
)
