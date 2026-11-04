import { useEffect, useRef } from 'react'

/** Викликає onReach, коли елемент-маркер у кінці списку з'являється на екрані */
export const useInfiniteScroll = <T extends Element>(onReach: () => void, enabled: boolean) => {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return

    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onReach(), {
      rootMargin: '200px',
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [onReach, enabled])

  return ref
}
