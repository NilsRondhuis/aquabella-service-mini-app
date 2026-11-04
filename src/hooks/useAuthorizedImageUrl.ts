import { useQuery } from '@tanstack/react-query'
import { fetchPhotoBlob } from '../api/photos'

/**
 * Фото з бекенду потребує Authorization, тому <img src={url}> не працює:
 * вантажимо blob через fetch і показуємо через object URL.
 * URL живе в кеші запиту й не відкликається: фото в сесії mini-app небагато,
 * а відкликання в cleanup ламає картинку в StrictMode (подвійний ефект)
 */
export const useAuthorizedImageUrl = (url: string) => {
  const { data: src, isError } = useQuery({
    queryKey: ['photo', url],
    queryFn: async ({ signal }) => URL.createObjectURL(await fetchPhotoBlob(url, signal)),
    staleTime: Infinity,
    gcTime: Infinity,
  })

  return { src, isError }
}
