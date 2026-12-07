import { useState } from 'react'
import type { Photo } from '../../api/types'
import { useAuthorizedImageUrl } from '../../hooks/useAuthorizedImageUrl'
import { cn } from '../../lib/cn'
import { Spinner } from '../UI/Spinner'
import type { PhotoGridProps } from './PhotoGrid.types'
import styles from './PhotoGrid.module.scss'

const PhotoTile = ({ photo, expanded, onToggle }: { photo: Photo; expanded: boolean; onToggle: () => void }) => {
  const { src, isError } = useAuthorizedImageUrl(photo.url)

  return (
    <button
      type="button"
      className={cn(styles.tile, expanded && styles.expanded)}
      aria-label={expanded ? 'Згорнути фото' : 'Розгорнути фото'}
      onClick={onToggle}
    >
      {src ? <img src={src} alt="" className={styles.image} /> : <span>{isError ? '⚠️' : <Spinner size="s" />}</span>}
    </button>
  )
}

/** Report photos (with auth). Tap to view full width */
export const PhotoGrid = ({ photos }: PhotoGridProps) => {
  const [expandedId, setExpandedId] = useState<string>()

  return (
    <div className={styles.grid}>
      {photos.map((photo) => (
        <PhotoTile
          key={photo.id}
          photo={photo}
          expanded={photo.id === expandedId}
          onToggle={() => setExpandedId((current) => (current === photo.id ? undefined : photo.id))}
        />
      ))}
    </div>
  )
}
