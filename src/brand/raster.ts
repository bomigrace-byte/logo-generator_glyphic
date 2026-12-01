/*
  Raster files come from the same vector drawing the tiles show, so nothing has
  to be converted by hand. The browser does the work: the icon SVG is drawn into
  a canvas at the target size and handed back as a PNG. There is no server, no
  image library and no external font.

  A transparent PNG needs the paper ground turned into real holes, not white
  blobs. The marks draw their counters in the paper colour, so the icon is
  rendered in mono and a colour matrix reads the alpha straight from luminance:
  ink stays opaque, paper becomes transparent, and anti-aliased edges keep a
  clean edge instead of a pale fringe.
*/

import type { Palette } from './colors'
import { recolor, type ExportMode } from './exportSvg'
import type { Mark } from './marks'

const VIEW = 240
const PAD = 20

// alpha = 1 at #141414, 0 at #ffffff (sRGB, matte included), RGB pinned to the ink.
const KEY_MATRIX =
  '0 0 0 0 0.0784 0 0 0 0 0.0784 0 0 0 0 0.0784 -0.2307 -0.7761 -0.0783 0 1.0851'

function markGroup(mark: Mark, mode: ExportMode): string {
  return `<g transform="translate(${PAD} ${PAD}) scale(2)">${recolor(mark.inner, mode)}</g>`
}

function svgOpen(size: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}" width="${size}" height="${size}">`
}

/** The ink mark on a transparent ground, ready to be placed on any backdrop. */
export function transparentIconSvg(mark: Mark, size: number): string {
  return `${svgOpen(size)}<defs><filter id="key" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${KEY_MATRIX}" /></filter></defs><g filter="url(#key)"><rect width="${VIEW}" height="${VIEW}" fill="#ffffff" />${markGroup(mark, 'mono')}</g></svg>`
}

/** The same icon file for a solid, opaque square — apple-touch-icon has no transparency. */
function solidIconSvg(mark: Mark, palette: Palette, size: number): string {
  return `${svgOpen(size)}<rect width="${VIEW}" height="${VIEW}" fill="${palette.paper}" />${markGroup(mark, 'color')}</svg>`
}

async function rasterize(svg: string, size: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('SVG를 그리지 못했습니다'))
      image.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d')
    if (!context) throw new Error('캔버스를 열지 못했습니다')
    context.clearRect(0, 0, size, size)
    context.drawImage(image, 0, 0, size, size)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG를 만들지 못했습니다'))), 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** A transparent, single-ink PNG of the mark at `size` pixels square. */
export function pngFile(mark: Mark, size: number): Promise<Blob> {
  return rasterize(transparentIconSvg(mark, size), size)
}

/** ICO is a small container around PNGs: one entry per size, then the images. */
function icoFile(images: Array<{ size: number; bytes: Uint8Array }>): Blob {
  const header = new Uint8Array(6)
  const head = new DataView(header.buffer)
  head.setUint16(2, 1, true) // 1 = icon
  head.setUint16(4, images.length, true)

  const directory = new Uint8Array(16 * images.length)
  const entry = new DataView(directory.buffer)
  let offset = header.length + directory.length
  images.forEach((image, index) => {
    const at = index * 16
    // 0 means 256px in the ICO directory.
    entry.setUint8(at, image.size >= 256 ? 0 : image.size)
    entry.setUint8(at + 1, image.size >= 256 ? 0 : image.size)
    entry.setUint16(at + 4, 1, true) // colour planes
    entry.setUint16(at + 6, 32, true) // bits per pixel
    entry.setUint32(at + 8, image.bytes.length, true)
    entry.setUint32(at + 12, offset, true)
    offset += image.bytes.length
  })

  const parts: BlobPart[] = [header.buffer as ArrayBuffer, directory.buffer as ArrayBuffer]
  for (const image of images) parts.push(image.bytes.buffer as ArrayBuffer)
  return new Blob(parts, { type: 'image/x-icon' })
}

/**
  What a site actually needs in its root: one favicon.ico holding 16, 32 and 48
  pixels, plus an opaque 180px apple-touch-icon. Both use the colour mark on the
  brand ground so they stay legible at tab size.
*/
export async function faviconFiles(mark: Mark, palette: Palette): Promise<Array<{ name: string; blob: Blob }>> {
  const sizes = [16, 32, 48]
  const pngs = await Promise.all(sizes.map((size) => rasterize(solidIconSvg(mark, palette, size), size)))
  const images = await Promise.all(
    pngs.map(async (blob, index) => ({ size: sizes[index]!, bytes: new Uint8Array(await blob.arrayBuffer()) })),
  )
  const touch = await rasterize(solidIconSvg(mark, palette, 180), 180)
  return [
    { name: 'favicon.ico', blob: icoFile(images) },
    { name: 'apple-touch-icon.png', blob: touch },
  ]
}
