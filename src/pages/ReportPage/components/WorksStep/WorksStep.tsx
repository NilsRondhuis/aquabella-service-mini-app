import type { WorkResult } from '../../../../api/types'
import { Checkbox } from '../../../../components/UI/Checkbox'
import { ChoiceGroup } from '../../../../components/UI/ChoiceGroup'
import { Input } from '../../../../components/UI/Input'
import { Placeholder } from '../../../../components/UI/Placeholder'
import { Section } from '../../../../components/UI/Section'
import { WORK_RESULT_LABELS } from '../../../../constants/report'
import { REPORT_LIMITS, type WorkEntry } from '../../reportForm'
import type { WorksStepProps } from './WorksStep.types'
import styles from './WorksStep.module.scss'

const RESULT_OPTIONS = (Object.keys(WORK_RESULT_LABELS) as WorkResult[]).map((value) => ({
  value,
  label: WORK_RESULT_LABELS[value],
}))

/** Step 2: which work was done and with what result. Only checked items go into the request */
export const WorksStep = ({ workTypes, works, errors, onChange }: WorksStepProps) => {
  const sorted = [...workTypes].sort((a, b) => a.order - b.order)

  const toggle = (key: string, checked: boolean) =>
    onChange(
      checked
        ? { ...works, [key]: { result: 'done', note: '' } }
        : Object.fromEntries(Object.entries(works).filter(([workKey]) => workKey !== key)),
    )

  const update = (key: string, patch: Partial<WorkEntry>) => onChange({ ...works, [key]: { ...works[key], ...patch } })

  return (
    <Section header="Роботи" footer="Відмітьте роботи, які виконувались, і вкажіть результат">
      {sorted.length ? (
        sorted.map((workType) => {
          const entry = works[workType.key]
          return (
            <div key={workType.key}>
              <Checkbox
                label={workType.label}
                checked={Boolean(entry)}
                onChange={(checked) => toggle(workType.key, checked)}
              />
              {entry && (
                <div className={styles.details}>
                  <ChoiceGroup
                    label="Результат"
                    options={RESULT_OPTIONS}
                    value={entry.result}
                    onChange={(result) => update(workType.key, { result })}
                  />
                  <Input
                    label="Примітка"
                    placeholder="Необов'язково"
                    maxLength={REPORT_LIMITS.WORK_NOTE}
                    value={entry.note}
                    onChange={(event) => update(workType.key, { note: event.target.value })}
                    error={errors[`works.${workType.key}.note`]}
                  />
                </div>
              )}
            </div>
          )
        })
      ) : (
        <Placeholder compact title="Робіт у довіднику немає" />
      )}
    </Section>
  )
}
