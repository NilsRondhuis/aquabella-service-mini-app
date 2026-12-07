import { PhotoUploader } from '../../../../components/PhotoUploader'
import { ToggleSection } from '../../../../components/ToggleSection'
import { Notice } from '../../../../components/UI/Notice'
import { REPORT_LIMITS } from '../../reportForm'
import type { PhotosStepProps } from './PhotosStep.types'
import styles from './PhotosStep.module.scss'

interface DescriptionOptions {
  enabled: boolean
  total: number
  suggestPhotos: boolean
}

const getDescription = ({ enabled, total, suggestPhotos }: DescriptionOptions) => {
  if (enabled) return `${total} / ${REPORT_LIMITS.PHOTOS}`
  // For 🟡/🔴, remind about photos even when the block is off
  return suggestPhotos ? '📷 Варто додати фото проблеми' : 'Увімкніть, щоб додати фото'
}

/** Up to 10 photos. Compress to ~1600 px and upload right after selection */
export const PhotosStep = ({
  machineId,
  photos,
  pending,
  setPending,
  suggestPhotos,
  enabled,
  onEnabledChange,
  onUploaded,
  onRemove,
}: PhotosStepProps) => {
  const total = photos.length + pending.length

  return (
    <ToggleSection
      title="Фото"
      description={getDescription({ enabled, total, suggestPhotos })}
      checked={enabled}
      onChange={onEnabledChange}
    >
      <div className={styles.content}>
        {suggestPhotos && !total && <Notice variant="warning">📷 Додайте фото проблеми</Notice>}
        <PhotoUploader
          machineId={machineId}
          photos={photos}
          pending={pending}
          setPending={setPending}
          limit={REPORT_LIMITS.PHOTOS}
          onUploaded={onUploaded}
          onRemove={onRemove}
        />
      </div>
    </ToggleSection>
  )
}
