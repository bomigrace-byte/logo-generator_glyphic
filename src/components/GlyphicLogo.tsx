/*
  Glyphic identity, taken from the brand files: seven lifted petals around a
  dark core, wordmark set in Instrument Serif. The rosette is drawn once with
  the brand's periwinkle so the app's own logo belongs to the mark family it
  generates.
*/

const PETAL_ANGLES = [42.86, 94.29, 145.71, 197.14, 248.57, 300, 351.43]

export function GlyphicMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g transform="translate(1.88 3.93) scale(0.935)">
        {PETAL_ANGLES.map((angle) => (
          <path
            key={angle}
            d="M50 50C41.2 33.28 42.08 13.04 50 6C57.92 13.04 58.8 33.28 50 50Z"
            fill="var(--color-brand)"
            stroke="var(--color-canvas)"
            strokeWidth="1.1"
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="9" fill="var(--color-brand-ink)" />
      </g>
    </svg>
  )
}

export function GlyphicLogo() {
  return (
    <a href="/" className="flex items-center gap-2.5" aria-label="Glyphic 홈">
      <GlyphicMark className="size-[26px] shrink-0" />
      <span className="font-brand text-[20px] leading-none tracking-[-0.01em] text-brand">Glyphic</span>
    </a>
  )
}
