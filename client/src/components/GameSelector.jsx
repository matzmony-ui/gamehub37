import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api.js";
import { getGameIcon } from "../games/index.js";

const MIN = 1;

export { MIN as MIN_GAMES };

// Set of game ids that have an illustration in /public/games/<id>.png.
// When a game id is in this set, the tile shows the illustration; otherwise
// it falls back to the emoji icon. As more illustrations are added, just
// drop the file into the folder and add the id to this set.
const HAS_ILLUSTRATION = new Set([
  "wordle", "connections", "emoji", "higher-lower", "flag-fragments",
  "fake-fact", "which-first", "songless", "set", "anagram",
  "precision-draw", "sound-guess", "capital", "odd-one-out",
  "memory-grid", "pixel-guess", "category-blitz",
  "true-false", "reaction", "number-sequence",
]);

// Halo color palette — each game id maps deterministically to a glow color
// via a hash, so the same game always gets the same backdrop. Values are
// rgb (no alpha) so we can compose the radial gradient in haloFor below.
const HALO_PALETTE = [
  "139, 92, 246",   // violet
  "236, 72, 153",   // pink
  "34, 211, 238",   // cyan
  "251, 191, 36",   // amber
  "16, 185, 129",   // emerald
  "248, 113, 113",  // rose
  "129, 140, 248",  // indigo
  "168, 85, 247",   // purple
];

function haloRgbFor(gameId) {
  let h = 0;
  for (let i = 0; i < gameId.length; i++) h = (h * 31 + gameId.charCodeAt(i)) >>> 0;
  return HALO_PALETTE[h % HALO_PALETTE.length];
}

// Builds a CSS background string for the tile halo. Slightly more intense
// when the card is selected. The gradient is centered slightly above the
// middle so it reads as a glow behind the illustration's focal point.
function haloFor(gameId, selected) {
  const rgb = haloRgbFor(gameId);
  const innerAlpha = selected ? 0.45 : 0.30;
  const outerAlpha = selected ? 0.10 : 0.05;
  return `radial-gradient(circle at 50% 42%, rgba(${rgb}, ${innerAlpha}) 0%, rgba(${rgb}, ${outerAlpha}) 45%, rgba(${rgb}, 0) 70%)`;
}

export default function GameSelector({ value, onChange }) {
  const [games, setGames] = useState(null);
  const [openInfo, setOpenInfo] = useState(null);
  const popupRef = useRef(null);

  useEffect(() => {
    api.listGames().then(setGames).catch(() => setGames([]));
  }, []);

  useEffect(() => {
    if (!openInfo) return;
    function handler(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) setOpenInfo(null);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [openInfo]);

  if (!games) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-2xl bg-white/5 ring-1 ring-white/10 animate-pulse" />
        ))}
      </div>
    );
  }

  const selected = new Set(value);
  const count = selected.size;

  function toggle(id) {
    if (selected.has(id)) onChange(value.filter((x) => x !== id));
    else onChange([...value, id]);
  }
  function selectAll() { onChange(games.map((g) => g.id)); }
  function selectNone() { onChange([]); }

  return (
    <div className="space-y-4">
      {/* Header — keeps the existing copy as user requested earlier ("Pick games for...") */}
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-white/85">
          {count}{" "}
          <span className="font-normal text-white/50">/ {games.length} selected</span>
        </div>
        <div className="flex items-center gap-3 text-sm font-bold tracking-widest">
          <button
            type="button"
            onClick={selectAll}
            className="text-violet-300 transition hover:text-violet-200"
          >
            ALL
          </button>
          <button
            type="button"
            onClick={selectNone}
            className="text-white/50 transition hover:text-white/70"
          >
            NONE
          </button>
        </div>
      </div>

      {count < MIN && (
        <p className="text-xs text-rose-300">Pick at least {MIN} game.</p>
      )}

      {/* Stitch-style tile grid — 2 columns. Each tile is square, with the
          illustration as the visual hero and the title strip at the bottom. */}
      <div className="grid grid-cols-2 gap-3">
        {games.map((g) => {
          const on = selected.has(g.id);
          const isInfoOpen = openInfo === g.id;
          const isHard = g.difficulty === "hard";
          const hasArt = HAS_ILLUSTRATION.has(g.id);

          return (
            <div key={g.id} className="relative">
              {/* The card itself */}
              <button
                type="button"
                onClick={() => toggle(g.id)}
                className={`relative aspect-square w-full overflow-hidden rounded-2xl ring-1 transition-all duration-200 active:scale-[0.98]
                  ${on
                    ? "bg-[#0d0d1a] ring-blue-400 shadow-[0_0_24px_-4px_rgba(96,165,250,0.6)]"
                    : "bg-[#0d0d1a] ring-white/10 hover:ring-white/20"}`}
              >
                {/* Radial halo — colored ambient glow behind the illustration.
                    The color is hashed per-game so each tile has a slightly
                    different vibe (some violet, some cyan, some amber, etc.)
                    without us hand-picking. The halo is subtle on idle,
                    brighter on selected. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: haloFor(g.id, on),
                  }}
                />

                {/* Illustration — fills most of the card. Vertical-flex with
                    the title pinned at the bottom. */}
                <div className="absolute inset-0 flex flex-col">
                  <div className="relative flex-1 flex items-center justify-center overflow-hidden p-2">
                    {hasArt ? (
                      <div className="flex h-[85%] w-[85%] items-center justify-center rounded-2xl bg-white/[0.08] p-3 ring-1 ring-white/10">
                        <img
                          src={`/games/${g.id}.png`}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-contain"
                          style={{ filter: "drop-shadow(0 2px 8px rgba(139,92,246,0.4))" }}
                        />
                      </div>
                    ) : (
                      // Fallback: emoji icon, scaled up dramatically
                      <span className="text-7xl drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                        {getGameIcon(g.id)}
                      </span>
                    )}

                    {/* HARD badge — bottom-left of illustration area */}
                    {isHard && (
                      <span className="absolute bottom-1 left-2 rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-300 ring-1 ring-rose-500/40">
                        Hard
                      </span>
                    )}
                  </div>

                  {/* Title strip */}
                  <div className="px-3 py-2.5 text-left">
                    <div className="text-sm font-bold text-white leading-snug">
                      {g.name}
                    </div>
                  </div>
                </div>

                {/* Selection check (top-right) */}
                <div
                  className={`absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full transition-all duration-200
                    ${on
                      ? "bg-blue-500 text-white shadow-md"
                      : "bg-white/10 text-transparent ring-1 ring-white/30"}`}
                >
                  {on && (
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12 L10 17 L19 8" />
                    </svg>
                  )}
                </div>
              </button>

              {/* ⓘ info button — sits at top-left, above the card click area */}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setOpenInfo(isInfoOpen ? null : g.id); }}
                aria-label={`Info about ${g.name}`}
                className={`absolute left-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold transition-colors z-20
                  ${isInfoOpen
                    ? "bg-violet-600 text-white shadow-md"
                    : "bg-white/10 text-white/70 ring-1 ring-white/15 hover:bg-white/20 hover:text-white"}`}
              >
                ⓘ
              </button>

              {/* Info popup */}
              {isInfoOpen && (
                <div
                  ref={popupRef}
                  className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl bg-[#1a0d2e] p-4 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10 animate-scale-in"
                  style={{ transformOrigin: "top center" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="text-sm font-bold text-white mb-1">{g.name}</div>
                  <p className="text-xs text-white/70 leading-relaxed">{g.description}</p>
                  <div className="mt-2 flex items-center gap-2 text-[10px]">
                    <span className={`rounded-md px-1.5 py-0.5 font-bold uppercase tracking-wider ring-1 ${
                      g.difficulty === "hard" ? "bg-rose-500/20 text-rose-300 ring-rose-500/40"
                      : g.difficulty === "medium" ? "bg-amber-500/20 text-amber-300 ring-amber-500/40"
                      : "bg-emerald-500/20 text-emerald-300 ring-emerald-500/40"
                    }`}>
                      {g.difficulty}
                    </span>
                    <span className="text-white/50">Max {g.maxScore} pts</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
