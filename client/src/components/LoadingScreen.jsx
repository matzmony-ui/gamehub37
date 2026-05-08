// Loading screen — shown ONLY on first app load while we validate the
// user session and warm-up data with the backend (option C: real-data splash).
//
// Visible duration is whatever the network call takes (typically 200-800ms).
// On fast networks it may flash briefly; on slow networks the user sees
// genuine loading feedback instead of a blank page.
//
// Design ported from Stitch:
//   - Violet→dark gradient background
//   - Centered "Daily Duel" gradient headline
//   - 3-position podium (silver #2 / gold #1 / bronze #3) with framed avatars
//   - Animated progress bar (gradient violet→blue) with live percentage
//   - Rotating tip text below

import { useEffect, useState } from "react";

const TIPS = [
  "Use clues sparingly — each one costs 20 pts.",
  "The daily double doubles your score on one game per day.",
  "Wordle yellow letters mean right letter, wrong place.",
  "Try Connections themes from broadest to narrowest.",
  "Streaks reset if you miss a day — play every day to keep them alive.",
  "Type fast in Category Blitz — speed matters.",
  "Memory Grid: focus on shape, not individual cells.",
  "Anagrams: look for common prefixes and suffixes first.",
  "Higher-or-Lower rewards long streaks, not first guesses.",
  "Flag Fragments: the smaller the crop, the higher the score.",
];

export default function LoadingScreen({ progress = 0, label = "Loading…" }) {
  // Pick a random tip on mount and rotate it every 2.5s while loading.
  const [tipIdx, setTipIdx] = useState(() => Math.floor(Math.random() * TIPS.length));
  useEffect(() => {
    const id = setInterval(() => {
      setTipIdx((i) => (i + 1) % TIPS.length);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  // Clamp + format
  const pct = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-[#0a0515] text-white">
      {/* Layered violet gradient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#3a1d6a] via-[#2a1454] to-[#1a0a30]" />
        <div className="absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />
      </div>

      {/* Top: title */}
      <div className="relative pt-16 sm:pt-20 animate-fade-in">
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(167,139,250,0.4)] sm:text-6xl">
          Daily Duel
        </h1>
      </div>

      {/* Middle: podium */}
      <div className="relative w-full max-w-md px-6 animate-fade-in">
        <Podium />
      </div>

      {/* Bottom: progress bar + tip */}
      <div className="relative w-full max-w-md px-6 pb-10 sm:pb-14 animate-fade-in">
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-sm font-semibold text-white/90">{label}</span>
          <span className="text-sm font-bold tabular-nums text-white/80">{pct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400 shadow-[0_0_12px_rgba(139,92,246,0.6)] transition-all duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p
          key={tipIdx}
          className="mt-5 text-center text-sm italic text-white/70 animate-fade-in"
        >
          "Tip: {TIPS[tipIdx]}"
        </p>
      </div>
    </div>
  );
}

// Podium — 3-position SVG. Center is gold (winner), left is silver, right is bronze.
// Each spot has an avatar circle on top of a gradient block. Inline SVG so no
// asset loading needed (which would defeat the loading-screen purpose).
function Podium() {
  return (
    <svg
      viewBox="0 0 360 240"
      className="w-full h-auto drop-shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
      aria-hidden
    >
      <defs>
        <linearGradient id="goldBlock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="silverBlock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5e7eb" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="bronzeBlock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
        <radialGradient id="winnerGlow">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="avatar1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <linearGradient id="avatar2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="avatar3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>

      {/* Soft glow behind the winner */}
      <circle cx="180" cy="80" r="70" fill="url(#winnerGlow)" />

      {/* Silver podium block (#2, left) */}
      <rect x="20" y="135" width="100" height="100" rx="6" fill="url(#silverBlock)" />
      <text x="70" y="195" textAnchor="middle" fontSize="32" fontWeight="900" fill="white" opacity="0.95">2</text>
      {/* Silver avatar */}
      <circle cx="70" cy="115" r="26" fill="url(#avatar2)" stroke="#cbd5e1" strokeWidth="3" />
      <circle cx="64" cy="110" r="3" fill="white" opacity="0.9" />
      <circle cx="76" cy="110" r="3" fill="white" opacity="0.9" />
      <path d="M62 122 Q70 128 78 122" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Gold podium block (#1, center, tallest) */}
      <rect x="125" y="100" width="110" height="135" rx="6" fill="url(#goldBlock)" />
      <text x="180" y="180" textAnchor="middle" fontSize="40" fontWeight="900" fill="white" opacity="0.95">1</text>
      {/* Gold avatar — bigger, with glowing yellow ring */}
      <circle cx="180" cy="75" r="34" fill="url(#avatar1)" stroke="#fbbf24" strokeWidth="4" />
      <circle cx="180" cy="75" r="38" fill="none" stroke="#fbbf24" strokeWidth="2" opacity="0.5" />
      {/* Crown */}
      <path
        d="M165 56 L172 50 L180 58 L188 50 L195 56 L195 64 L165 64 Z"
        fill="#fbbf24"
        opacity="0.95"
      />
      <circle cx="172" cy="74" r="3.5" fill="white" opacity="0.9" />
      <circle cx="188" cy="74" r="3.5" fill="white" opacity="0.9" />
      <path d="M170 86 Q180 92 190 86" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Bronze podium block (#3, right) */}
      <rect x="240" y="155" width="100" height="80" rx="6" fill="url(#bronzeBlock)" />
      <text x="290" y="205" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fbbf24" opacity="0.95">3</text>
      {/* Bronze avatar */}
      <circle cx="290" cy="135" r="22" fill="url(#avatar3)" stroke="#fb923c" strokeWidth="3" />
      <circle cx="285" cy="131" r="2.5" fill="white" opacity="0.9" />
      <circle cx="295" cy="131" r="2.5" fill="white" opacity="0.9" />
      <path d="M283 142 Q290 147 297 142" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
