/*
  Regenerates src/brand/localFonts.ts from the fonts installed on this machine.

    bun run scripts/local-fonts.ts

  The scan runs in PowerShell (WPF exposes each typeface's glyph map), then the
  result is reduced to family, latin/hangul coverage and shipped weights. Run it
  again after installing or removing fonts.
*/
import { execFileSync } from 'node:child_process'
import { readFileSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** Families the curated pairing list already covers; they would duplicate. */
const CURATED = new Set([
  'Playfair Display', 'Instrument Serif', 'Space Grotesk', 'Archivo Black', 'Bodoni Moda', 'Syne',
  'DM Sans', 'Manrope', 'Fraunces', 'Big Shoulders Display', 'Space Mono', 'DM Serif Display',
  'Libre Baskerville', 'Alfa Slab One', 'Oswald', 'Italiana', 'Anton', 'Outfit', 'JetBrains Mono',
  'Bricolage Grotesque', 'Inter', 'Karla', 'Work Sans', 'Public Sans', 'Sora', 'Plus Jakarta Sans',
  'Instrument Sans', 'Josefin Sans',
  'Gowun Batang', 'Gowun Dodum', 'Black Han Sans', 'Do Hyeon', 'Song Myung', 'IBM Plex Sans KR',
  'Noto Sans KR', 'Noto Serif KR', 'Hahmlet', 'Gothic A1', 'Jua', 'Gaegu', 'Sunflower',
  'Bagel Fat One', 'Nanum Myeongjo', 'Nanum Gothic',
])

/** Icon and dingbat families have letters in their cmap but no readable type. */
const BLOCK = [
  'wingding', 'webding', 'marlett', 'bookshelf', 'ms reference', 'mdl2', 'fluent icon',
  'ui symbol', 'ui emoji', 'dingbat', 'barcode', 'qr code', 'hololens', 'emoji',
]

const tsv = join(tmpdir(), `glyphic-fonts-${Date.now()}.tsv`)

try {
  execFileSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'scripts/font-scan.ps1', '-Path', tsv],
    { stdio: 'inherit' },
  )

  const raw = readFileSync(tsv, 'utf8').replace(/^\uFEFF/, '')
  const seen = new Set<string>()
  const rows: Array<{ family: string; flags: 0 | 1 | 2; weights: string }> = []

  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue
    const [familyRaw, latinRaw, hangulRaw, weightRaw] = line.split('\t')
    const family = (familyRaw ?? '').trim()
    if (!family || seen.has(family) || CURATED.has(family)) continue
    const lower = family.toLowerCase()
    if (BLOCK.some((word) => lower.includes(word))) continue
    const latin = latinRaw === '1'
    const hangul = hangulRaw === '1'
    if (!latin && !hangul) continue
    const weights = (weightRaw ?? '400')
      .split(',')
      .map(Number)
      .filter((value) => Number.isFinite(value) && value >= 100 && value <= 1000)
    seen.add(family)
    rows.push({
      family,
      flags: latin && hangul ? 1 : hangul ? 2 : 0,
      weights: weights.length ? Array.from(new Set(weights)).sort((a, b) => a - b).join(',') : '400',
    })
  }

  const body = rows
    .map(({ family, flags, weights }) => `  [${JSON.stringify(family)}, ${flags}, ${JSON.stringify(weights)}],`)
    .join('\n')

  const file = `/*
  Every font family installed on this computer that actually has letterforms,
  read from the system font directories (C:\\\\Windows\\\\Fonts and the per-user
  font folder) and reduced to what the generator needs.

  Coverage: 0 = latin only, 1 = latin + hangul, 2 = hangul only. Weights are
  the OpenType weights the family actually ships, so the wordmark asks for a
  weight that exists. Generated from the machine's font inventory; re-run the
  scan after installing new fonts.
*/

export type LocalFont = [family: string, coverage: 0 | 1 | 2, weights: string]

export const LOCAL_FONTS: LocalFont[] = [
${body}
]
`

  await Bun.write('src/brand/localFonts.ts', file)
  console.log(`wrote src/brand/localFonts.ts with ${rows.length} installed families`)
} finally {
  try {
    unlinkSync(tsv)
  } catch {
    /* the scan may have failed before writing */
  }
}
