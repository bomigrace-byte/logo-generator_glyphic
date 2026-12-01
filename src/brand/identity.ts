/*
  Ties the three generators together. Two names in, three complete directions
  out: a mark, a palette and a type pairing, all derived from the same seed.
*/

import { PALETTES, type Palette } from './colors'
import { conceptForGlyph, matchConcept, type Concept } from './concepts'
import { hashSeed, rngFrom, shuffle } from './hash'
import type { GlyphId } from './glyphs'
import { buildMark, MARK_KINDS, type Form, type Mark, type MarkKind } from './marks'
import { PAIRINGS, scriptOf, type Pairing, type Script } from './type'

export type Wordmark = { text: string; caps: boolean; tracking: number; weight: number }

export type Direction = {
  id: string
  title: string
  note: string
  palette: Palette
  pairing: Pairing
  mark: Mark
  initials: string
  wordmark: Wordmark
  scale: Array<{ label: string; size: number }>
}

export type Identity = {
  idea: string
  brand: string
  script: Script
  variant: number
  /** The motif read off the idea, or null when the name suggests none. */
  concept: Concept | null
  directions: Direction[]
}

const HANGUL = /[\u3130-\u318f\uac00-\ud7a3]/
const SCALE_LABELS = ['디스플레이', '타이틀', '헤딩', '본문', '캡션']

export function initialsOf(name: string): string {
  const words = name.trim().split(/[\s\-_·|/&]+/).filter(Boolean)
  if (words.length === 0) return '·'
  if (words.length >= 2) {
    return words
      .slice(0, 2)
      .map((word) => (HANGUL.test(word.charAt(0)) ? word.charAt(0) : word.charAt(0).toUpperCase()))
      .join('')
  }
  const word = words[0]!
  if (HANGUL.test(word.charAt(0))) return word.slice(0, 1)
  const letters = word.replace(/[^a-zA-Z0-9]/g, '')
  return (letters.slice(0, 2) || word.slice(0, 1)).toUpperCase()
}

/*
  Letter shapes as numbers. Hangul syllables are decomposed into initial,
  vowel and final so each one contributes a plausible stroke count; latin
  letters and digits fall back to their code point. Counting the strokes of
  "새벽 산책" therefore says something different from "slow ritual", and that
  difference drives petal count, column count and rotation inside the mark.
*/
const INITIAL_STROKES = [1, 2, 1, 2, 3, 3, 3, 4, 5, 2, 4, 1, 3, 4, 4, 2, 3, 4, 3]
const VOWEL_STROKES = [2, 3, 3, 4, 2, 3, 3, 4, 2, 4, 5, 3, 3, 2, 4, 5, 3, 3, 1, 2, 1]

function strokesOf(letter: string): number {
  const code = letter.codePointAt(0) ?? 0
  if (code >= 0xac00 && code <= 0xd7a3) {
    const syllable = code - 0xac00
    const initial = INITIAL_STROKES[Math.floor(syllable / 588)] ?? 2
    const vowel = VOWEL_STROKES[Math.floor((syllable % 588) / 28)] ?? 2
    const final = syllable % 28
    return initial + vowel + (final ? (INITIAL_STROKES[final - 1] ?? 2) : 0)
  }
  return 1 + (code % 4)
}

/** Reads the idea name (falling back to the brand) for the mark's geometry. */
export function formOf(idea: string, brand: string): Form {
  const source = (idea.trim() || brand.trim()).normalize('NFC')
  const letters = Array.from(source.replace(/[\s\-_·|/&.,]+/g, ''))
  const span = Math.max(1, letters.length)
  const stroke = letters.reduce((total, letter) => total + strokesOf(letter), 0)

  return {
    span,
    stroke,
    petals: 5 + ((span * 3 + stroke) % 7),
    bars: 3 + ((span + stroke) % 5),
    tiles: 3 + ((span * 2 + stroke) % 3),
    lines: 4 + ((span + stroke * 3) % 5),
    spokes: 8 + 2 * ((span + stroke) % 9),
    angle: (stroke * 37 + span * 53) % 360,
  }
}

/** 을/를: the object particle follows the final consonant of a Korean word. */
function objectParticle(word: string): string {
  const code = word.charCodeAt(word.length - 1)
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 === 0 ? '를' : '을'
  return '을'
}

export function generateIdentity(input: {
  idea: string
  brand: string
  variant: number
  /** A pairing chosen by hand, applied to every direction instead of the draw. */
  pairing?: Pairing
  /** A motif chosen by hand, overriding what the names suggest. */
  motif?: GlyphId
  /**
    Redraw counters per direction. Zero keeps the draw; a higher number redraws
    only that direction, so one mark can be re-rolled while its neighbours stay.
  */
  rerolls?: number[]
}): Identity {
  const brand = input.brand.trim()
  const idea = input.idea.trim()
  const key = `${idea}::${brand}`
  const script: Script = scriptOf(brand) === 'latin' ? 'latin' : 'hangul'
  // The hue world follows the draw, not only the names: a new variant lands in
  // a different part of the wheel, so "다시 뽑기" reads as a different idea
  // rather than the same palette turned slightly.
  const baseHue = hashSeed(`${key}|${input.variant}`) % 360

  // The idea's subject, if it names something drawable. This is what makes a
  // badminton club get a shuttlecock rather than a grid of squares.
  const concept = input.motif ? conceptForGlyph(input.motif) : matchConcept(idea, brand)

  const rMarks = rngFrom(`${key}|marks|${input.variant}`)
  /*
    With a motif every direction draws that subject — as a symbol, as a badge
    and as an illustration — so the idea name visibly decides the shapes.
    Without one, the monogram leads (it is literally the brand's letters) and
    two graphic marks follow; a stack of abstract shapes reads as decoration.
  */
  const kinds: MarkKind[] = concept
    ? ['emblem', 'badge', 'figure']
    : ['monogram', ...shuffle(rMarks, MARK_KINDS.filter((kind) => kind !== 'monogram')).slice(0, 2)]

  const rType = rngFrom(`${key}|type|${input.variant}`)
  const pairings = shuffle(rType, PAIRINGS.filter((p) => p.scripts.includes(script))).slice(0, 3)

  const rPalette = rngFrom(`${key}|palette|${input.variant}`)
  const recipes = shuffle(rPalette, PALETTES).slice(0, 3)

  const initials = initialsOf(brand)
  // One form per name pair, shared by all three directions, so the letters
  // shape every mark while the draw still changes the rest.
  const form = formOf(idea, brand)

  const directions: Direction[] = kinds.map((kind, index) => {
    const redraw = input.rerolls?.[index] ?? 0
    // A redrawn direction gets its own stream, so its neighbours do not move.
    const alt = redraw ? rngFrom(`${key}|redraw|${input.variant}|${index}|${redraw}`) : null
    const rng = rngFrom(`${key}|dir|${input.variant}|${index}${redraw ? `|${redraw}` : ''}`)
    const pool = PAIRINGS.filter((item) => item.scripts.includes(script))
    const pairing = input.pairing ?? (alt ? pool[Math.floor(alt() * pool.length)]! : pairings[index]!)
    // The jitter is drawn for every direction, redrawn or not, so a redraw in A
    // cannot shift the hue of B and C.
    const jitter = rPalette() * 18
    const palette = alt
      ? PALETTES[Math.floor(alt() * PALETTES.length)]!.make((baseHue + index * 137.5 + alt() * 360) % 360)
      : recipes[index]!.make((baseHue + index * 137.5 + jitter) % 360)
    const mark = buildMark(kind, {
      palette,
      rng,
      initials,
      font: pairing.display,
      weight: pairing.displayWeight,
      form,
      concept,
    })
    const motif =
      concept && (kind === 'emblem' || kind === 'badge' || kind === 'figure')
        ? `${concept.label} 모티프를 ${mark.label}로 그렸습니다. `
        : ''

    return {
      id: `${kind}-${index}`,
      title: `${mark.label} · ${palette.name}`,
      note: `${motif}${palette.name} 팔레트 위에 ${mark.label} 마크와 ${pairing.name}${objectParticle(pairing.name)} 조합했습니다.`,
      palette,
      pairing,
      mark,
      initials,
      wordmark: { text: brand, caps: pairing.caps, tracking: pairing.tracking, weight: pairing.displayWeight },
      scale: SCALE_LABELS.map((name, i) => ({
        label: name,
        size: Math.round(16 * Math.pow(pairing.ratio, 3 - i)),
      })),
    }
  })

  return { idea, brand, script, variant: input.variant, concept, directions }
}
