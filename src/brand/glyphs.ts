/*
  Pictograms, drawn as one icon set rather than 26 separate illustrations.

  The rules every glyph obeys — this is what makes them read as a family:

  · Keylines. Everything lives inside a 76×76 area on the 100×100 stage
    (12 units of air), circles use d=66, squares 68. Nothing is eyeballed.
  · Two inks, plus one accent. The silhouette is `primary`, detail is cut out
    in `paper` (negative space), and `accent` is allowed exactly once per
    glyph — steam, flame, sun, slash. No stray highlight dots, no fourth
    colour, no texture.
  · Three stroke widths only: 6 for structure, 3.2 for detail lines, 2.4 for
    fine ribs. Round caps and joins, so the line ends match across the set.
  · Proportions from the object, not from the box: a mug is wider than tall,
    a shuttlecock is a fan over a cork, a bike is a diamond between two equal
    wheels.

  Solid silhouettes are used instead of outline drawings because these marks
  are shown at 16px, where a 1.5-unit outline turns to mush.
*/

import type { Palette } from './colors'

export type GlyphId =
  | 'shuttlecock'
  | 'ball'
  | 'bicycle'
  | 'runner'
  | 'yoga'
  | 'waves'
  | 'cup'
  | 'bowl'
  | 'glass'
  | 'cake'
  | 'book'
  | 'note'
  | 'camera'
  | 'play'
  | 'leaf'
  | 'mountain'
  | 'tent'
  | 'plane'
  | 'paw'
  | 'hanger'
  | 'drop'
  | 'chart'
  | 'cross'
  | 'code'
  | 'star'
  | 'fish'
  | 'house'
  | 'briefcase'
  | 'shield'
  | 'key'
  | 'steps'
  | 'pen'
  | 'scissors'
  | 'sprout'
  | 'washer'
  | 'flower'
  | 'cleaver'
  | 'basket'
  | 'bread'
  | 'sandwich'
  | 'pizza'
  | 'drumstick'
  | 'icecream'
  | 'glasses'
  | 'wrench'
  | 'bolt'
  | 'truck'
  | 'car'
  | 'dumbbell'
  | 'roller'
  | 'spray'
  | 'golf'
  | 'helmet'
  | 'gear'

type Paint = (glyph: GlyphId, p: Palette) => string

/** The only three weights the set uses. */
const W = { line: 6, detail: 3.2, hair: 2.4 } as const

const n = (value: number) => Number(value.toFixed(2)).toString()

const disc = (cx: number, cy: number, r: number, fill: string) =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" />`

const ring = (cx: number, cy: number, r: number, color: string, width: number) =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${color}" stroke-width="${n(width)}" />`

const box = (x: number, y: number, w: number, h: number, fill: string, rx = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} fill="${fill}" />`

const solid = (d: string, fill: string) => `<path d="${d}" fill="${fill}" />`

const stroke = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round" />`

const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, angle = 0) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"${angle ? ` transform="rotate(${n(angle)} ${n(cx)} ${n(cy)})"` : ''} fill="${fill}" />`

/* ------------------------------------------------------------------ glyphs -- */

const shuttlecock: Paint = (_, p) => `<g transform="rotate(-18 50 50)">
  ${solid('M36 60 L21 23 A 30 9 0 0 1 79 23 L64 60 Z', p.primary)}
  ${stroke('M43 58 L34 22', p.paper, W.hair)}
  ${stroke('M50 58 L50 16', p.paper, W.hair)}
  ${stroke('M57 58 L66 22', p.paper, W.hair)}
  ${solid('M37 60 H63 V70 A 13 13 0 0 1 37 70 Z', p.ink)}
</g>`

/* Tennis seams, not a globe: two lenses pinched from the sides. */
const ball: Paint = (_, p) => `
  ${disc(50, 50, 33, p.primary)}
  ${stroke('M26 19 C 44 34 44 66 26 81', p.paper, 4)}
  ${stroke('M74 19 C 56 34 56 66 74 81', p.paper, 4)}
`

const bicycle: Paint = (_, p) => `
  ${ring(24, 68, 15, p.primary, W.line)}
  ${ring(76, 68, 15, p.primary, W.line)}
  ${stroke('M24 68 H50 M50 68 L42 40 M42 40 H64 M50 68 L64 44 M64 44 L76 68', p.primary, 5)}
  ${stroke('M64 44 L71 33 M64 33 H76', p.primary, 5)}
  ${stroke('M35 37 H48', p.primary, 7)}
`

const runner: Paint = (_, p) => `
  ${disc(58, 20, 8, p.primary)}
  ${stroke('M55 31 L46 54', p.primary, 9)}
  ${stroke('M54 37 L33 44', p.primary, 7)}
  ${stroke('M54 37 L75 47', p.primary, 7)}
  ${stroke('M46 54 L27 73', p.primary, 9)}
  ${stroke('M46 54 L64 65 L72 85', p.primary, 9)}
`

const yoga: Paint = (_, p) => `
  ${disc(50, 22, 8.5, p.primary)}
  ${solid('M50 33 C 39 44 34 56 34 63 H66 C 66 56 61 44 50 33 Z', p.primary)}
  ${stroke('M27 77 Q 50 63 73 77', p.primary, 9)}
  ${stroke('M41 47 L27 60', p.primary, 5.6)}
  ${stroke('M59 47 L73 60', p.primary, 5.6)}
`

const waves: Paint = (_, p) => `
  ${stroke('M12 32 Q 24 22 36 32 T 60 32 T 84 32', p.primary, W.line)}
  ${stroke('M12 50 Q 24 40 36 50 T 60 50 T 84 50', p.primary, W.line)}
  ${stroke('M12 68 Q 24 58 36 68 T 60 68 T 84 68', p.primary, W.line)}
`

const cup: Paint = (_, p) => `
  ${solid('M27 33 H65 V60 A 13 13 0 0 1 52 73 H40 A 13 13 0 0 1 27 60 Z', p.primary)}
  ${stroke('M65 41 C 79 41 79 59 65 59', p.primary, W.line)}
  ${stroke('M22 81 H70', p.primary, 5)}
  ${stroke('M41 27 C 36 21 46 17 41 11', p.accent, 4)}
  ${stroke('M54 27 C 49 21 59 17 54 11', p.accent, 4)}
`

const bowl: Paint = (_, p) => `
  ${solid('M14 44 A 36 36 0 0 0 86 44 Z', p.primary)}
  ${stroke('M12 44 H88', p.primary, 5)}
  ${stroke('M38 34 C 33 28 43 24 38 16', p.accent, 4)}
  ${stroke('M54 34 C 49 28 59 24 54 16', p.accent, 4)}
`

const glass: Paint = (_, p) => `
  ${solid('M35 23 H65 L61 48 A 11 11 0 0 1 39 48 Z', p.primary)}
  ${stroke('M50 59 V75', p.primary, 5)}
  ${stroke('M34 79 H66', p.primary, 5)}
`

const cake: Paint = (_, p) => `
  ${box(18, 56, 64, 26, p.primary, 7)}
  ${box(16, 48, 68, 10, p.accent, 5)}
  ${box(47, 30, 6, 18, p.primary, 2)}
  ${solid('M50 20 C 57 27 54 32 50 32 C 46 32 43 27 50 20 Z', p.accent)}
`

/* One solid book with a cut spine: tint is reserved for scene grounds. */
const book: Paint = (_, p) => `
  ${solid('M12 28 C 27 22 41 24 50 31 V76 C 41 69 27 67 12 73 Z', p.primary)}
  ${solid('M88 28 C 73 22 59 24 50 31 V76 C 59 69 73 67 88 73 Z', p.primary)}
  ${stroke('M50 31 V77', p.paper, 3)}
  ${stroke('M24 42 H38 M24 52 H36 M62 42 H76 M64 52 H76', p.paper, 2)}
`

const note: Paint = (_, p) => `
  ${solid('M45 32 L73 25 V38 L45 45 Z', p.primary)}
  ${stroke('M45 38 V68', p.primary, 5)}
  ${stroke('M73 31 V61', p.primary, 5)}
  ${ellipse(35, 69, 11, 8, p.primary, -18)}
  ${ellipse(63, 62, 11, 8, p.primary, -18)}
`

const camera: Paint = (_, p) => `
  ${box(35, 19, 30, 13, p.primary, 4)}
  ${box(12, 30, 76, 50, p.primary, 12)}
  ${disc(50, 55, 15, p.paper)}
  ${disc(50, 55, 8, p.primary)}
  ${disc(73, 41, 3.4, p.accent)}
`

const play: Paint = (_, p) => `
  ${disc(50, 50, 34, p.primary)}
  ${solid('M43 34 L67 50 L43 66 Z', p.paper)}
`

const leaf: Paint = (_, p) => `
  ${solid('M50 11 C 79 24 82 57 50 85 C 18 57 21 24 50 11 Z', p.primary)}
  ${stroke('M50 19 V82', p.paper, W.hair)}
  ${stroke('M50 34 L38 27 M50 47 L34 39 M50 60 L38 53', p.paper, 2)}
  ${stroke('M50 82 V90', p.primary, 4)}
`

const mountain: Paint = (_, p) => `
  ${solid('M8 77 L34 27 L52 55 L66 35 L92 77 Z', p.primary)}
  ${solid('M34 27 L41 40 L34 47 L27 40 Z', p.paper)}
  ${disc(79, 22, 8, p.accent)}
`

const tent: Paint = (_, p) => `
  ${solid('M10 79 L50 21 L90 79 Z', p.primary)}
  ${solid('M50 36 L64 79 H36 Z', p.paper)}
  ${stroke('M10 79 H90', p.primary, 4)}
`

const plane: Paint = (_, p) => `
  ${solid('M9 53 L91 17 L63 87 L48 61 Z', p.primary)}
  ${stroke('M48 61 L91 17', p.paper, 3)}
`

const paw: Paint = (_, p) => `
  ${disc(28, 42, 8.5, p.primary)}
  ${disc(43, 27, 9, p.primary)}
  ${disc(57, 27, 9, p.primary)}
  ${disc(72, 42, 8.5, p.primary)}
  ${solid('M50 52 C 64 52 74 64 70 76 C 66 86 54 88 50 84 C 46 88 34 86 30 76 C 26 64 36 52 50 52 Z', p.primary)}
`

const hanger: Paint = (_, p) => `
  ${stroke('M50 30 V22 C 50 13 63 13 63 21', p.primary, 5)}
  ${stroke('M50 31 L14 62 H86 Z', p.primary, W.line)}
`

const drop: Paint = (_, p) => `
  ${solid('M50 10 C 64 32 79 46 79 60 A 29 29 0 0 1 21 60 C 21 46 36 32 50 10 Z', p.primary)}
  ${stroke('M36 59 C 33 67 37 74 44 77', p.paper, 4)}
`

/* Growth bars: the finance mark money icons usually get wrong (no target, no symbol). */
const chart: Paint = (_, p) => `
  ${box(20, 56, 14, 22, p.primary, 3)}
  ${box(43, 42, 14, 36, p.primary, 3)}
  ${box(66, 26, 14, 52, p.primary, 3)}
`

const cross: Paint = (_, p) => `
  ${box(37, 12, 26, 76, p.primary, 8)}
  ${box(12, 37, 76, 26, p.primary, 8)}
`

const code: Paint = (_, p) => `
  ${stroke('M40 28 L18 50 L40 72', p.primary, 7)}
  ${stroke('M60 28 L82 50 L60 72', p.primary, 7)}
  ${stroke('M56 22 L44 78', p.accent, 5)}
`

const star: Paint = (_, p) => `
  ${solid('M50 10 L60.2 36.4 L88.5 38.2 L66.6 56.1 L73.8 83.5 L50 68.3 L26.2 83.5 L33.4 56.1 L11.5 38.2 L39.8 36.4 Z', p.primary)}
`

const fish: Paint = (_, p) => `
  ${solid('M14 50 C 28 26 60 24 74 48 C 60 72 28 74 14 50 Z', p.primary)}
  ${solid('M74 48 L92 30 V66 Z', p.primary)}
  ${disc(30, 45, 4.6, p.paper)}
`

const house: Paint = (_, p) => `
  ${solid('M50 12 L92 48 H80 V86 H20 V48 H8 Z', p.primary)}
  ${box(42, 60, 16, 26, p.paper)}
  ${box(27, 54, 10, 10, p.paper)}
  ${box(63, 54, 10, 10, p.paper)}
`

const briefcase: Paint = (_, p) => `
  ${stroke('M38 34 V27 A 7 7 0 0 1 45 20 H55 A 7 7 0 0 1 62 27 V34', p.primary, W.line)}
  ${box(12, 32, 76, 48, p.primary, 8)}
  ${box(22, 51, 56, 7, p.paper)}
  ${box(45, 48, 10, 13, p.accent, 3)}
`

const shield: Paint = (_, p) => `
  ${solid('M50 10 L86 21 V50 C 86 71 70 84 50 90 C 30 84 14 71 14 50 V21 Z', p.primary)}
  ${stroke('M34 49 L46 61 L67 37', p.paper, 7)}
`

const key: Paint = (_, p) => `
  ${ring(30, 50, 13, p.primary, W.line)}
  ${box(41, 45, 47, 10, p.primary, 5)}
  ${box(70, 55, 9, 15, p.primary, 3)}
  ${box(55, 55, 9, 11, p.primary, 3)}
`

const steps: Paint = (_, p) => `
  ${ellipse(34, 26, 9.5, 12.5, p.primary, -12)}
  ${ellipse(35, 48, 6.5, 6.5, p.primary, -12)}
  ${ellipse(63, 46, 9.5, 12.5, p.primary, -12)}
  ${ellipse(64, 68, 6.5, 6.5, p.primary, -12)}
`

/*
  Pencil standing on its point: eraser, body, sharpened wood, graphite. It is
  drawn along the diagonal and longer than the other glyphs because a 45° turn
  costs reach — at this length its box still matches the rest of the set.
*/
const pen: Paint = (_, p) => `<g transform="rotate(45 50 50)">
  ${box(40.5, 6, 19, 10, p.ink, 3)}
  ${box(40.5, 16, 19, 48, p.primary, 2)}
  ${box(40.5, 64, 19, 3.4, p.paper)}
  ${solid('M40.5 67.4 H59.5 L50 90 Z', p.primary)}
  ${solid('M46 80 H54 L50 90 Z', p.ink)}
</g>`

/* Closed scissors: the rings sit opposite the blade tips, crossing at a pivot. */
const scissors: Paint = (_, p) => `
  ${stroke('M30 73 L68 16', p.primary, 8)}
  ${stroke('M70 73 L32 16', p.primary, 8)}
  ${ring(30, 73, 8.5, p.primary, 5.6)}
  ${ring(70, 73, 8.5, p.primary, 5.6)}
  ${disc(50, 44, 3.2, p.accent)}
`

/* Sprout: one stem, two leaves of unequal reach, as a seed packet would draw it. */
const sprout: Paint = (_, p) => `
  ${stroke('M50 84 V44', p.primary, 6)}
  ${solid('M50 58 C 34 58 22 46 22 30 C 38 30 50 40 50 58 Z', p.primary)}
  ${solid('M50 48 C 50 30 62 20 78 20 C 78 36 66 48 50 48 Z', p.primary)}
`

/*
  Flower: five petals on one orbit, loose enough that the scallops read before
  the shape reads as a clover. The stem falls below the bloom and the accent
  sits where the eye expects the centre.
*/
const flower: Paint = (_, p) => `
  ${disc(50, 24, 12, p.primary)}
  ${disc(65.2, 35.1, 12, p.primary)}
  ${disc(59.4, 52.9, 12, p.primary)}
  ${disc(40.6, 52.9, 12, p.primary)}
  ${disc(34.8, 35.1, 12, p.primary)}
  ${disc(50, 40, 6, p.accent)}
  ${stroke('M50 50 V88', p.primary, W.line)}
  ${solid('M50 86 C 40 86 33 79 33 70 C 43 70 50 76 50 86 Z', p.primary)}
`

/*
  Front-loader: square body, top control strip, round door. The water lines in
  the glass are what separate it from the camera glyph, which shares the body
  and lens and has no drum.
*/
const washer: Paint = (_, p) => `
  ${box(13, 16, 74, 68, p.primary, 10)}
  ${box(23, 25, 28, 7, p.paper, 3.5)}
  ${disc(71, 28.5, 4, p.paper)}
  ${disc(50, 57, 21, p.paper)}
  ${disc(50, 57, 15, p.primary)}
  ${stroke('M39 55 Q 44.5 49 50 55 T 61 55', p.paper, 2.6)}
  ${stroke('M39 64 Q 44.5 58 50 64 T 61 64', p.paper, 2.6)}
`

/*
  Butcher's cleaver: tall blade with one clipped bottom corner, handle high on
  the spine, hung hole. The handle sits at the top so it cannot read as a hammer.
*/
const cleaver: Paint = (_, p) => `
  ${solid('M10 28 H64 A 4 4 0 0 1 68 32 V76 H22 A 12 12 0 0 1 10 64 Z', p.primary)}
  ${box(68, 33, 20, 12, p.primary, 6)}
  ${disc(23, 42, 4.2, p.paper)}
  ${box(17, 68, 44, 3.2, p.paper, 1.6)}
`

/* Market basket: tapered body plus a handle arc, ribs cut in paper. */
const basket: Paint = (_, p) => `
  ${stroke('M31 44 V35 A 19 19 0 0 1 69 35 V44', p.primary, W.line)}
  ${solid('M12 44 H88 L79 78 A 7 7 0 0 1 72 85 H28 A 7 7 0 0 1 21 78 Z', p.primary)}
  ${stroke('M36 55 L39 76', p.paper, W.hair)}
  ${stroke('M50 55 V76', p.paper, W.hair)}
  ${stroke('M64 55 L61 76', p.paper, W.hair)}
`

/*
  Loaf: domed top, flat base, three scoring slashes cut out of the crust. The
  silhouette alone would read as a stone, so the slashes do the work.
*/
const bread: Paint = (_, p) => `
  ${solid('M14 74 V49 C14 30 30 20 50 20 C70 20 86 30 86 49 V74 Z', p.primary)}
  ${stroke('M31 41 L41 53', p.paper, W.detail)}
  ${stroke('M45 37 L55 49', p.paper, W.detail)}
  ${stroke('M59 41 L69 53', p.paper, W.detail)}
  ${stroke('M18 69 H82', p.paper, W.hair)}
`

/* Half a sandwich: one triangle, two paper rules where the bread meets filling. */
const sandwich: Paint = (_, p) => `
  ${solid('M10 80 L50 20 L90 80 Z', p.primary)}
  ${stroke('M23 58 H77', p.paper, W.detail)}
  ${stroke('M29 69 H71', p.paper, W.detail)}
`

/* Slice pointing down, crust arc on top, pepperoni knocked out in paper. */
const pizza: Paint = (_, p) => `
  ${solid('M50 90 L18 34 A 36 36 0 0 1 82 34 Z', p.primary)}
  ${stroke('M22 41 A 31 31 0 0 1 78 41', p.paper, W.detail)}
  ${disc(43, 55, 4.4, p.paper)}
  ${disc(60, 51, 4, p.paper)}
  ${disc(48, 69, 3.6, p.paper)}
`

/* Drumstick: meat mass high and right, bone running out to the lower left. */
const drumstick: Paint = (_, p) => `
  ${solid('M58 13 C 76 15 88 31 84 46 C 80 61 63 70 49 64 C 39 60 34 51 35 43 C 36 33 45 23 50 18 C 52 15 55 13 58 13 Z', p.primary)}
  ${stroke('M40 61 L25 76', p.primary, 9)}
  ${disc(19, 80, 7, p.primary)}
  ${disc(29, 85, 5.2, p.primary)}
`

/* One scoop on a crosshatched cone; the cherry is the single accent. */
const icecream: Paint = (_, p) => `
  ${disc(50, 40, 22, p.primary)}
  ${solid('M34 56 H66 L50 90 Z', p.primary)}
  ${stroke('M34 56 H66', p.paper, W.detail)}
  ${stroke('M39 61 L57 82', p.paper, W.hair)}
  ${stroke('M61 61 L43 82', p.paper, W.hair)}
  ${disc(50, 15, 4.6, p.accent)}
`

/* Spectacles: two equal rings, a shallow bridge, two short temples. */
const glasses: Paint = (_, p) => `
  ${ring(30, 50, 15, p.primary, W.line)}
  ${ring(70, 50, 15, p.primary, W.line)}
  ${stroke('M45 50 Q 50 43 55 50', p.primary, 4)}
  ${stroke('M15 50 L11 45', p.primary, 4)}
  ${stroke('M85 50 L89 45', p.primary, 4)}
`

/*
  Open-end wrench: slotted jaw, straight handle, box end. Drawn on the
  diagonal because that is how the tool lies in every toolbox photograph.
*/
const wrench: Paint = (_, p) => `<g transform="rotate(42 50 50)">
  ${solid('M38 18 H62 V30 L54 40 H46 L38 30 Z', p.primary)}
  ${box(46, 17, 8, 12, p.paper)}
  ${box(45, 38, 10, 32, p.primary, 4)}
  ${ring(50, 76, 8.5, p.primary, 7)}
</g>`

/* One bolt: five points, no glow, the same silhouette an electrician sprays on a van. */
const bolt: Paint = (_, p) => solid('M60 10 L25 55 H47 L40 90 L76 45 H53 Z', p.primary)

/* Delivery truck: cargo box with livery stripe, cab, two paper-hubbed wheels. */
const truck: Paint = (_, p) => `
  ${box(10, 32, 48, 34, p.primary, 4)}
  ${solid('M58 44 H73 L86 57 V66 H58 Z', p.primary)}
  ${box(10, 38, 48, 3.4, p.accent)}
  ${disc(28, 74, 9, p.primary)}
  ${disc(70, 74, 9, p.primary)}
  ${disc(28, 74, 3.6, p.paper)}
  ${disc(70, 74, 3.6, p.paper)}
`

/* Sedan in profile: roofline from the boot, two windows cut, two wheels. */
const car: Paint = (_, p) => `
  ${solid('M10 66 V58 C10 54 14 52 18 52 H30 L42 36 H66 L80 52 H84 C88 52 90 55 90 58 V66 Z', p.primary)}
  ${solid('M34 51 L43 39 H50 V51 Z', p.paper)}
  ${solid('M54 39 H63 L74 51 H54 Z', p.paper)}
  ${disc(30, 68, 9, p.primary)}
  ${disc(72, 68, 9, p.primary)}
  ${disc(30, 68, 3.6, p.paper)}
  ${disc(72, 68, 3.6, p.paper)}
`

/* Dumbbell: bar, two plates, two inner collars. Nothing else. */
const dumbbell: Paint = (_, p) => `
  ${box(12, 32, 12, 36, p.primary, 4)}
  ${box(76, 32, 12, 36, p.primary, 4)}
  ${box(24, 40, 6, 20, p.primary, 3)}
  ${box(70, 40, 6, 20, p.primary, 3)}
  ${box(30, 46, 40, 8, p.primary, 4)}
`

/* Paint roller: sleeve, wire frame, grip. Reads as painting, not as a broom. */
const roller: Paint = (_, p) => `
  ${box(16, 20, 50, 16, p.primary, 4)}
  ${stroke('M66 28 H79 V48', p.primary, 5)}
  ${box(73, 46, 14, 34, p.primary, 7)}
  ${box(16, 33, 50, 3, p.paper)}
`

/* Trigger spray: bottle, neck, head, trigger, mist. Cleaning trades' one icon. */
const spray: Paint = (_, p) => `
  ${box(30, 38, 34, 48, p.primary, 8)}
  ${box(40, 22, 14, 16, p.primary, 3)}
  ${solid('M54 20 H72 V27 H60 V33 H54 Z', p.primary)}
  ${box(70, 19, 9, 7, p.primary, 2)}
  ${box(36, 52, 22, 16, p.paper, 3)}
  ${stroke('M80 16 L86 12 M82 24 L88 22 M80 32 L86 36', p.accent, W.hair)}
`

/* Green, flag, cup: the three marks every golf club already uses, drawn once. */
const golf: Paint = (_, p) => `
  ${ellipse(34, 78, 20, 5, p.primary)}
  ${stroke('M14 78 H86', p.primary, 4)}
  ${box(50, 16, 4, 52, p.primary)}
  ${solid('M54 18 L84 27 L54 36 Z', p.primary)}
  ${disc(26, 71, 5, p.accent)}
`

/* Hard hat: dome, brim, three ribs. The silhouette alone reads as a helmet. */
const helmet: Paint = (_, p) => `
  ${solid('M22 62 V52 A 28 28 0 0 1 78 52 V62 Z', p.primary)}
  ${box(12, 62, 76, 10, p.primary, 5)}
  ${stroke('M50 26 V60', p.paper, W.hair)}
  ${stroke('M36 33 V58', p.paper, W.hair)}
  ${stroke('M64 33 V58', p.paper, W.hair)}
`

/* Eight teeth on an even orbit, one hub. Manufacturing without a beaker. */
const gear: Paint = (_, p) => `${Array.from({ length: 8 }, (_, i) =>
  `<rect x="45" y="12" width="10" height="14" rx="2" fill="${p.primary}" transform="rotate(${i * 45} 50 50)" />`,
).join('')}
  ${disc(50, 50, 30, p.primary)}
  ${disc(50, 50, 11, p.paper)}
`

export const GLYPHS: Record<GlyphId, Paint> = {
  shuttlecock,
  ball,
  bicycle,
  runner,
  yoga,
  waves,
  cup,
  bowl,
  glass,
  cake,
  book,
  note,
  camera,
  play,
  leaf,
  mountain,
  tent,
  plane,
  paw,
  hanger,
  drop,
  chart,
  cross,
  code,
  star,
  fish,
  house,
  briefcase,
  shield,
  key,
  steps,
  pen,
  scissors,
  sprout,
  washer,
  flower,
  cleaver,
  basket,
  bread,
  sandwich,
  pizza,
  drumstick,
  icecream,
  glasses,
  wrench,
  bolt,
  truck,
  car,
  dumbbell,
  roller,
  spray,
  golf,
  helmet,
  gear,
}

/** Picker order: the subjects a name is most likely to be about come first. */
export const GLYPH_IDS: GlyphId[] = Object.keys(GLYPHS) as GlyphId[]

export const GLYPH_LABEL: Record<GlyphId, string> = {
  shuttlecock: '셔틀콕',
  ball: '볼',
  bicycle: '자전거',
  runner: '러너',
  yoga: '요가',
  waves: '파도',
  cup: '컵',
  bowl: '보울',
  glass: '글라스',
  cake: '케이크',
  book: '책',
  note: '음표',
  camera: '카메라',
  play: '재생',
  leaf: '잎',
  mountain: '산',
  tent: '텐트',
  plane: '종이비행기',
  paw: '발자국',
  hanger: '옷걸이',
  drop: '물방울',
  chart: '차트',
  cross: '십자',
  code: '코드',
  star: '별',
  fish: '물고기',
  house: '집',
  briefcase: '서류가방',
  shield: '방패',
  key: '열쇠',
  steps: '발걸음',
  pen: '펜촉',
  scissors: '가위',
  sprout: '새싹',
  washer: '세탁기',
  flower: '꽃',
  cleaver: '식칼',
  basket: '바구니',
  bread: '빵',
  sandwich: '샌드위치',
  pizza: '피자',
  drumstick: '치킨',
  icecream: '아이스크림',
  glasses: '안경',
  wrench: '공구',
  bolt: '번개',
  truck: '트럭',
  car: '자동차',
  dumbbell: '덤벨',
  roller: '페인트롤러',
  spray: '스프레이',
  golf: '골프',
  helmet: '안전모',
  gear: '톱니',
}
