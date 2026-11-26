/** Pictures for the Feedback dialog: at most three, each sent under 3 MB. Larger ones are shrunk to a JPEG first. */
export const MAX_IMAGES = 3
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024
const MAX_SIDE = 2560

export interface Picture {
  name: string
  /** base64 without the data: prefix, what the gateway takes */
  data: string
  /** for the thumbnail */
  url: string
  bytes: number
}

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

/** Shrinks a picture until it fits: the long side to 2560 pixels, then lower JPEG quality, then smaller again. */
async function shrink(file: File, maxBytes: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  let side = Math.min(MAX_SIDE, Math.max(bitmap.width, bitmap.height))
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = side / Math.max(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.85, 0.7]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality))
      if (blob && blob.size <= maxBytes) return blob
    }
    side = Math.round(side * 0.75)
  }
  throw new Error(`${file.name} is too large even after shrinking`)
}

/** `maxBytes` is lower for uploaded token art */
export async function toPicture(file: File, maxBytes = MAX_IMAGE_BYTES): Promise<Picture> {
  if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) throw new Error(`${file.name} is not a PNG, JPEG, GIF or WebP picture`)
  const blob = file.size <= maxBytes ? file : await shrink(file, maxBytes)
  return { name: file.name, data: await toBase64(blob), url: URL.createObjectURL(blob), bytes: blob.size }
}
