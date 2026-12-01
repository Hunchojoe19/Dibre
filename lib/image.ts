"use client"

const ACCEPTED = ["image/png", "image/jpeg", "image/webp", "image/gif"]
export const LOGO_ACCEPT = ACCEPTED.join(",")

/**
 * Turn whatever the user picked into a square logo (max 512×512, transparent
 * padding, centred) so uploads are small and look right inside the badge.
 */
export async function prepareLogo(file: File): Promise<Blob> {
  if (!ACCEPTED.includes(file.type)) throw new Error("Please choose a PNG, JPG, WEBP or GIF image")
  if (file.size > 10 * 1024 * 1024) throw new Error("That image is over 10 MB — please pick a smaller one")
  if (file.type === "image/gif") {
    if (file.size > 2 * 1024 * 1024) throw new Error("Animated GIF logos must be 2 MB or smaller")
    return file // keep animation
  }

  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error("Couldn't read that image"))
      i.src = url
    })
    const size = Math.min(512, Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = size
    const ctx = canvas.getContext("2d")!
    const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight)
    const w = img.naturalWidth * scale
    const h = img.naturalHeight * scale
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
    const toBlob = (type: string, q?: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, q))
    // WEBP keeps transparency and is small; fall back to PNG on browsers that can't encode it
    const webp = await toBlob("image/webp", 0.9)
    const out = webp && webp.type === "image/webp" ? webp : await toBlob("image/png")
    if (!out) throw new Error("Couldn't process that image")
    if (out.size > 2 * 1024 * 1024) throw new Error("Logo is still over 2 MB after resizing — try a simpler image")
    return out
  } finally {
    URL.revokeObjectURL(url)
  }
}
