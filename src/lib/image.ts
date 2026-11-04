// Стиснення фото перед завантаженням (§5 ТЗ, S3): ~1600 px по довшій стороні, JPEG ~0.8

const MAX_SIDE = 1600
const JPEG_QUALITY = 0.8

// <img> сам повертає фото за EXIF-орієнтацією (image-orientation: from-image за замовчуванням)
const loadImage = async (file: Blob) => {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** @throws Error — формат, який браузер не розкодовує (напр. HEIC на Android) */
export const compressImage = async (file: Blob): Promise<Blob> => {
  const image = await loadImage(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
  const width = Math.round(image.naturalWidth * scale)
  const height = Math.round(image.naturalHeight * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D is not available')
  context.drawImage(image, 0, 0, width, height)

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Image encoding failed'))),
      'image/jpeg',
      JPEG_QUALITY,
    ),
  )
}
