/*
  Logo marks. Every builder returns the inner markup of a 100×100 symbol, so
  the same string can be dropped into the on-screen preview and exported as a
  standalone SVG file.

  All eighteen builders draw with one system (see `system.ts`): five stroke
  weights, snapped angles, and at most three paints — paper, ink, primary,
  with a single accent element. Every shape is a mass first: filled forms, a
  paper-coloured cut (CUT) where two of them overlap, and no stray dots, so
  the drawing still reads at 24px instead of collapsing into line work. Each
  mark is measured and refitted to a shared frame before it is returned, so
  the set shares one margin and one optical centre.
*/

import type { Palette } from './colors'
import type { Concept } from './concepts'
import { paletteFor, recolor, type ExportMode } from './exportSvg'
import { GLYPH_LABEL, GLYPHS } from './glyphs'
import { drawScene } from './scenes'
import type { Rng } from './hash'
import { CUT, STROKE, fitFontSize, normalizeMarkup, snapAngle, snapRadius } from './system'

export type MarkKind =
  | 'emblem'
  | 'badge'
  | 'monogram'
  | 'orbit'
  | 'bloom'
  | 'bauhaus'
  | 'spark'
  | 'arch'
  | 'stripe'
  | 'grid'
  | 'cut'
  | 'compass'
  | 'prism'
  | 'ribbon'
  | 'mosaic'
  | 'wave'
  | 'column'
  | 'figure'

export type Mark = { kind: MarkKind; label: string; inner: string }

export const MARK_KINDS: MarkKind[] = [
  'monogram',
  'orbit',
  'bloom',
  'bauhaus',
  'spark',
  'arch',
  'stripe',
  'grid',
  'cut',
  'compass',
  'prism',
  'ribbon',
  'mosaic',
  'wave',
  'column',
  'figure',
]

export const MARK_LABEL: Record<MarkKind, string> = {
  emblem: '엠블럼',
  badge: '배지',
  monogram: '모노그램',
  orbit: '오비트',
  bloom: '블룸',
  bauhaus: '구성',
  spark: '스파크',
  arch: '아치',
  stripe: '스트라이프',
  grid: '그리드',
  cut: '컷',
  compass: '컴퍼스',
  prism: '프리즘',
  ribbon: '리본',
  mosaic: '모자이크',
  wave: '파도',
  column: '기둥',
  figure: '일러스트',
}

/**
  Shape parameters read off the idea name. Counts and angles come from the
  letters (how many, and how many strokes each one takes), so two different
  ideas do not collapse onto the same silhouette.
*/
export type Form = {
  /** Characters in the idea, spaces and punctuation ignored. */
  span: number
  /** Total stroke weight of those characters. */
  stroke: number
  /** 5–11 */
  petals: number
  /** 3–7 */
  bars: number
  /** 3–5 */
  tiles: number
  /** 4–8 */
  lines: number
  /** 8–24, always even */
  spokes: number
  /** 0–359 */
  angle: number
}

type Base = {
  palette: Palette
  rng: Rng
  initials: string
  font: string
  weight: number
  form: Form
  /** The subject read off the idea; null when no motif was recognised. */
  concept: Concept | null
}

type Ctx = Base

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function esc(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ENTITIES[c]!)
}

const familyOf = (font: string) => `'${font}', serif`

const n = (value: number) => Number(value.toFixed(2)).toString()

const pt = (radius: number, deg: number): [number, number] => [
  50 + radius * Math.cos((deg * Math.PI) / 180),
  50 + radius * Math.sin((deg * Math.PI) / 180),
]

const arc = (radius: number, from: number, to: number): string => {
  const [x0, y0] = pt(radius, from)
  const [x1, y1] = pt(radius, to)
  const large = Math.abs(to - from) > 180 ? 1 : 0
  return `M${n(x0)} ${n(y0)} A${radius} ${radius} 0 ${large} 1 ${n(x1)} ${n(y1)}`
}

const arcPath = (radius: number, from: number, to: number, color: string, width: number): string =>
  `<path d="${arc(radius, from, to)}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" />`

const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, width: number, opacity = 1): string =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${n(width)}" stroke-linecap="round" opacity="${opacity}" />`

const ring = (radius: number, stroke: string, width: number, opacity = 1): string =>
  `<circle cx="50" cy="50" r="${n(radius)}" fill="none" stroke="${stroke}" stroke-width="${n(width)}" opacity="${opacity}" />`

const disc = (radius: number, fill: string, cx = 50, cy = 50, opacity = 1): string =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(radius)}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ''} />`

const slab = (x: number, y: number, w: number, h: number, fill: string, rx = 0): string =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} fill="${fill}" />`

/*
  A four-point sparkle as an eight-point star: four long points on the axes,
  four waist points at 0.24 of the reach. Straight edges keep it crisp, and the
  narrow waist is what stops it reading as a rounded square.
*/
const sparkle = (R: number, waist = 0.24): string => {
  const points = Array.from({ length: 8 }, (_, i) => {
    const a = ((-90 + i * 45) * Math.PI) / 180
    const r = i % 2 === 0 ? R : R * waist
    return `${n(50 + Math.cos(a) * r)} ${n(50 + Math.sin(a) * r)}`
  })
  return `M${points.join(' L')} Z`
}

/* ------------------------------------------------------------------ marks -- */

/*
  Monogram. Measured, not guessed: the letters are sized to the frame with the
  estimated advance widths, and the anchor is nudged by half a step because
  SVG adds letter-spacing after the last glyph as well.
*/
function monogram({ palette: p, rng, initials, font, weight }: Ctx): string {
  const variant = Math.floor(rng() * 3)
  const two = initials.length > 1
  const tracking = two ? -0.045 : -0.02
  const size = fitFontSize(initials, tracking, two ? 60 : 64, two ? 44 : 58, font)
  const shift = (tracking * size) / 2
  const cap = size * 0.72
  const text = (fill: string) =>
    `<text x="${n(50 + shift)}" y="${n(50 + cap * 0.36)}" text-anchor="middle" font-family="${familyOf(font)}" font-weight="${weight}" font-size="${n(size)}" letter-spacing="${n(tracking * size)}" fill="${fill}">${esc(initials)}</text>`

  // v0 type on paper with one rule, v1 knockout from an ink block, v2 framed.
  if (variant === 1) return `<rect x="10" y="10" width="80" height="80" fill="${p.ink}" />${text(p.paper)}`
  if (variant === 2) {
    return `<rect x="12" y="14" width="76" height="${n(STROKE.mid)}" fill="${p.ink}" />${text(p.ink)}<rect x="76" y="76" width="10" height="10" fill="${p.accent}" />`
  }
  return `<rect x="12" y="84" width="76" height="${n(STROKE.hair)}" fill="${p.ink}" opacity="0.4" />${text(p.primary)}`
}

/*
  Orbit. A weighted ring and one body on it — the ring is drawn at slab weight
  (not a hairline) and the body carries a paper cut, so the pair reads as a
  drawn orbit at 24px instead of a wireframe.
*/
function orbit({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)
  const from = snapAngle(form.angle * 0.5 + rng() * 90, 15)
  const reach = 34

  // Crescent: a paper bite out of a solid disc, no line work at all.
  if (variant === 1) return `${disc(38, p.ink)}${disc(25, p.paper, 65, 34)}`

  if (variant === 2) {
    return `${ring(reach + 4, p.ink, STROKE.slab)}${arcPath(reach - 11, from, from + 210, p.primary, STROKE.slab)}`
  }

  const [bx, by] = pt(reach, from + 292)
  return `${arcPath(reach, from, from + 292, p.ink, STROKE.slab)}<circle cx="${n(bx)}" cy="${n(by)}" r="10" fill="${p.primary}" stroke="${p.paper}" stroke-width="${n(CUT)}" />`
}

function bloom({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)
  const count = form.petals

  const petal = (r: number) =>
    `M50 50 C ${n(50 - r * 0.2)} ${n(50 - r * 0.38)} ${n(50 - r * 0.18)} ${n(50 - r * 0.84)} 50 ${n(50 - r)} C ${n(50 + r * 0.18)} ${n(50 - r * 0.84)} ${n(50 + r * 0.2)} ${n(50 - r * 0.38)} 50 50 Z`

  const layer = (total: number, reach: number, fill: string, turn: number) =>
    Array.from(
      { length: total },
      (_, k) =>
        `<path d="${petal(reach)}" fill="${fill}" stroke="${p.paper}" stroke-width="${n(STROKE.hair)}" transform="rotate(${n(turn + (360 / total) * k)} 50 50)" />`,
    ).join('')

  if (variant === 1) {
    const inner = Math.max(4, count - 3)
    return `${layer(count, 44, p.primary, 0)}${layer(inner, 28, p.ink, 180 / inner)}${disc(9, p.ink)}${disc(4, p.accent)}`
  }

  if (variant === 2) {
    const petals = Array.from(
      { length: count },
      (_, k) =>
        `<path d="${petal(44)}" fill="${k === 0 ? p.accent : p.primary}" stroke="${p.paper}" stroke-width="${n(STROKE.hair)}" transform="rotate(${n((360 / count) * k)} 50 50)" />`,
    ).join('')
    return `${petals}${disc(8.5, p.paper)}`
  }

  const phase = form.angle % (360 / count)
  return `${layer(count, 44, p.primary, phase)}${disc(9, p.ink)}`
}

/*
  Bauhaus construction: primitives overlapped with a paper cut between them,
  so the overlap is legible as two shapes and not as one silhouette.
*/
function bauhaus({ palette: p, rng }: Ctx): string {
  const variant = Math.floor(rng() * 3)

  if (variant === 1) {
    return `${disc(30, p.primary, 34, 36)}${slab(44, 44, 44, 44, p.ink, snapRadius(3))}<circle cx="72" cy="28" r="11" fill="${p.accent}" stroke="${p.paper}" stroke-width="${n(CUT)}" />`
  }

  if (variant === 2) {
    return `<rect x="10" y="10" width="80" height="80" fill="${p.ink}" />${slab(26, 26, 48, 48, p.primary, snapRadius(4))}${slab(40, 40, 20, 20, p.paper, snapRadius(2))}${slab(45, 45, 10, 10, p.accent, snapRadius(2))}`
  }

  return `${disc(24, p.primary, 32, 34)}${slab(52, 12, 36, 42, p.ink, snapRadius(3))}<path d="M12 88 A26 26 0 0 1 64 88 Z" fill="${p.accent}" stroke="${p.paper}" stroke-width="${n(CUT)}" />`
}

/*
  Spark. A sparkle is a filled glyph, so every variant is a mass: a cut core,
  a burst off a body, or two sparkles at different scales.
*/
function spark({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)
  const turn = snapAngle(form.angle, 15)

  if (variant === 1) {
    return `${disc(33, p.ink)}<path d="${sparkle(42)}" fill="${p.primary}" stroke="${p.paper}" stroke-width="${n(CUT)}" transform="rotate(${n(turn)} 50 50)" />`
  }

  if (variant === 2) {
    return `<path d="${sparkle(36)}" fill="${p.primary}" transform="rotate(${n(turn)} 50 50)" /><path d="${sparkle(19)}" fill="${p.ink}" transform="rotate(${n(turn + 45)} 50 50)" />`
  }

  return `<path d="${sparkle(40)}" fill="${p.ink}" transform="rotate(${n(turn)} 50 50)" /><path d="${sparkle(16)}" fill="${p.paper}" transform="rotate(${n(turn)} 50 50)" /><path d="${sparkle(5)}" fill="${p.accent}" transform="rotate(${n(turn)} 50 50)" />`
}

function arch({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)

  const doorway = (half: number, base: number) =>
    `M${n(50 - half)} ${n(base)} V${n(base - half * 2.02)} A${n(half)} ${n(half)} 0 0 1 ${n(50 + half)} ${n(base - half * 2.02)} V${n(base)} Z`

  if (variant === 1) {
    // One arch, knocked open, with the accent sitting in its crown.
    return `<path d="${doorway(38, 88)}" fill="${p.ink}" /><path d="${doorway(24, 88)}" fill="${p.paper}" />${disc(7, p.accent, 50, 42)}`
  }

  if (variant === 2) {
    const count = Math.min(5, form.bars)
    const span = 76 / count
    const half = span * 0.46
    const height = half * 1.5 + span * 1.6
    const arches = Array.from({ length: count }, (_, i) => {
      const cx = 12 + span * (i + 0.5)
      return `<path d="M${n(cx - half)} 88 V${n(88 - height)} A${n(half)} ${n(half)} 0 0 1 ${n(cx + half)} ${n(88 - height)} V88 Z" fill="${i === 0 ? p.accent : p.primary}" stroke="${p.paper}" stroke-width="${n(CUT)}" />`
    }).join('')
    return `${arches}${line(10, 90, 90, 90, p.ink, STROKE.mid)}`
  }

  return `<path d="${doorway(38, 88)}" fill="${p.primary}" /><path d="${doorway(19, 88)}" fill="${p.paper}" />${disc(4.6, p.accent, 50, 40)}`
}

/*
  Stripe. Stripes are made by cutting a solid field, which keeps the mark a
  single confident mass at small sizes instead of a stack of thin bars.
*/
function stripe({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)

  if (variant === 1) {
    const slots = [0, 1, 2]
      .map((i) => slab(12, 30 + i * 14, 76, 7, i === 1 ? p.accent : p.paper))
      .join('')
    return `${slab(12, 18, 76, 64, p.primary, snapRadius(2))}${slots}`
  }

  if (variant === 2) {
    const turn = snapAngle((form.angle % 60) - 30, 15)
    const bars = Array.from(
      { length: 4 },
      (_, i) =>
        `<rect x="-4" y="${14 + i * 19}" width="108" height="12" fill="${i === 1 ? p.accent : i % 2 ? p.primary : p.ink}" transform="rotate(${n(turn)} 50 50)" />`,
    ).join('')
    return bars
  }

  // Three bars, one rhythm: the widths step down and the accent closes it.
  return `${slab(12, 22, 76, 15, p.ink)}${slab(12, 42, 58, 15, p.primary)}${slab(12, 62, 40, 15, p.accent)}`
}

/* Balanced masks: every composition keeps a rhythm even before the seed runs. */
const GRID_MASKS = [
  [1, 0, 1, 0, 1, 0, 1, 0, 1],
  [1, 1, 0, 1, 1, 0, 0, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 1],
]

function grid({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)

  if (variant === 1) {
    const dim = form.bars
    const gap = 76 / (dim - 1)
    const middle = Math.floor(dim / 2)
    const dots: string[] = []
    for (let iy = 0; iy < dim; iy++) {
      for (let ix = 0; ix < dim; ix++) {
        const heavy = (Math.min(ix, dim - 1 - ix) + iy) % 3 === 0
        const center = ix === middle && iy === middle
        dots.push(disc(center ? 4 : heavy ? 3.2 : 1.6, center ? p.accent : p.ink, 12 + ix * gap, 12 + iy * gap, center || heavy ? 1 : 0.55))
      }
    }
    return dots.join('')
  }

  if (variant === 2) {
    const radius = snapRadius(3)
    return `${slab(12, 12, 38, 38, p.ink, radius)}${slab(50, 12, 38, 38, p.primary, radius)}<rect x="12" y="50" width="38" height="38" rx="${n(radius)}" fill="none" stroke="${p.ink}" stroke-width="${n(STROKE.mid)}" />${slab(50, 50, 38, 38, p.accent, radius)}`
  }

  const mask = GRID_MASKS[Math.floor(rng() * GRID_MASKS.length)]!
  const size = 22.5
  const step = 4
  const filled = mask.map((on, i) => ({ on, i })).filter((cell) => cell.on)
  const accentAt = filled[Math.floor(rng() * filled.length)]?.i ?? 0

  return filled
    .map(({ i }) => {
      const x = 12 + (i % 3) * (size + step)
      const y = 12 + Math.floor(i / 3) * (size + step)
      return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${n(snapRadius(2))}" fill="${i === accentAt ? p.accent : p.primary}" />`
    })
    .join('')
}

function cut({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)

  if (variant === 1) {
    const turn = snapAngle((form.angle % 45) - 22, 15)
    return `${slab(10, 10, 80, 80, p.primary, snapRadius(10))}<line x1="10" y1="10" x2="90" y2="90" stroke="${p.paper}" stroke-width="${n(STROKE.slab)}" transform="rotate(${n(turn)} 50 50)" /><circle cx="68" cy="68" r="12" fill="${p.accent}" stroke="${p.paper}" stroke-width="${n(CUT)}" />`
  }

  if (variant === 2) {
    // A bite out of a solid block, separated by paper: the cut IS the mark.
    return `${slab(10, 10, 80, 80, p.ink, snapRadius(12))}${disc(30, p.primary, 78, 76)}${disc(18, p.paper, 30, 26)}`
  }

  return `${disc(40, p.ink)}<circle cx="69" cy="31" r="22" fill="${p.paper}" />${disc(9, p.accent, 69, 31)}`
}

const tick = (deg: number, from: number, to: number, color: string, width: number): string => {
  const a = (deg * Math.PI) / 180
  return line(50 + Math.cos(a) * from, 50 + Math.sin(a) * from, 50 + Math.cos(a) * to, 50 + Math.sin(a) * to, color, width, 0.75)
}

function compass({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)
  const turn = snapAngle(form.angle, 15)

  if (variant === 1) {
    // Stamp: the needle is knocked out of a solid disc.
    return `${disc(40, p.ink)}<g transform="rotate(${n(turn)} 50 50)"><path d="M50 10 L59 50 L50 50 Z" fill="${p.paper}" /><path d="M50 90 L41 50 L50 50 Z" fill="${p.primary}" /></g>${disc(5, p.accent)}`
  }

  if (variant === 2) {
    const marks = Array.from({ length: form.spokes }, (_, i) => tick((360 / form.spokes) * i, i % 2 ? 33 : 28, 40, p.ink, STROKE.mid)).join('')
    return `${marks}${disc(34, p.primary)}<path d="M50 20 L57 50 L50 50 Z" fill="${p.ink}" transform="rotate(${n(turn)} 50 50)" />${disc(4, p.paper)}`
  }

  return `${ring(39, p.ink, STROKE.slab)}<path d="M50 16 L58 50 L50 50 Z" fill="${p.primary}" transform="rotate(${n(turn)} 50 50)" /><path d="M50 84 L42 50 L50 50 Z" fill="${p.ink}" transform="rotate(${n(turn)} 50 50)" />${disc(4.5, p.paper)}`
}

function prism({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)
  const turn = snapAngle((form.angle % 60) - 30, 15)

  // Centred on its bounding box, so nested triangles sit concentric.
  const tri = (r: number) => `M50 ${n(50 - r * 0.75)} L${n(50 + r * 0.866)} ${n(50 + r * 0.75)} L${n(50 - r * 0.866)} ${n(50 + r * 0.75)} Z`

  if (variant === 1) {
    // Triangle ring: mass outside, paper inside, accent core.
    return `<path d="${tri(42)}" fill="${p.primary}" transform="rotate(${n(turn)} 50 50)" /><path d="${tri(24)}" fill="${p.paper}" transform="rotate(${n(turn)} 50 50)" /><path d="${tri(10)}" fill="${p.accent}" transform="rotate(${n(turn)} 50 50)" />`
  }

  if (variant === 2) {
    return `<path d="M50 8 L90 50 L50 92 L10 50 Z" fill="${p.primary}" /><path d="M50 8 L90 50 L50 50 Z" fill="${p.ink}" /><circle cx="50" cy="50" r="9" fill="${p.accent}" stroke="${p.paper}" stroke-width="${n(CUT)}" />`
  }

  // Three facets of one triangle, divided at the centroid. The outer edge is
  // one clean silhouette; only the inner rays are cut, which is how a printed
  // prism mark is separated.
  const apex = '50 20'
  const right = '84.6 80'
  const left = '15.4 80'
  return `<g transform="rotate(${n(turn)} 50 50)"><path d="M${apex} L${right} L${left} Z" fill="${p.primary}" /><path d="M${apex} L${right} L50 60 Z" fill="${p.ink}" /><path d="M${left} L${apex} L50 60 Z" fill="${p.accent}" /><path d="M${apex} L50 60 M${left} L50 60 M${right} L50 60" stroke="${p.paper}" stroke-width="${n(CUT)}" fill="none" /></g>`
}

function ribbon({ palette: p, rng }: Ctx): string {
  const variant = Math.floor(rng() * 3)

  if (variant === 1) {
    return `<path d="M22 22 L78 78" stroke="${p.primary}" stroke-width="${n(STROKE.slab)}" stroke-linecap="round" /><path d="M78 22 L22 78" stroke="${p.ink}" stroke-width="${n(STROKE.slab)}" stroke-linecap="round" />${slab(44, 44, 12, 12, p.paper)}`
  }

  if (variant === 2) {
    return `<path d="M18 30 L50 20 L50 80 L18 70 Z" fill="${p.primary}" /><path d="M50 20 L82 32 L82 68 L50 80 Z" fill="${p.ink}" />${slab(49, 20, 2, 60, p.paper)}${disc(4, p.accent, 34, 50)}`
  }

  // Ribbon ends: two chevrons meeting in the middle, cut apart by paper.
  return `<path d="M10 28 H38 L50 50 L38 72 H10 L22 50 Z" fill="${p.primary}" /><path d="M90 28 H62 L50 50 L62 72 H90 L78 50 Z" fill="${p.ink}" stroke="${p.paper}" stroke-width="${n(CUT)}" /><circle cx="50" cy="50" r="8" fill="${p.accent}" stroke="${p.paper}" stroke-width="${n(CUT)}" />`
}

/*
  Curated 4×4 collages. A random mask can come out full or empty, and both read
  as a plain square, so the shape is picked from these instead of from dice.
*/
const MOSAIC_MASKS = [
  [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1],
  [1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1],
  [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0],
]

function mosaic({ palette: p, rng }: Ctx): string {
  const count = 4
  const unit = 76 / count
  const gap = 3
  const mask = MOSAIC_MASKS[Math.floor(rng() * MOSAIC_MASKS.length)]!

  // The accent goes to the filled cell closest to the middle, so the colour
  // never lands in a corner.
  let accentAt = mask.indexOf(1)
  let nearest = Infinity
  mask.forEach((on, i) => {
    if (!on) return
    const distance = Math.abs((i % count) - 1.5) + Math.abs(Math.floor(i / count) - 1.5)
    if (distance < nearest) {
      nearest = distance
      accentAt = i
    }
  })

  return mask
    .map((on, i) => {
      if (!on) return ''
      const x = i % count
      const y = Math.floor(i / count)
      const fill = i === accentAt ? p.accent : (x + y) % 3 === 0 ? p.ink : p.primary
      return slab(12 + x * unit + gap / 2, 12 + y * unit + gap / 2, unit - gap, unit - gap, fill, snapRadius(2))
    })
    .join('')
}

/*
  Wave. Bands at heavier weights with no opacity tricks: four lines of mass,
  the last one accented, so it still reads as a stack of lines at 24px.
*/
function wave({ palette: p, rng, form }: Ctx): string {
  const lines = Math.min(5, Math.max(3, form.lines - 1))
  const amp = 5 + rng() * 3
  const step = 60 / (lines - 1)

  return Array.from({ length: lines }, (_, i) => {
    const y = 78 - i * step
    const color = i === 0 ? p.accent : i % 2 ? p.primary : p.ink
    return `<path d="M10 ${n(y)} Q ${n(30)} ${n(y - amp)} 50 ${n(y)} T 90 ${n(y)}" fill="none" stroke="${color}" stroke-width="${n(STROKE.bold)}" stroke-linecap="round" />`
  }).join('')
}

function column({ palette: p, rng, form }: Ctx): string {
  const variant = Math.floor(rng() * 3)

  if (variant === 1) {
    // Fluting: one groove per bar read off the idea.
    const grooves = Array.from({ length: form.bars }, (_, i) => {
      const x = 36 + (28 / (form.bars + 1)) * (i + 1)
      return line(x, 16, x, 84, p.paper, STROKE.hair, 0.55)
    }).join('')
    return `${slab(34, 14, 32, 72, p.primary)}${grooves}${slab(28, 8, 44, 6, p.ink)}${slab(28, 86, 44, 6, p.accent)}`
  }

  if (variant === 2) {
    return `${slab(20, 14, 22, 72, p.ink)}${slab(56, 30, 22, 56, p.primary)}${disc(6, p.accent, 67, 20)}`
  }

  const count = form.bars
  const gap = 3
  const width = (76 - gap * (count - 1)) / count
  const bars = Array.from({ length: count }, (_, i) => {
    const height = 40 + ((i * 13 + form.span * 7) % 24)
    const accent = i === form.span % count
    return slab(12 + i * (width + gap), 88 - height, width, height, accent ? p.accent : p.primary)
  }).join('')

  return `${bars}${line(12, 88, 88, 88, p.ink, STROKE.hair, 0.4)}`
}

/* ------------------------------------------------------------ illustration -- */

/*
  The illustration family is a pictogram on a ground, drawn by `scenes.ts`
  with the same keyline, stroke ladder and two-colour budget as the glyphs, so
  it belongs to the same set instead of looking hand-drawn.
*/
function figure({ palette: p, rng, concept }: Ctx): string {
  return drawScene(p, rng, concept)
}

/*
  Emblem: the concept's pictogram. This is the mark that makes a badminton
  club look like badminton — the shape comes from the idea's subject instead
  of from its letter count.
*/
function emblem(ctx: Ctx): string {
  const concept = ctx.concept
  if (!concept) return bloom(ctx)
  return GLYPHS[concept.glyph](concept.glyph, ctx.palette)
}

/*
  Badge: the same pictogram knocked out of a solid field. It is the version
  that survives as an app icon or a stamp, and it keeps the motif instead of
  swapping in an abstract shape.
*/
function badge(ctx: Ctx): string {
  const { palette: p, concept, rng } = ctx
  if (!concept) return emblem(ctx)
  const glyph = GLYPHS[concept.glyph]
  // On a primary field the silhouette turns paper and its cut-outs reveal the
  // field itself, so the drawing reads as one knocked-out shape.
  const knocked: Palette = { ...p, primary: p.paper, ink: p.paper, paper: p.primary }
  const art = `<g transform="translate(50 50) scale(0.72) translate(-50 -50)">${glyph(concept.glyph, knocked)}</g>`
  if (rng() > 0.5) return `${disc(40, p.primary)}${art}`
  return `${slab(10, 10, 80, 80, p.primary, 20)}${art}`
}

const BUILDERS: Record<MarkKind, (ctx: Ctx) => string> = {
  emblem,
  badge,
  monogram,
  orbit,
  bloom,
  bauhaus,
  spark,
  arch,
  stripe,
  grid,
  cut,
  compass,
  prism,
  ribbon,
  mosaic,
  wave,
  column,
  figure,
}

/** Monogram carries type and is placed by its own baseline, not by its ink. */
const FITTED: Record<MarkKind, boolean> = {
  emblem: true,
  badge: true,
  monogram: false,
  orbit: true,
  bloom: true,
  bauhaus: true,
  spark: true,
  arch: true,
  stripe: true,
  grid: true,
  cut: true,
  compass: true,
  prism: true,
  ribbon: true,
  mosaic: true,
  wave: true,
  column: true,
  // A scene composes its own frame (field, ground, subject inside 10–90), so it
  // is not measured and refitted a second time.
  figure: false,
}

export function buildMark(kind: MarkKind, base: Base): Mark {
  const inner = BUILDERS[kind](base)
  const drawing = FITTED[kind] ? normalizeMarkup(inner) : inner
  // The emblem is named after the object it draws, not after the family.
  const label =
    kind === 'emblem' && base.concept
      ? `${GLYPH_LABEL[base.concept.glyph]} 심볼`
      : kind === 'badge' && base.concept
        ? `${GLYPH_LABEL[base.concept.glyph]} 배지`
        : MARK_LABEL[kind]
  return { kind, label, inner: drawing }
}

/* ----------------------------------------------------------------- lockup -- */

export type LockupInput = {
  layout: 'horizontal' | 'stacked' | 'icon'
  mark: Mark
  palette: Palette
  wordmark: { text: string; caps: boolean; tracking: number; weight: number }
  font: string
  bodyFont: string
  tagline?: string
  /** Which paint version to write; every lockup can also be a 1-colour or inverted file. */
  mode?: ExportMode
}

/**
  A standalone SVG file for one lockup, with no external references. The
  wordmark is measured: it shrinks to fit the canvas, its baseline sits on the
  cap height of the mark, and centred runs are nudged half a tracking step
  because SVG applies letter-spacing after the last glyph too.
*/
export function lockupSvg({ layout, mark, palette, wordmark, font, bodyFont, tagline, mode = 'color' }: LockupInput): string {
  const p = paletteFor(palette, mode)
  const drawing = recolor(mark.inner, mode)

  if (layout === 'icon') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><rect width="240" height="240" fill="${p.paper}" /><g transform="translate(20 20) scale(2)">${drawing}</g></svg>`
  }

  const raw = wordmark.caps ? wordmark.text.toUpperCase() : wordmark.text
  const text = esc(raw)

  if (layout === 'horizontal') {
    const width = 640
    const pad = 44
    const markBox = 104
    const gap = 30
    const textX = pad + markBox + gap
    const size = Math.min(58, fitFontSize(raw, wordmark.tracking, width - textX - pad, 58, font))
    const tracking = wordmark.tracking * size
    const cap = size * 0.72
    const top = 110 - markBox / 2
    const baseline = (tagline ? 100 : 110) + cap / 2
    const divider = textX - gap / 2

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 220" width="640" height="220">
  <rect width="640" height="220" fill="${p.paper}" />
  <g transform="translate(${pad} ${top}) scale(${n(markBox / 100)})">${drawing}</g>
  <line x1="${divider}" y1="${n(top + 10)}" x2="${divider}" y2="${n(top + markBox - 10)}" stroke="${p.ink}" stroke-width="1" opacity="0.18" />
  <text x="${textX}" y="${n(baseline)}" font-family="'${font}', serif" font-size="${n(size)}" font-weight="${wordmark.weight}" letter-spacing="${n(tracking)}" fill="${p.primary}">${text}</text>
  ${tagline ? `<text x="${textX + 2}" y="${n(baseline + 32)}" font-family="'${bodyFont}', sans-serif" font-size="15" fill="${p.ink}" opacity="0.62">${esc(tagline)}</text>` : ''}
</svg>`
  }

  const size = Math.min(46, fitFontSize(raw, wordmark.tracking, 400, 46, font))
  const tracking = wordmark.tracking * size
  const baseline = tagline ? 196 : 202

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300">
  <rect width="640" height="300" fill="${p.paper}" />
  <g transform="translate(270 32)">${drawing}</g>
  <text x="${n(320 + tracking / 2)}" y="${baseline}" text-anchor="middle" font-family="'${font}', serif" font-size="${n(size)}" font-weight="${wordmark.weight}" letter-spacing="${n(tracking)}" fill="${p.primary}">${text}</text>
  ${tagline ? `<text x="320" y="${baseline + 32}" text-anchor="middle" font-family="'${bodyFont}', sans-serif" font-size="15" fill="${p.ink}" opacity="0.62">${esc(tagline)}</text>` : ''}
</svg>`
}
