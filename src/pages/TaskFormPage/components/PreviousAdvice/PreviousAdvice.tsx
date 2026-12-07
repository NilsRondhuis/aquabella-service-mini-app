import { useState } from 'react'
import { Checkbox } from '../../../../components/UI/Checkbox'
import { Section } from '../../../../components/UI/Section'
import { ADVICE_LABELS } from '../../../../constants/task'
import type { PreviousAdviceProps } from './PreviousAdvice.types'
import styles from './PreviousAdvice.module.scss'

const FOOTER = 'Відмітьте, щоб передати ці поради виконавцю: вони будуть в оповіщенні в групі й у деталях задачі'

/**
 * Previous servicer's advice (like "For this visit" on the card) as a collapsible list.
 * Checked items are copied into the task as a snapshot (previousAdvice): into the group post and the task details.
 * "Work" has no checkbox: the admin moves it into the task's work list below
 */
export const PreviousAdvice = ({ items, selected, onChange }: PreviousAdviceProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const works = items.find((item) => item.key === 'works')
  const checkable = items.filter((item) => item.key !== 'works')
  const selectedCount = checkable.filter((item) => selected.includes(item.key)).length

  return (
    <Section footer={isOpen && checkable.length ? FOOTER : undefined}>
      <button type="button" className={styles.toggle} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span className={styles.text}>
          <span className={styles.title}>💡 Попередній сервісант радить</span>
          <span className={styles.subtitle}>
            {selectedCount ? `В оповіщенні: ${selectedCount} з ${checkable.length}` : `Пунктів: ${items.length}`}
          </span>
        </span>
        <span className={styles.arrow} aria-hidden>
          {isOpen ? '▴' : '▾'}
        </span>
      </button>
      {isOpen && works && (
        <div className={styles.works}>
          <p className={styles.worksLabel}>{ADVICE_LABELS.works}</p>
          <p className={styles.worksText}>{works.text}</p>
          <p className={styles.worksHint}>* Якщо цих робіт немає у списку «Роботи» нижче — створіть їх</p>
        </div>
      )}
      {isOpen &&
        checkable.map((item) => (
          <Checkbox
            key={item.key}
            label={ADVICE_LABELS[item.key]}
            description={item.text}
            checked={selected.includes(item.key)}
            onChange={(checked) =>
              onChange(checked ? [...selected, item.key] : selected.filter((key) => key !== item.key))
            }
          />
        ))}
    </Section>
  )
}
