/*
  One construction system for all sixteen marks.

  A logo suite reads as a suite only when the drawings share the same
  decisions: how thick a line may be, which angles are allowed, how much air
  the art leaves inside its box, and where its optical centre sits. Builders
  ask this module for those values instead of inventing them, and every mark
  is measured and refitted to the frame before it is exported.
*/

/** Four weight steps. Hairlines below 0.9 disappear at favicon sizes. */
export const STROKE = { hair: 0.9, thin: 1.8, mid: 3.2, bold: 5.6, slab: 9 } as const

/** Angles come off a compass: 45° by default, 15° for fine ticks. */
export function snapAngle(deg: number, step = 45): number {
  return Math.round(deg / step) * step
}

/** Corner radii from one scale, so nothing is rounded by accident. */
const RADII = [0, 1.5, 3, 6, 12, 24]

export function snapRadius(value: number): number {
  return RADII.reduce((best, item) => (Math.abs(item - value) < Math.abs(best - value) ? item : best))
}

/**
  Paper separation. When two filled shapes overlap, the one in front is drawn
  with a stroke of the background colour so the pair reads as two cut shapes
  instead of one blob — the cut-paper habit every stock vector logo uses.
*/
export const CUT = 2.4

/** Every mark's art fits this square inside its 100-unit viewBox. */
export const FRAME = 80

/* ---------------------------------------------------------------- type ---- */

const HANGUL = /[\u3130-\u318f\uac00-\ud7a3]/

/** Estimated advance width of one glyph, in em. */
export function advanceOf(ch: string): number {
  if (HANGUL.test(ch)) return 0.98
  if (ch === ' ') return 0.3
  if (ch === '·' || ch === '•') return 0.34
  if (/[a-z]/.test(ch)) return 0.53
  if (/[A-Z]/.test(ch)) return /[MW]/.test(ch) ? 0.9 : 0.68
  if (/[0-9]/.test(ch)) return 0.58
  if (/[.,:;'"!|’]/.test(ch)) return 0.26
  return 0.62
}

/** Pairs a designer would kern tighter than the default advance. */
const KERN_PAIRS = new Set(['AV', 'AW', 'AY', 'AT', 'LT', 'LV', 'LY', 'PA', 'TA', 'VA', 'WA', 'YA', 'To', 'Yo', 'Wo', 'Vo'])

/**
  Measured against the estimate above, in a browser, on upper, lower and
  Hangul runs. Alfa Slab One sets a mixed-case run a third wider than the
  generic advance, which used to push long wordmarks past the canvas and wide
  monograms past the frame; faces that set narrower than the estimate keep 1
  so their wordmarks are not needlessly reduced.
*/
const WIDTH_FACTOR: Record<string, number> = {
  'Alfa Slab One': 1.36,
  'Libre Baskerville': 1.34,
  'Black Han Sans': 1.32,
  Hahmlet: 1.28,
  'Noto Serif KR': 1.27,
  Syne: 1.27,
  'Archivo Black': 1.28,
  'Bricolage Grotesque': 1.2,
  Fraunces: 1.21,
  'Nanum Myeongjo': 1.17,
  'Gothic A1': 1.16,
  'Bodoni Moda': 1.16,
  Manrope: 1.16,
  'Playfair Display': 1.15,
  'Space Grotesk': 1.15,
  'Space Mono': 1.15,
  'DM Sans': 1.14,
  'JetBrains Mono': 1.13,
  'Song Myung': 1.12,
  'IBM Plex Sans KR': 1.11,
  'DM Serif Display': 1.1,
  Outfit: 1.1,
  'Gowun Batang': 1.07,
  'Bagel Fat One': 1.11,
  Sunflower: 1.08,
  'Do Hyeon': 0.98,
  'Instrument Serif': 0.98,
  Jua: 0.99,
  Gaegu: 0.95,
}

/** How much wider than the estimate a given display face actually sets. */
export function widthFactor(font?: string): number {
  return (font && WIDTH_FACTOR[font]) || 1
}

/**
  Records a measured ratio for a face the table does not know about — every
  font installed on the machine is measured in the browser once it is used, so
  lockups stay inside the canvas even for faces nobody has set before.
*/
export function registerWidthFactor(font: string, factor: number): void {
  if (!font || !Number.isFinite(factor) || factor <= 0) return
  WIDTH_FACTOR[font] = Math.min(1.8, Math.max(0.6, factor))
}

/**
  Width of a run of text. SVG adds letter-spacing after the last glyph as
  well, which is why the count (not count - 1) is used: the trailing step is
  what pushes centred wordmarks off centre.
*/
export function textWidth(text: string, size: number, trackingEm = 0, font?: string): number {
  const chars = Array.from(text)
  let em = 0
  chars.forEach((ch, i) => {
    em += advanceOf(ch)
    if (i > 0 && KERN_PAIRS.has(chars[i - 1]! + ch)) em -= 0.06
  })
  return (em * widthFactor(font) + trackingEm * chars.length) * size
}

/** Largest size at which `text` still fits `room` units. */
export function fitFontSize(text: string, trackingEm: number, room: number, max: number, font?: string): number {
  const em = textWidth(text, 1, trackingEm, font)
  if (!Number.isFinite(em) || em <= 0) return max
  return Math.min(max, room / em)
}

/* --------------------------------------------------------------- bounds ---- */

type Box = { x0: number; y0: number; x1: number; y1: number }
type Affine = [number, number, number, number, number, number]

const IDENTITY: Affine = [1, 0, 0, 1, 0, 0]

const round2 = (value: number) => Number(value.toFixed(2)).toString()

const multiply = (m: Affine, o: Affine): Affine => [
  m[0] * o[0] + m[2] * o[1],
  m[1] * o[0] + m[3] * o[1],
  m[0] * o[2] + m[2] * o[3],
  m[1] * o[2] + m[3] * o[3],
  m[0] * o[4] + m[2] * o[5] + m[4],
  m[1] * o[4] + m[3] * o[5] + m[5],
]

const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g

function parseTransform(raw: string): Affine {
  let m = IDENTITY
  const pattern = /(matrix|translate|scale|rotate)\s*\(([^)]*)\)/g
  let found: RegExpExecArray | null
  while ((found = pattern.exec(raw))) {
    const values = (found[2]!.match(NUMBER) ?? []).map(Number)
    const name = found[1]
    if (name === 'matrix' && values.length >= 6) {
      m = multiply(m, values.slice(0, 6) as Affine)
    } else if (name === 'translate') {
      m = multiply(m, [1, 0, 0, 1, values[0] ?? 0, values[1] ?? 0])
    } else if (name === 'scale') {
      const sx = values[0] ?? 1
      m = multiply(m, [sx, 0, 0, values[1] ?? sx, 0, 0])
    } else if (name === 'rotate') {
      const a = ((values[0] ?? 0) * Math.PI) / 180
      const cos = Math.cos(a)
      const sin = Math.sin(a)
      const rot: Affine = [cos, sin, -sin, cos, 0, 0]
      if (values.length >= 3) {
        const cx = values[1]!
        const cy = values[2]!
        m = multiply(multiply(multiply(m, [1, 0, 0, 1, cx, cy]), rot), [1, 0, 0, 1, -cx, -cy])
      } else {
        m = multiply(m, rot)
      }
    }
  }
  return m
}

const apply = (m: Affine, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]

const PATH_TOKEN = /[MmLlHhVvCcSsQqTtAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g
const isCommand = (token: string) => /^[A-Za-z]$/.test(token)

type Push = (x: number, y: number) => void

/**
  Arc sampled along its real ellipse (endpoint → centre parameterization,
  SVG spec F.6.5). This used to bail out to the endpoint whenever rx ≠ ry,
  which made a rotated elliptical arc — the shuttlecock's fan, for one —
  measure far smaller than it draws, so the refit let it overflow its frame.
*/
function sampleArc(x1: number, y1: number, rx: number, ry: number, rot: number, large: number, sweep: number, x2: number, y2: number, push: Push) {
  rx = Math.abs(rx)
  ry = Math.abs(ry)
  if (rx === 0 || ry === 0) {
    push(x2, y2)
    return
  }

  const phi = (rot * Math.PI) / 180
  const cos = Math.cos(phi)
  const sin = Math.sin(phi)
  const dx = (x1 - x2) / 2
  const dy = (y1 - y2) / 2
  const x1p = cos * dx + sin * dy
  const y1p = -sin * dx + cos * dy

  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
  if (lambda > 1) {
    const s = Math.sqrt(lambda)
    rx *= s
    ry *= s
  }

  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
  if (den === 0) {
    push(x2, y2)
    return
  }
  const co = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den))
  const cxp = (co * rx * y1p) / ry
  const cyp = (-co * ry * x1p) / rx
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2

  const angleOf = (ux: number, uy: number, vx: number, vy: number) => {
    const len = Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy)) || 1
    const a = Math.acos(Math.min(1, Math.max(-1, (ux * vx + uy * vy) / len)))
    return ux * vy - uy * vx < 0 ? -a : a
  }

  const ux = (x1p - cxp) / rx
  const uy = (y1p - cyp) / ry
  const vx = (-x1p - cxp) / rx
  const vy = (-y1p - cyp) / ry
  const start = angleOf(1, 0, ux, uy)
  let delta = angleOf(ux, uy, vx, vy)
  if (sweep === 1 && delta < 0) delta += Math.PI * 2
  if (sweep === 0 && delta > 0) delta -= Math.PI * 2

  const steps = Math.max(8, Math.ceil(Math.abs(delta) / (Math.PI / 24)))
  for (let k = 0; k <= steps; k++) {
    const t = start + (delta * k) / steps
    const px = Math.cos(t) * rx
    const py = Math.sin(t) * ry
    push(cx + cos * px - sin * py, cy + sin * px + cos * py)
  }
}

function pathPoints(d: string, push: Push) {
  const tokens = d.match(PATH_TOKEN) ?? []
  let i = 0
  let cmd = ''
  let x = 0
  let y = 0

  const numbers = (count: number): number[] | null => {
    const out: number[] = []
    for (let k = 0; k < count; k++) {
      const token = tokens[i]
      if (token === undefined || isCommand(token)) return null
      out.push(Number(token))
      i++
    }
    return out
  }

  while (i < tokens.length) {
    const token = tokens[i]!
    if (isCommand(token)) {
      cmd = token
      i++
    } else if (!cmd || cmd.toUpperCase() === 'Z') {
      break
    }

    const rel = cmd === cmd.toLowerCase()
    const ox = rel ? x : 0
    const oy = rel ? y : 0

    switch (cmd.toUpperCase()) {
      case 'M': {
        const v = numbers(2)
        if (!v) return
        x = v[0]!
        y = v[1]!
        push(x, y)
        cmd = rel ? 'l' : 'L'
        break
      }
      case 'L': {
        const v = numbers(2)
        if (!v) return
        x = ox + v[0]!
        y = oy + v[1]!
        push(x, y)
        break
      }
      case 'H': {
        const v = numbers(1)
        if (!v) return
        x = ox + v[0]!
        push(x, y)
        break
      }
      case 'V': {
        const v = numbers(1)
        if (!v) return
        y = oy + v[0]!
        push(x, y)
        break
      }
      case 'C': {
        const v = numbers(6)
        if (!v) return
        push(ox + v[0]!, oy + v[1]!)
        push(ox + v[2]!, oy + v[3]!)
        x = ox + v[4]!
        y = oy + v[5]!
        push(x, y)
        break
      }
      case 'S':
      case 'Q': {
        const v = numbers(4)
        if (!v) return
        push(ox + v[0]!, oy + v[1]!)
        x = ox + v[2]!
        y = oy + v[3]!
        push(x, y)
        break
      }
      case 'T': {
        const v = numbers(2)
        if (!v) return
        x = ox + v[0]!
        y = oy + v[1]!
        push(x, y)
        break
      }
      case 'A': {
        const v = numbers(7)
        if (!v) return
        const ex = ox + v[5]!
        const ey = oy + v[6]!
        sampleArc(x, y, Math.abs(v[0]!), Math.abs(v[1]!), v[2]!, v[3]!, v[4]!, ex, ey, push)
        x = ex
        y = ey
        break
      }
      default:
        break
    }
  }
}

const ATTRIBUTE = /([a-zA-Z-]+)="([^"]*)"/g

function attributesOf(raw: string): Record<string, string> {
  const out: Record<string, string> = {}
  ATTRIBUTE.lastIndex = 0
  let found: RegExpExecArray | null
  while ((found = ATTRIBUTE.exec(raw))) out[found[1]!] = found[2]!
  return out
}

const ELEMENT = /<(\/?)(rect|circle|ellipse|line|path|g)\b([^>]*)>/g

function pointsOf(tag: string, a: Record<string, string>): Array<[number, number]> | null {
  const num = (key: string) => Number(a[key] ?? 0)
  switch (tag) {
    case 'rect': {
      const x = num('x')
      const y = num('y')
      const w = num('width')
      const h = num('height')
      return [
        [x, y],
        [x + w, y],
        [x, y + h],
        [x + w, y + h],
      ]
    }
    case 'circle': {
      const cx = num('cx')
      const cy = num('cy')
      const r = num('r')
      return [
        [cx - r, cy - r],
        [cx + r, cy + r],
      ]
    }
    case 'ellipse': {
      const cx = num('cx')
      const cy = num('cy')
      const rx = num('rx')
      const ry = num('ry')
      return [
        [cx - rx, cy - ry],
        [cx + rx, cy + ry],
      ]
    }
    case 'line':
      return [
        [num('x1'), num('y1')],
        [num('x2'), num('y2')],
      ]
    case 'path': {
      const d = a.d
      if (!d) return null
      const pts: Array<[number, number]> = []
      pathPoints(d, (x, y) => pts.push([x, y]))
      return pts
    }
    default:
      return null
  }
}

/** Axis-aligned bounds of a markup fragment, `<g transform>` included. */
export function boundsOf(markup: string): Box | null {
  const clean = markup.replace(/<defs>[\s\S]*?<\/defs>/g, '')
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const stack: Affine[] = [IDENTITY]

  ELEMENT.lastIndex = 0
  let found: RegExpExecArray | null
  while ((found = ELEMENT.exec(clean))) {
    const closing = found[1] === '/'
    const tag = found[2]!
    if (tag === 'g') {
      const current = stack[stack.length - 1]!
      if (closing) {
        if (stack.length > 1) stack.pop()
      } else {
        const a = attributesOf(found[3] ?? '')
        stack.push(a.transform ? multiply(current, parseTransform(a.transform)) : current)
      }
      continue
    }
    if (closing) continue

    const a = attributesOf(found[3] ?? '')
    const pts = pointsOf(tag, a)
    if (!pts || pts.length === 0) continue
    const m = a.transform ? multiply(stack[stack.length - 1]!, parseTransform(a.transform)) : stack[stack.length - 1]!
    for (const [px, py] of pts) {
      const [tx, ty] = apply(m, px, py)
      if (tx < minX) minX = tx
      if (ty < minY) minY = ty
      if (tx > maxX) maxX = tx
      if (ty > maxY) maxY = ty
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(maxX)) return null
  return { x0: minX, y0: minY, x1: maxX, y1: maxY }
}

/**
  Optical normalization: every mark is centred and refitted to the frame, so
  sixteen drawings made by sixteen builders still share one margin and one
  centre. Scaling is capped so a mark that is already correct is left alone.
*/
export function normalizeMarkup(inner: string): string {
  const box = boundsOf(inner)
  if (!box) return inner

  const width = box.x1 - box.x0
  const height = box.y1 - box.y0
  if (width <= 0 || height <= 0) return inner

  const scale = Math.min(FRAME / width, FRAME / height, 1.15)
  const cx = (box.x0 + box.x1) / 2
  const cy = (box.y0 + box.y1) / 2
  const tx = 50 - cx * scale
  const ty = 50 - cy * scale

  if (Math.abs(tx) < 0.05 && Math.abs(ty) < 0.05 && Math.abs(scale - 1) < 0.004) return inner
  return `<g transform="translate(${round2(tx)} ${round2(ty)}) scale(${Number(scale.toFixed(3))})">${inner}</g>`
}
