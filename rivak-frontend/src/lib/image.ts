/** Resize a photo in the browser before uploading it (max 1000px wide JPEG). */
export async function resizeImage(file: File, maxW = 1000, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error(`${file.name} is not an image.`)
  if (file.size > 15 * 1024 * 1024) throw new Error(`${file.name} is larger than 15 MB.`)
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxW / bitmap.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error(`Could not process ${file.name}`))), 'image/jpeg', quality),
  )
}
