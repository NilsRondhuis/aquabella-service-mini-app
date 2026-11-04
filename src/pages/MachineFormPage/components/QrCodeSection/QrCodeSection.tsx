import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchMachineQr } from '../../../../api/machineQr'
import { ErrorState } from '../../../../components/ErrorState'
import { Button } from '../../../../components/UI/Button'
import { Section } from '../../../../components/UI/Section'
import { Spinner } from '../../../../components/UI/Spinner'
import type { QrCodeSectionProps } from './QrCodeSection.types'
import styles from './QrCodeSection.module.scss'

/** QR-код для наклейки на автомат (§6 ТЗ, A2). У боті цієї кнопки більше немає */
export const QrCodeSection = ({ machine }: QrCodeSectionProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const qr = useQuery({
    queryKey: ['machineQr', machine.id],
    // object URL створюємо тут: відкликати його в cleanup ламає картинку в StrictMode
    queryFn: async ({ signal }) => {
      const { blob, deepLink } = await fetchMachineQr(machine.id, signal)
      return { blob, deepLink, src: URL.createObjectURL(blob) }
    },
    enabled: isOpen,
    staleTime: Infinity,
    gcTime: Infinity,
  })

  const fileName = `qr-${machine.number}.png`
  const file = qr.data && new File([qr.data.blob], fileName, { type: 'image/png' })
  // Web Share з файлом — на телефоні це «Зберегти зображення» / переслати
  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }))

  const share = () => {
    if (file) navigator.share({ files: [file], title: `QR №${machine.number} · ${machine.name}` }).catch(() => undefined)
  }

  return (
    <Section header="QR-код">
      <div className={styles.content}>
        {!isOpen && (
          <Button variant="secondary" stretched onClick={() => setIsOpen(true)}>
            🔳 Показати QR-код
          </Button>
        )}
        {isOpen && qr.isPending && (
          <div className={styles.loading}>
            <Spinner />
          </div>
        )}
        {isOpen && qr.error && <ErrorState compact error={qr.error} onRetry={() => qr.refetch()} />}
        {qr.data && (
          <>
            <img src={qr.data.src} alt={`QR-код автомата №${machine.number}`} className={styles.image} />
            {qr.data.deepLink && <p className={styles.link}>{qr.data.deepLink}</p>}
            {canShare ? (
              <Button stretched onClick={share}>
                Зберегти / поділитися
              </Button>
            ) : (
              <a href={qr.data.src} download={fileName} className={styles.download}>
                Завантажити PNG
              </a>
            )}
          </>
        )}
      </div>
    </Section>
  )
}
