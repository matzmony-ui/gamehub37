// Daily Duel logo mark. Replaces the generic controller emoji that was
// previously shown in the navbar tile.
//
// The mark is a rounded tile gradient (violet → indigo) with a white
// abstract "D" formed by a lightning bolt + a chevron notch. Deliberately
// abstract so it reads as a brand mark, not a game icon.
//
// Sizes: controlled entirely by `className` on the wrapper, since the SVG
// is `w-full h-full`. Caller decides the footprint.

export default function Logo({ className = "h-9 w-9", withWordmark = false }) {
  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`relative grid place-items-center overflow-hidden rounded-xl
          bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600
          shadow-[0_4px_12px_-2px_rgba(79,70,229,0.45)]
          ${className}`}
        aria-label="Daily Duel"
      >
        {/* Inner specular highlight — gives the tile dimensionality */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent"
        />
        {/* The mark itself */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative h-[65%] w-[65%] text-white"
          aria-hidden
        >
          {/* Lightning bolt — the "D" */}
          <path
            d="M17 4 L10 17 L15 17 L13 28 L22 13 L17 13 Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Small 4-point sparkle top-right — the "daily" feel */}
          <path
            d="M25 6 L26 9 L29 10 L26 11 L25 14 L24 11 L21 10 L24 9 Z"
            fill="currentColor"
            opacity="0.85"
          />
        </svg>
      </div>
      {withWordmark && (
        <span className="text-base font-bold tracking-tight">Daily Duel</span>
      )}
    </div>
  );
}
