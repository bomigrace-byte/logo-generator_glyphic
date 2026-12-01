/*
  Palette engine. Ten families crossed with ten tones give a hundred named
  palettes. A family fixes the structure — how dark the paper is, how much
  contrast the ink carries — while a tone nudges saturation, lightness and hue
  so two names rarely land on the same mood.

  The names are deliberately poetic rather than technical: 활자 (printed page),
  겹빛 (two lights laid over each other), 횃불 (torch), 안개 (fog), 숯
  (charcoal), 한밤 (deep night), 노을 (afterglow), 물결 (ripple), 먹 (ink),
  솜사탕 (cotton candy). Tones read as weather and light: 본디 (as it is),
  여린 (tender), 깊은 (deep), 눈부신 (dazzling), 물먹은 (watered), 온기
  (warmth), 서리 (frost), 고요 (stillness), 단단한 (firm), 달빛 (moonlight).
*/

export type Palette = {
  name: string
  paper: string
  ink: string
  primary: string
  accent: string
  accent2: string
  tint: string
}

export type PaletteRecipe = {
  name: string
  make: (hue: number) => Palette
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function hsl(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360
  const sat = clamp01(s)
  const lum = clamp01(l)
  const c = (1 - Math.abs(2 * lum - 1)) * sat
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = lum - c / 2
  let rgb: [number, number, number]
  if (hue < 60) rgb = [c, x, 0]
  else if (hue < 120) rgb = [x, c, 0]
  else if (hue < 180) rgb = [0, c, x]
  else if (hue < 240) rgb = [0, x, c]
  else if (hue < 300) rgb = [x, 0, c]
  else rgb = [c, 0, x]
  const hex = rgb
    .map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0'))
    .join('')
  return `#${hex}`
}

type Params = {
  paperS: number
  paperL: number
  inkS: number
  inkL: number
  primaryS: number
  primaryL: number
  primaryH: number
  accentS: number
  accentL: number
  accentH: number
  accent2S: number
  accent2L: number
  accent2H: number
  tintS: number
  tintL: number
}

const FAMILIES: Array<{ name: string; base: Params }> = [
  {
    name: '활자',
    base: { paperS: 0.12, paperL: 0.975, inkS: 0.22, inkL: 0.11, primaryS: 0.32, primaryL: 0.3, primaryH: 0, accentS: 0.46, accentL: 0.52, accentH: 188, accent2S: 0.4, accent2L: 0.62, accent2H: 32, tintS: 0.3, tintL: 0.93 },
  },
  {
    name: '겹빛',
    base: { paperS: 0.24, paperL: 0.955, inkS: 0.4, inkL: 0.15, primaryS: 0.58, primaryL: 0.44, primaryH: 0, accentS: 0.62, accentL: 0.6, accentH: 24, accent2S: 0.45, accent2L: 0.66, accent2H: -24, tintS: 0.34, tintL: 0.89 },
  },
  {
    name: '횃불',
    base: { paperS: 0.02, paperL: 0.995, inkS: 0.04, inkL: 0.06, primaryS: 0.78, primaryL: 0.47, primaryH: 0, accentS: 0.82, accentL: 0.55, accentH: 58, accent2S: 0.7, accent2L: 0.5, accent2H: 148, tintS: 0.7, tintL: 0.94 },
  },
  {
    name: '안개',
    base: { paperS: 0.2, paperL: 0.965, inkS: 0.16, inkL: 0.24, primaryS: 0.34, primaryL: 0.55, primaryH: 0, accentS: 0.4, accentL: 0.7, accentH: 40, accent2S: 0.3, accent2L: 0.66, accent2H: -34, tintS: 0.26, tintL: 0.9 },
  },
  {
    name: '숯',
    base: { paperS: 0.1, paperL: 0.945, inkS: 0.1, inkL: 0.09, primaryS: 0.9, primaryL: 0.5, primaryH: 0, accentS: 0.85, accentL: 0.58, accentH: 200, accent2S: 0.9, accent2L: 0.6, accent2H: 80, tintS: 0.6, tintL: 0.9 },
  },
  {
    name: '한밤',
    base: { paperS: 0.34, paperL: 0.12, inkS: 0.12, inkL: 0.96, primaryS: 0.68, primaryL: 0.64, primaryH: 0, accentS: 0.86, accentL: 0.68, accentH: 152, accent2S: 0.55, accent2L: 0.56, accent2H: 44, tintS: 0.3, tintL: 0.2 },
  },
  {
    name: '노을',
    base: { paperS: 0.42, paperL: 0.965, inkS: 0.46, inkL: 0.14, primaryS: 0.74, primaryL: 0.5, primaryH: -10, accentS: 0.88, accentL: 0.6, accentH: 34, accent2S: 0.5, accent2L: 0.6, accent2H: -46, tintS: 0.45, tintL: 0.9 },
  },
  {
    name: '물결',
    base: { paperS: 0.34, paperL: 0.96, inkS: 0.44, inkL: 0.16, primaryS: 0.52, primaryL: 0.4, primaryH: 0, accentS: 0.72, accentL: 0.6, accentH: 18, accent2S: 0.4, accent2L: 0.7, accent2H: 156, tintS: 0.32, tintL: 0.92 },
  },
  {
    name: '먹',
    base: { paperS: 0, paperL: 0.98, inkS: 0, inkL: 0.07, primaryS: 0, primaryL: 0.17, primaryH: 0, accentS: 0.86, accentL: 0.5, accentH: 0, accent2S: 0, accent2L: 0.55, accent2H: 0, tintS: 0, tintL: 0.93 },
  },
  {
    name: '솜사탕',
    base: { paperS: 0.55, paperL: 0.985, inkS: 0.38, inkL: 0.2, primaryS: 0.85, primaryL: 0.62, primaryH: 0, accentS: 0.8, accentL: 0.68, accentH: 62, accent2S: 0.72, accent2L: 0.7, accent2H: 128, tintS: 0.62, tintL: 0.94 },
  },
]

type Tone = { name: string; delta: Partial<Params> }

const TONES: Tone[] = [
  { name: '본디', delta: {} },
  { name: '여린', delta: { primaryL: 0.09, accentL: 0.06, accent2L: 0.05, tintL: 0.02 } },
  { name: '깊은', delta: { primaryL: -0.1, accentL: -0.06, accent2L: -0.05, tintL: -0.04 } },
  { name: '눈부신', delta: { primaryS: 0.14, accentS: 0.12, accent2S: 0.1 } },
  { name: '물먹은', delta: { primaryS: -0.2, accentS: -0.16, accent2S: -0.14 } },
  { name: '온기', delta: { primaryH: 14, accentH: 18, accent2H: 10, paperS: 0.04 } },
  { name: '서리', delta: { primaryH: -16, accentH: -12, accent2H: -18 } },
  { name: '고요', delta: { primaryS: -0.1, primaryL: 0.05, accentS: -0.12, inkL: 0.03 } },
  { name: '단단한', delta: { inkL: -0.04, primaryS: 0.1, primaryL: -0.06, accentS: 0.16 } },
  { name: '달빛', delta: { paperL: 0.02, primaryL: 0.12, accentL: 0.1, accent2L: 0.08 } },
]

const clampS = (v: number) => Math.min(1, Math.max(0, v))
const clampL = (v: number) => Math.min(0.99, Math.max(0.04, v))

/** Relative luminance, WCAG definition. */
export function luminance(hex: string): number {
  const channel = (i: number) => {
    const v = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2)
}

/** WCAG contrast ratio: 1 (identical) to 21 (black on white). */
export function contrast(a: string, b: string): number {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

/**
  A palette is only usable if a mark drawn in it stays visible: a tone is
  pushed lighter or darker until it separates from the paper. Logos have to
  survive a photocopy, so the bar is an obvious step, not a subtle one.
*/
function readable(hue: number, sat: number, lum: number, paper: string, target: number): string {
  const step = luminance(paper) > 0.4 ? -0.045 : 0.045
  let value = lum
  let color = hsl(hue, sat, value)
  for (let k = 0; k < 14 && contrast(color, paper) < target; k++) {
    value = clampL(value + step)
    color = hsl(hue, sat, value)
  }
  return color
}

function buildPalette(family: { name: string; base: Params }, tone: Tone, hue: number): Palette {
  const p: Params = { ...family.base }
  for (const key of Object.keys(tone.delta) as Array<keyof Params>) {
    p[key] += tone.delta[key]!
  }
  const paper = hsl(hue, clampS(p.paperS), clampL(p.paperL))
  return {
    name: `${family.name} · ${tone.name}`,
    paper,
    ink: hsl(hue, clampS(p.inkS), clampL(p.inkL)),
    primary: readable(hue + p.primaryH, clampS(p.primaryS), clampL(p.primaryL), paper, 2.1),
    accent: readable(hue + p.accentH, clampS(p.accentS), clampL(p.accentL), paper, 2.6),
    accent2: hsl(hue + p.accent2H, clampS(p.accent2S), clampL(p.accent2L)),
    tint: hsl(hue, clampS(p.tintS), clampL(p.tintL)),
  }
}

/** Ten families × ten tones = one hundred named palettes. */
export const PALETTES: PaletteRecipe[] = FAMILIES.flatMap((family) =>
  TONES.map((tone) => ({
    name: `${family.name} · ${tone.name}`,
    make: (hue: number) => buildPalette(family, tone, hue),
  })),
)
