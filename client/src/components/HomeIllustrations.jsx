// Illustration slots on the sides of the dashboard.
//
// The reference image has fully-rendered cartoon characters standing on
// numbered podiums with flags. Those are hand-painted artwork and cannot be
// faithfully reproduced with CSS/SVG primitives. This component provides the
// positioning, sizing, and a graceful placeholder — and lets you drop in the
// real art when ready.
//
// Usage:
//   - Save the two side illustrations as /client/public/illus-left.png and
//     /client/public/illus-right.png (roughly 400×600 each, transparent bg).
//   - Nothing else to change: this component auto-detects and shows them.
//   - If the PNGs are missing, a subtle SVG stand-in renders so the page
//     never looks broken.
//
// The illustrations are absolutely positioned relative to the dashboard's
// outer container, hidden below the `lg` breakpoint, and set to
// `pointer-events-none` so they never block card interaction.

export default function HomeIllustrations() {
  return (
    <>
      {/* ---- LEFT ---- characters + podiums #1/#2 + purple flag ---- */}
      <div
        className="pointer-events-none absolute left-0 top-20 z-0 hidden h-[540px] w-[360px] lg:block xl:w-[400px]"
        aria-hidden
      >
        <IllustrationSlot
          src="/illus-left.png"
          alt=""
          fallback={<LeftPodiumFallback />}
        />
      </div>

      {/* ---- RIGHT ---- characters tugging rope + podium #3 + red flag ---- */}
      <div
        className="pointer-events-none absolute right-0 top-32 z-0 hidden h-[540px] w-[360px] lg:block xl:w-[400px]"
        aria-hidden
      >
        <IllustrationSlot
          src="/illus-right.png"
          alt=""
          fallback={<RightPodiumFallback />}
        />
      </div>
    </>
  );
}

// Shows the image if it loads, otherwise the SVG fallback. No ugly broken-image
// icon if the PNG isn't there yet.
function IllustrationSlot({ src, alt, fallback }) {
  return (
    <object
      type="image/png"
      data={src}
      aria-label={alt}
      className="h-full w-full select-none"
    >
      {/* <object>'s fallback slot renders only if the resource is missing. */}
      {fallback}
    </object>
  );
}

// ---- LEFT fallback — podiums #1 #2, purple flag, vague character silhouettes
function LeftPodiumFallback() {
  return (
    <svg viewBox="0 0 360 540" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="leftFlag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
        <linearGradient id="podiumGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#4c1d95" />
        </linearGradient>
        <linearGradient id="podiumSilver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#3730a3" />
        </linearGradient>
      </defs>

      {/* Flag pole */}
      <rect x="30" y="20" width="4" height="280" fill="#6d28d9" opacity="0.8" />
      <circle cx="32" cy="18" r="8" fill="#8b5cf6" />

      {/* Purple flag */}
      <path d="M34 30 L34 140 L160 100 L134 85 L160 60 Z" fill="url(#leftFlag)" opacity="0.85" />
      {/* Crown on flag */}
      <path d="M70 75 L78 65 L86 75 L94 65 L102 75 L110 65 L118 75 L118 95 L70 95 Z" fill="#fff" opacity="0.55" />

      {/* Podium #1 (taller, center of slot) */}
      <g transform="translate(140, 320)">
        <rect x="0" y="0" width="120" height="180" rx="8" fill="url(#podiumGold)" />
        <rect x="0" y="0" width="120" height="12" fill="#000" opacity="0.2" />
        {/* #1 shield */}
        <path
          d="M40 70 Q60 65 80 70 L78 110 Q60 130 42 110 Z"
          fill="#fbbf24"
          stroke="#92400e"
          strokeWidth="2"
        />
        <text x="60" y="108" textAnchor="middle" fontSize="34" fontWeight="900" fill="#78350f">
          1
        </text>
      </g>

      {/* Podium #2 (shorter, left) */}
      <g transform="translate(30, 370)">
        <rect x="0" y="0" width="110" height="130" rx="8" fill="url(#podiumSilver)" />
        <rect x="0" y="0" width="110" height="12" fill="#000" opacity="0.2" />
        {/* #2 shield */}
        <path
          d="M30 50 Q55 45 80 50 L78 95 Q55 112 32 95 Z"
          fill="#cbd5e1"
          stroke="#475569"
          strokeWidth="2"
        />
        <text x="55" y="92" textAnchor="middle" fontSize="30" fontWeight="900" fill="#1e293b">
          2
        </text>
      </g>

      {/* Suggestive character silhouettes — deliberately soft, not realistic */}
      <g opacity="0.18">
        {/* Character on #1 */}
        <ellipse cx="200" cy="280" rx="26" ry="32" fill="#4c1d95" />
        <rect x="178" y="310" width="44" height="60" rx="10" fill="#4c1d95" />
        {/* Trophy in hand */}
        <rect x="188" y="230" width="24" height="26" fill="#f59e0b" opacity="0.5" />
        <rect x="184" y="256" width="32" height="6" fill="#f59e0b" opacity="0.5" />
        {/* Character on #2 */}
        <ellipse cx="85" cy="330" rx="22" ry="28" fill="#4c1d95" />
        <rect x="67" y="356" width="36" height="52" rx="8" fill="#4c1d95" />
      </g>

      {/* "Placeholder" hint — only visible on hover, keeps the page honest */}
      <text
        x="180"
        y="525"
        textAnchor="middle"
        fontSize="10"
        fill="#6d28d9"
        opacity="0.35"
      >
        drop /public/illus-left.png
      </text>
    </svg>
  );
}

// ---- RIGHT fallback — podium #3, red flag with controller, tug-of-war pose
function RightPodiumFallback() {
  return (
    <svg viewBox="0 0 360 540" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="rightFlag" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="1" stopColor="#be123c" />
        </linearGradient>
        <linearGradient id="podiumBronze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c2410c" />
          <stop offset="1" stopColor="#7c2d12" />
        </linearGradient>
      </defs>

      {/* Flag pole */}
      <rect x="320" y="30" width="4" height="260" fill="#92400e" opacity="0.8" />
      <circle cx="322" cy="28" r="7" fill="#fbbf24" />

      {/* Red flag */}
      <path d="M324 40 L324 150 L200 115 L228 95 L200 70 Z" fill="url(#rightFlag)" opacity="0.85" />
      {/* Controller silhouette on flag */}
      <g transform="translate(235, 95)" fill="#fff" opacity="0.75">
        <rect x="-8" y="-4" width="36" height="20" rx="8" />
        <circle cx="-2" cy="6" r="3" fill="#be123c" />
        <circle cx="22" cy="6" r="3" fill="#be123c" />
      </g>

      {/* Podium #3 (shortest, right-center) */}
      <g transform="translate(200, 380)">
        <rect x="0" y="0" width="110" height="120" rx="8" fill="url(#podiumBronze)" />
        <rect x="0" y="0" width="110" height="12" fill="#000" opacity="0.2" />
        {/* #3 shield */}
        <path
          d="M30 45 Q55 40 80 45 L78 88 Q55 106 32 88 Z"
          fill="#fb923c"
          stroke="#7c2d12"
          strokeWidth="2"
        />
        <text x="55" y="86" textAnchor="middle" fontSize="30" fontWeight="900" fill="#431407">
          3
        </text>
      </g>

      {/* Rope (tug-of-war) */}
      <path
        d="M30 350 Q 120 340 200 360"
        stroke="#b45309"
        strokeWidth="4"
        fill="none"
        opacity="0.55"
        strokeDasharray="2 4"
      />

      {/* Character silhouettes — two on the right, leaning back as if pulling */}
      <g opacity="0.18">
        <ellipse cx="255" cy="320" rx="22" ry="28" fill="#065f46" />
        <rect x="237" y="346" width="36" height="50" rx="8" fill="#065f46" />
        <ellipse cx="310" cy="350" rx="20" ry="26" fill="#9d174d" />
        <rect x="294" y="374" width="32" height="46" rx="8" fill="#9d174d" />
      </g>

      <text
        x="180"
        y="525"
        textAnchor="middle"
        fontSize="10"
        fill="#6d28d9"
        opacity="0.35"
      >
        drop /public/illus-right.png
      </text>
    </svg>
  );
}
