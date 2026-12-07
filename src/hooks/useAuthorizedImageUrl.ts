import { useQuery } from '@tanstack/react-query'
import { fetchPhotoBlob } from '../api/photos'

/**
 * Backend photos require Authorization, so <img src={url}> does not work:
 * fetch a blob and show it via an object URL.
 * The URL lives in the query cache and is never revoked: a mini-app session has few photos,
 * and revoking in cleanup breaks the image in StrictMode (double effect)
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
