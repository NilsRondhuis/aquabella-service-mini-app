import type { Machine } from '../../../../api/types'

export interface QrCodeSectionProps {
  machine: Pick<Machine, 'id' | 'number' | 'name'>
}
