import { InfoRow } from '../../../../components/UI/InfoRow'
import { Section } from '../../../../components/UI/Section'
import { SIM_KEYS, SIM_TITLES } from '../../../../constants/machine'
import { useCurrentUser } from '../../../../hooks/useCurrentUser'
import { formatDate, formatPhone, pluralDays } from '../../../../lib/format'
import type { MachineSectionProps } from '../../MachinePage.types'

const getServiceText = ({ selfService, servicePeriodDays }: MachineSectionProps['machine']) => {
  if (selfService) return 'Самообслуговування'
  return servicePeriodDays ? `Раз на ${pluralDays(servicePeriodDays)}` : 'Не задано'
}

/** Machine passport: SIM phone numbers (empty ones hidden). Admins also see the next maintenance date */
export const PassportSection = ({ machine }: MachineSectionProps) => {
  const { isAdmin } = useCurrentUser()
  const { launchedAt, config, nextServiceAt } = machine

  return (
    <Section header="Паспорт">
      {SIM_KEYS.map(
        (key) =>
          machine[key].phone && (
            <InfoRow key={key} label={SIM_TITLES[key]}>
              <a href={`tel:+${machine[key].phone}`}>{formatPhone(machine[key].phone)}</a>
            </InfoRow>
          ),
      )}
      {launchedAt && <InfoRow label="Дата встановлення">{formatDate(launchedAt)}</InfoRow>}
      {config && <InfoRow label="Конфігурація">{config}</InfoRow>}
      <InfoRow label="Сервіс">{getServiceText(machine)}</InfoRow>
      {isAdmin && nextServiceAt && <InfoRow label="Наступне ТО">{formatDate(nextServiceAt)}</InfoRow>}
    </Section>
  )
}
