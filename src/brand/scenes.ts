/*
  The illustration family, drawn like a printed plate rather than a drawing.

  A scene is still three decisions — one ground, one subject drawn as a solid
  pictogram, one accent at most — but the finish is that of a print: a soft
  radial field behind, one shared light direction graded across the subject,
  a contact shadow where it meets the ground, and hairline geometry instead
  of flat colour blocks. Nothing is textured or sparkled; the richness comes
  from tone and line.

  Twenty subjects × nine grounds = one hundred and eighty scenes.
*/

import type { Palette } from './colors'
import type { Concept } from './concepts'
import { GLYPHS, type GlyphId } from './glyphs'
import { hashSeed, type Rng } from './hash'
import { boundsOf } from './system'

const W = { line: 6, hair: 2.4 } as const

const n = (value: number) => Number(value.toFixed(2)).toString()

const disc = (cx: number, cy: number, r: number, fill: string) =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" />`

const ring = (cx: number, cy: number, r: number, color: string, width: number, opacity = 1) =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${color}" stroke-width="${n(width)}"${opacity < 1 ? ` opacity="${opacity}"` : ''} />`

const box = (x: number, y: number, w: number, h: number, fill: string, rx = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} fill="${fill}" />`

const solid = (d: string, fill: string) => `<path d="${d}" fill="${fill}" />`

const stroke = (d: string, color: string, width: number, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ''} />`

const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" />`

/* ------------------------------------------------------------------ tone -- */

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) || 0

/** Blend two palette colours; used for the shaded side of a figure. */
function mix(a: string, b: string, t: number): string {
  const value = (i: number) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t)
  return `#${[0, 1, 2]
    .map((i) => Math.min(255, Math.max(0, value(i))).toString(16).padStart(2, '0'))
    .join('')}`
}

const stop = (offset: number, color: string, opacity = 1) =>
  `<stop offset="${n(offset)}" stop-color="${color}"${opacity < 1 ? ` stop-opacity="${n(opacity)}"` : ''} />`

/**
  Ids come off a hash of every colour the definitions use, so a figure is
  reproducible and two palettes can never share an id while drawing different
  tones.
*/
const sceneId = (p: Palette) => `s${hashSeed(`${p.paper}${p.ink}${p.primary}${p.tint}`).toString(36)}`

type Paints = {
  /** Atmospheric wash: the ground's light, not a colour block. */
  field: string
  /** Softer tint, for shapes that are meant to recede. */
  soft: string
  /** Contact shadow under the subject and on the ground. */
  shadow: string
}

/*
  One `<defs>` per scene, holding exactly the four tones the drawing uses: the
  field wash, the recessed tint, the contact shadow, and the subject's two
  paint gradients. They share one light direction in the scene's own
  coordinates, so a shape cannot pick up a private highlight.
*/
function paintsFor(p: Palette) {
  const id = sceneId(p)
  const deep = mix(p.tint, p.ink, 0.22)
  const light = 'x1="28" y1="10" x2="72" y2="90"'
  const defs = `<defs>
  <radialGradient id="${id}-f" gradientUnits="userSpaceOnUse" cx="50" cy="46" r="40">
    ${stop(0, p.tint, 0.9)}${stop(0.62, p.tint, 0.44)}${stop(1, p.tint, 0)}
  </radialGradient>
  <linearGradient id="${id}-t" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="92">
    ${stop(0, mix(p.tint, p.paper, 0.34))}${stop(1, deep)}
  </linearGradient>
  <radialGradient id="${id}-s" cx="0.5" cy="0.5" r="0.5">
    ${stop(0, p.ink, 0.13)}${stop(0.6, p.ink, 0.05)}${stop(1, p.ink, 0)}
  </radialGradient>
  <linearGradient id="${id}-p" gradientUnits="userSpaceOnUse" ${light}>
    ${stop(0, mix(p.primary, p.paper, 0.3))}${stop(0.52, p.primary)}${stop(1, mix(p.primary, p.ink, 0.32))}
  </linearGradient>
  <linearGradient id="${id}-k" gradientUnits="userSpaceOnUse" ${light}>
    ${stop(0, mix(p.ink, p.paper, 0.16))}${stop(0.52, p.ink)}${stop(1, mix(p.ink, p.primary, 0.3))}
  </linearGradient>
</defs>`

  return {
    defs,
    // The figure is painted with the gradients instead of flat fills: each
    // shape takes its own tone from the shared light, which is what separates
    // a printed plate from a bucket fill.
    graded: { ...p, primary: `url(#${id}-p)`, ink: `url(#${id}-k)` } as Palette,
    paints: {
      field: `url(#${id}-f)`,
      soft: `url(#${id}-t)`,
      shadow: `url(#${id}-s)`,
    } satisfies Paints,
  }
}

/** Subjects that already exist as pictograms are reused, not redrawn. */
const glyph = (id: GlyphId) => (p: Palette) => GLYPHS[id](id, p)

type Painter = (p: Palette) => string

/* ---------------------------------------------------------------- subjects -- */

const sun: Painter = (p) => {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i
    const from = 30
    const to = 40
    return stroke(
      `M${n(50 + Math.cos(a) * from)} ${n(46 + Math.sin(a) * from)} L${n(50 + Math.cos(a) * to)} ${n(46 + Math.sin(a) * to)}`,
      p.primary,
      W.line,
    )
  }).join('')
  return `${rays}${disc(50, 46, 22, p.primary)}`
}

const moon: Painter = (p) => `\n  ${disc(46, 44, 26, p.primary)}\n  ${disc(58, 38, 23, p.paper)}\n  ${disc(78, 24, 3, p.accent)}\n  ${disc(84, 42, 2, p.accent)}\n`

const plant: Painter = (p) => `\n  ${stroke('M50 60 V36', p.primary, 4)}\n  ${solid('M50 46 C 38 42 32 32 34 24 C 44 28 50 36 50 46 Z', p.primary)}\n  ${solid('M50 40 C 60 36 68 40 70 48 C 60 52 52 48 50 40 Z', p.primary)}\n  ${solid('M36 60 H64 L60 78 H40 Z', p.primary)}\n  ${disc(50, 30, 3, p.accent)}\n`

const bird: Painter = (p) => stroke('M16 50 C 26 32 42 34 50 48 C 58 34 74 32 84 50', p.primary, W.line)

const house: Painter = (p) => `\n  ${solid('M16 50 L50 24 L84 50 Z', p.primary)}\n  ${box(24, 50, 52, 30, p.primary)}\n  ${box(43, 60, 14, 20, p.paper)}\n  ${box(30, 56, 10, 9, p.paper)}\n`

const boat: Painter = (p) => `\n  ${solid('M53 24 L75 54 H53 Z', p.primary)}\n  ${solid('M47 30 L29 54 H47 Z', p.primary)}\n  ${stroke('M50 58 V22', p.paper, 2.4)}\n  ${solid('M16 58 H84 L70 76 H30 Z', p.primary)}\n`

const tree: Painter = (p) => `\n  ${box(46, 56, 8, 28, p.primary, 3)}\n  ${solid('M50 12 C 65 22 78 38 78 48 C 78 55 66 58 50 58 C 34 58 22 55 22 48 C 22 38 35 22 50 12 Z', p.primary)}\n`

const umbrella: Painter = (p) => `\n  ${stroke('M50 10 V16', p.primary, 4)}\n  ${solid('M12 46 A 38 38 0 0 1 88 46 Q 76 38 64 46 Q 50 38 38 46 Q 26 38 12 46 Z', p.primary)}\n  ${stroke('M50 46 V70 C 50 80 62 80 62 72', p.primary, 5)}\n`

const key: Painter = (p) => `\n  ${ring(34, 46, 13, p.primary, W.line)}\n  ${box(46, 43, 32, 6, p.primary, 3)}\n  ${box(70, 49, 5, 12, p.primary, 2)}\n  ${box(58, 49, 5, 9, p.primary, 2)}\n`

const butterfly: Painter = (p) => `\n  ${solid('M48 46 C 32 24 12 28 16 44 C 14 58 34 62 48 52 Z', p.primary)}\n  ${solid('M52 46 C 68 24 88 28 84 44 C 86 58 66 62 52 52 Z', p.primary)}\n  ${stroke('M50 34 V68', p.primary, 5)}\n  ${stroke('M50 34 C 46 28 43 26 40 25 M50 34 C 54 28 57 26 60 25', p.primary, W.hair)}\n`

const clock: Painter = (p) => `\n  ${ring(50, 46, 26, p.primary, W.line)}\n  ${stroke('M50 46 V32', p.primary, 5)}\n  ${stroke('M50 46 H62', p.primary, 5)}\n  ${disc(50, 46, 3, p.accent)}\n`

const stairs: Painter = (p) => solid('M12 78 H32 V64 H52 V50 H72 V36 H88 V78 Z', p.primary)

const bottle: Painter = (p) => `\n  ${solid('M43 20 H57 V30 C 63 34 66 40 66 48 V70 A 6 6 0 0 1 60 76 H40 A 6 6 0 0 1 34 70 V48 C 34 40 37 34 43 30 Z', p.primary)}\n  ${box(37, 52, 26, 14, p.paper, 3)}\n  ${disc(50, 59, 3, p.accent)}\n`

const feather: Painter = (p) => `\n  ${solid('M62 14 C 80 30 80 56 56 80 C 38 64 40 32 62 14 Z', p.primary)}\n  ${stroke('M60 20 C 58 40 56 58 53 76', p.paper, W.hair)}\n  ${stroke('M56 78 L44 90', p.primary, 4)}\n`

const eye: Painter = (p) => `\n  ${stroke('M10 48 C 28 28 72 28 90 48 C 72 68 28 68 10 48 Z', p.primary, W.line)}\n  ${disc(50, 48, 11, p.primary)}\n  ${disc(50, 48, 4.5, p.paper)}\n`

export const SUBJECTS: Array<{ name: string; draw: Painter }> = [
  { name: '산', draw: glyph('mountain') },
  { name: '해', draw: sun },
  { name: '달', draw: moon },
  { name: '화분', draw: plant },
  { name: '책', draw: glyph('book') },
  { name: '컵', draw: glyph('cup') },
  { name: '물고기', draw: glyph('fish') },
  { name: '새', draw: bird },
  { name: '집', draw: house },
  { name: '배', draw: boat },
  { name: '나무', draw: tree },
  { name: '우산', draw: umbrella },
  { name: '열쇠', draw: key },
  { name: '나비', draw: butterfly },
  { name: '별', draw: glyph('star') },
  { name: '시계', draw: clock },
  { name: '계단', draw: stairs },
  { name: '병', draw: bottle },
  { name: '깃털', draw: feather },
  { name: '눈', draw: eye },
]

/* ----------------------------------------------------------------- grounds -- */

type Ground = (p: Palette, paints: Paints) => string

/*
  Grounds are light and line, never a filled block: a soft field of tint under
  a hairline. The flat rectangle used to be what made a scene look painted in
  a drawing app rather than art-directed.
*/
const rule: Ground = (p) => `
  ${stroke('M14 82 H86', p.ink, 1.1, 0.4)}
  ${stroke('M50 82 H70', p.primary, 3.2)}
`

const dotted: Ground = (p) =>
  Array.from({ length: 9 }, (_, i) => disc(18 + i * 8, 82, 1.1, p.ink)).join('') +
  stroke('M14 82 H86', p.ink, 1.1, 0.18)

const arch: Ground = (p, { soft }) => `
  ${solid('M24 82 V50 A 26 26 0 0 1 76 50 V82 Z', soft)}
  ${stroke('M24 82 V50 A 26 26 0 0 1 76 50 V82', p.ink, 1.1, 0.32)}
`

/* The field wash behind every scene is already this disc; the ground only adds
   the hairline that turns it into a plate. */
const orb: Ground = (p) => ring(50, 46, 31, p.ink, 1.1, 0.3)

const plate: Ground = (p, { soft }) => `
  ${box(14, 14, 72, 68, soft, 8)}
  ${stroke('M14 26 V22 A 8 8 0 0 1 22 14 H26', p.ink, 1.1, 0.3)}
  ${stroke('M86 26 V22 A 8 8 0 0 0 78 14 H74', p.ink, 1.1, 0.3)}
`

const hills: Ground = (p) => `
  ${solid('M4 82 A 26 26 0 0 1 56 82 Z', p.tint)}
  ${solid('M44 82 A 22 22 0 0 1 88 82 Z', mix(p.tint, p.ink, 0.14))}
  ${stroke('M4 82 A 26 26 0 0 1 56 82', p.ink, 1.1, 0.28)}
  ${stroke('M44 82 A 22 22 0 0 1 88 82', p.ink, 1.1, 0.28)}
`

const ripples: Ground = (p) => `
  ${stroke('M14 76 Q 26 70 38 76 T 62 76 T 86 76', p.ink, 1.1, 0.42)}
  ${stroke('M18 84 Q 30 78 42 84 T 66 84 T 84 84', p.ink, 1.1, 0.24)}
`

/*
  The subject casts its own contact shadow (see `drawScene`), so this ground is
  a plinth edge — two hairlines — rather than a second shadow pinned to a fixed
  baseline under a subject that does not reach it.
*/
const floor: Ground = (p) => `
  ${stroke('M14 82 H86', p.ink, 1.1, 0.28)}
  ${stroke('M18 85 H82', p.ink, 1.1, 0.16)}
`

const frame: Ground = (p) => `
  ${ring(50, 50, 38, p.ink, 1.1, 0.28)}
  ${ring(50, 50, 34, p.ink, 0.9, 0.16)}
`

export const GROUNDS: Array<{ name: string; draw: Ground }> = [
  { name: '룰', draw: rule },
  { name: '점선', draw: dotted },
  { name: '아치', draw: arch },
  { name: '원', draw: orb },
  { name: '사각', draw: plate },
  { name: '언덕', draw: hills },
  { name: '물결', draw: ripples },
  { name: '바닥', draw: floor },
  { name: '프레임', draw: frame },
]

/** Twenty subjects × nine grounds = one hundred and eighty scenes. */
export const SCENES = SUBJECTS.flatMap((subject) => GROUNDS.map((ground) => ({ subject, ground })))

const SUBJECT_SCALE = 0.62

/*
  One composition for every scene: the field wash, the ground, a contact
  shadow, then the subject graded by one light direction. Mirroring is the only
  random move; it cannot muddy the drawing.

  The subject is held at a fixed share of the frame (0.62 of the stage, with a
  small jitter), so an emblem, a badge and an illustration of one idea read as
  one set. There is always a ground: without one the scene would be the emblem
  again.
*/
export function drawScene(p: Palette, rng: Rng, concept: Concept | null): string {
  const fitting = concept ? SCENES.filter((scene) => concept.scenes.includes(scene.subject.name)) : []

  let ground: Ground
  let subject: Painter

  if (concept && fitting.length === 0) {
    // A subject without a matching scene subject still gets its own pictogram on
    // a ground. Falling back to a random scene is what used to make an idea's
    // illustration unrelated to the idea.
    ground = GROUNDS[Math.min(GROUNDS.length - 1, Math.floor(rng() * GROUNDS.length))]!.draw
    subject = glyph(concept.glyph)
  } else {
    const pool = fitting.length > 0 && rng() > 0.2 ? fitting : SCENES
    const scene = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]!
    ground = scene.ground.draw
    subject = scene.subject.draw
  }

  const size = SUBJECT_SCALE + rng() * 0.05
  const mirror = rng() > 0.78
  const transform = `translate(50 46) scale(${n(mirror ? -size : size)} ${n(size)}) translate(-50 -50)`

  const { defs, graded, paints } = paintsFor(p)
  const art = `<g transform="${transform}">${subject(graded)}</g>`

  // The contact shadow is placed on the figure's own ink, not at a fixed
  // baseline: a short subject used to get a smudge floating underneath it.
  const box = boundsOf(art)
  const span = box ? box.x1 - box.x0 : 0
  const shadow = box
    ? ellipse(
        (box.x0 + box.x1) / 2,
        Math.min(88, box.y1 + 1.6),
        Math.min(26, Math.max(13, span * 0.34)),
        Math.min(5, Math.max(3, span * 0.07)),
        paints.shadow,
      )
    : ''

  return `${defs}${ellipse(50, 46, 40, 40, paints.field)}${shadow}${ground(p, paints)}${art}`
}
