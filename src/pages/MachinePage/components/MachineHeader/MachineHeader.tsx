import { StatusDot } from '../../../../components/StatusDot'
import { cn } from '../../../../lib/cn'
import { getMachineTitle } from '../../../../lib/machine'
import type { MachineSectionProps } from '../../MachinePage.types'
import styles from './MachineHeader.module.scss'

/** Header: number, name, status, statusNote */
export const MachineHeader = ({ machine }: MachineSectionProps) => (
  <header className={styles.header}>
    <h1 className={styles.title}>{getMachineTitle(machine)}</h1>
    <div className={styles.meta}>
      <StatusDot status={machine.status} withLabel />
      {!machine.isActive && <span className={styles.inactive}>Вимкнений</span>}
    </div>
    {machine.statusNote && (
      <p className={cn(styles.note, machine.status && styles[machine.status])}>{machine.statusNote}</p>
    )}
  </header>
)
