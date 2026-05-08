import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import GameSelector, { MIN_GAMES } from "../components/GameSelector.jsx";
import { toast } from "../components/ui/Toast.jsx";

const CRESTS = [
  { id: "flame", icon: "🔥" },
  { id: "bolt",  icon: "⚡" },
  { id: "star",  icon: "⭐" },
  { id: "drop",  icon: "💧" },
];

// Create Group page — iteration 14 rebuild.
//
// No more AppBackground. This page owns its own dark gradient + decorative
// layer so it matches the provided design: floating controller (left),
// brain (top-right), trophy (right), speech bubbles, dots, sparkles.
// Everything floats with staggered `animate-float` delays. All SVGs are
// inline so the page has no external image dependencies.
//
// Layout:
//   - Dark purple→blue gradient hero
//   - Floating decorations (pointer-events-none, absolute, staggered)
//   - Centered hero text: "Create a group, start the competition."
//     (second line in amber/orange gradient)
//   - Subtitle: "Pick games. Invite friends. Compete daily."
//   - Glass-style main card: Create section → "or" divider → Join section
//   - Bottom 3-up feature row with violet icon tiles
//
// Flow:
//   - Name entered → "Create group →" advances to step 2 (pick games).
//     Step 2 reuses GameSelector and posts the group to the API.
//   - Success → show invite-code reveal with Copy + "Open group" actions.
//   - Join form on the right submits to /join, navigates to the group.
export default function CreateGroup() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSession();

  const presetName = location.state?.presetName ?? "";
  const skipToGames = Boolean(location.state?.skipToGames && presetName);

  const [groupName, setGroupName] = useState(presetName);
  const [step, setStep] = useState(skipToGames ? "games" : "name"); // name | games
  const [selection, setSelection] = useState([]);
  const [crest, setCrest] = useState("flame");
  const [busy, setBusy] = useState(null); // null | "create"
  const [err, setErr] = useState(null);
  const [created, setCreated] = useState(null);

  async function startCreate(e) {
    e.preventDefault();
    if (!groupName.trim()) return;
    setStep("games");
  }

  async function finishCreate(e) {
    e.preventDefault();
    if (!groupName.trim() || selection.length < MIN_GAMES || busy) return;
    setBusy("create");
    setErr(null);
    try {
      const g = await api.createGroup(groupName.trim(), user.id, selection);
      setCreated(g);
    } catch (e) {
      setErr(e.message || "Couldn't create the group.");
    } finally {
      setBusy(null);
    }
  }

  async function copyCode(code) {
    try { await navigator.clipboard.writeText(code); toast("Code copied"); } catch {}
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0515] text-white">
      {/* Background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#2d1b69] via-[#1a0d3e] to-[#0a0515]" />
        <div className="absolute left-1/2 top-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />
      </div>

      <FloatingDecorations />

      {/* -------- NAME STEP -------- */}
      {!created && step === "name" && (
        <div className="relative mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center px-5 py-12 animate-fade-in">
          <h1 className="text-4xl font-black tracking-tight text-white drop-shadow-lg">Form Party</h1>
          <p className="mt-2 text-white/55">Give your squad a legendary name.</p>

          {/* Crossed-swords icon */}
          <div className="relative z-10 mt-8 grid h-16 w-16 place-items-center rounded-2xl bg-violet-600 shadow-[0_8px_28px_-4px_rgba(139,92,246,0.7)] ring-1 ring-violet-400/40">
            <span className="text-2xl">⚔️</span>
          </div>

          {/* Card — overlaps icon */}
          <div className="w-full -mt-8 rounded-3xl bg-white/[0.06] ring-1 ring-white/10 backdrop-blur-md px-6 pb-6 pt-14 space-y-5">
            {/* Group name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-white mb-2">
                Group Name
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/40">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
                <input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. The Puzzle Punks"
                  maxLength={20}
                  className="w-full rounded-xl bg-black/30 ring-1 ring-white/10 pl-11 pr-4 py-3 text-white placeholder:text-white/30 outline-none focus:ring-2 focus:ring-violet-400 transition"
                />
              </div>
              <p className="mt-1.5 text-xs text-white/35">3-20 characters, alpha-numeric only.</p>
            </div>

          </div>

          {/* Create button */}
          <button
            onClick={startCreate}
            disabled={!groupName.trim()}
            className="mt-4 w-full flex items-center justify-center gap-2 rounded-2xl bg-blue-500 py-4 text-base font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.6)] transition hover:-translate-y-0.5 hover:bg-blue-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Create Group
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 12h14 M13 5l7 7-7 7" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-3 text-sm font-semibold text-white/45 transition-colors hover:text-white/80"
          >
            Cancel
          </button>
        </div>
      )}

      {/* -------- GAMES STEP -------- */}
      {!created && step === "games" && (
        <div className="relative mx-auto w-full max-w-2xl px-4 pb-12 pt-8">
          <div className="rounded-3xl border border-white/15 bg-white/[0.03] backdrop-blur-md p-5 sm:p-7 animate-scale-in">
            <form onSubmit={finishCreate} className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">Pick games for "{groupName}"</h2>
                  <p className="mt-1 text-sm text-white/60">Your group plays these each day. You can change them later.</p>
                </div>
                <button type="button" onClick={() => setStep("name")} className="text-xs font-semibold text-white/55 hover:text-white">
                  ← Back
                </button>
              </div>
              <GameSelector value={selection} onChange={setSelection} />
              {err && <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-sm text-rose-300 ring-1 ring-rose-500/30">{err}</p>}
              <button
                type="submit"
                disabled={busy === "create" || selection.length < MIN_GAMES}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-5 py-3.5 font-semibold text-white shadow-[0_8px_24px_-6px_rgba(96,165,250,0.6)] transition hover:shadow-[0_12px_32px_-6px_rgba(96,165,250,0.8)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy === "create" ? "Creating…" : selection.length < MIN_GAMES ? `Pick at least ${MIN_GAMES} games` : `Create group with ${selection.length} games`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* -------- SUCCESS STATE -------- */}
      {created && (
        <div className="relative mx-auto w-full max-w-sm px-4 pb-12 pt-8">
          <div className="rounded-3xl border border-white/15 bg-white/95 p-6 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.55)] backdrop-blur-md sm:p-8 animate-scale-in">
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                ✓ Group created
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{created.name}</h2>
              <p className="text-sm text-slate-600">Share this invite code:</p>
              <div className="flex items-stretch gap-2">
                <div className="flex-1 rounded-xl bg-slate-50 px-4 py-4 text-center text-3xl font-black tracking-[0.3em] text-slate-900 ring-1 ring-slate-200">
                  {created.inviteCode}
                </div>
                <button onClick={() => copyCode(created.inviteCode)} className="rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800">
                  Copy
                </button>
              </div>
              <button
                onClick={() => navigate(`/group/${created.id}`)}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3.5 font-semibold text-white shadow-md hover:shadow-lg active:scale-[0.98] transition"
              >
                Open group →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Small feature card ----
function FeatureBlock({ icon, title, text }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-left backdrop-blur transition hover:bg-white/15">
      <div className="text-2xl">{icon}</div>
      <div className="mt-2 text-sm font-bold text-white">{title}</div>
      <div className="mt-1 text-xs text-white/70 leading-relaxed">{text}</div>
    </div>
  );
}

// ---- Floating decorations (controller, brain, trophy, bubbles, dots, sparkles) ----
// All inline SVGs so no external assets. Each uses `animate-float` with a
// staggered delay for a gentle, premium feel.
function FloatingDecorations() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Controller — bottom left (desktop-only; too busy on mobile) */}
      <div
        className="absolute -left-6 top-[40%] hidden lg:block animate-float"
        style={{ animationDelay: "0.1s" }}
      >
        <ControllerIcon className="h-28 w-28 text-violet-300/75 drop-shadow-[0_10px_20px_rgba(139,92,246,0.35)]" />
      </div>

      {/* Brain — top right */}
      <div
        className="absolute right-4 top-6 hidden sm:block animate-float"
        style={{ animationDelay: "0.8s" }}
      >
        <BrainIcon className="h-20 w-20 text-fuchsia-300/80 drop-shadow-[0_10px_20px_rgba(236,72,153,0.35)]" />
      </div>

      {/* Trophy — middle right */}
      <div
        className="absolute right-0 top-[42%] hidden lg:block animate-float"
        style={{ animationDelay: "1.6s" }}
      >
        <TrophyIcon className="h-28 w-28 text-amber-300/85 drop-shadow-[0_10px_20px_rgba(251,191,36,0.45)]" />
      </div>

      {/* Speech bubble — top left */}
      <div
        className="absolute left-[6%] top-[14%] animate-float"
        style={{ animationDelay: "1.1s" }}
      >
        <SpeechBubble className="h-12 w-14 text-sky-300/80" />
      </div>

      {/* Sparkles scattered */}
      <Sparkle className="left-[18%] top-[12%] text-amber-300/80" size={14} rotate={-8} delay="0.2s" />
      <Sparkle className="left-[46%] top-[8%] text-violet-300/70" size={18} rotate={10} delay="1.4s" />
      <Sparkle className="right-[20%] top-[36%] text-fuchsia-300/70" size={16} rotate={-6} delay="0.5s" />
      <Sparkle className="left-[12%] top-[66%] text-sky-300/70" size={14} rotate={4} delay="2.1s" />
      <Sparkle className="right-[24%] top-[74%] text-amber-300/70" size={16} rotate={-12} delay="1.8s" />

      {/* Dots */}
      <Dot className="left-[26%] top-[28%] bg-sky-300/60" size={8} delay="0.6s" />
      <Dot className="right-[14%] top-[22%] bg-violet-300/60" size={10} delay="1.2s" />
      <Dot className="left-[7%] top-[82%] bg-fuchsia-300/60" size={7} delay="2.3s" />
      <Dot className="right-[8%] top-[66%] bg-amber-300/70" size={8} delay="0.9s" />
    </div>
  );
}

function Sparkle({ className = "", size = 16, rotate = 0, delay = "0s" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`absolute animate-float ${className}`}
      style={{ transform: `rotate(${rotate}deg)`, animationDelay: delay }}
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
    </svg>
  );
}

function Dot({ className = "", size = 8, delay = "0s" }) {
  return (
    <span
      className={`absolute rounded-full animate-float ${className}`}
      style={{ height: size, width: size, animationDelay: delay }}
      aria-hidden
    />
  );
}

function ControllerIcon({ className = "" }) {
  // Rounded game controller silhouette. D-pad + two buttons.
  return (
    <svg viewBox="0 0 64 48" className={className} fill="currentColor" aria-hidden>
      <path d="M16 4 H48 Q62 4 62 18 V32 Q62 44 50 44 Q42 44 40 38 H24 Q22 44 14 44 Q2 44 2 32 V18 Q2 4 16 4 Z" />
      <rect x="10" y="18" width="12" height="4" rx="1" fill="#1e1b4b" />
      <rect x="14" y="14" width="4" height="12" rx="1" fill="#1e1b4b" />
      <circle cx="44" cy="20" r="3" fill="#1e1b4b" />
      <circle cx="52" cy="24" r="3" fill="#1e1b4b" />
      <circle cx="44" cy="28" r="3" fill="#1e1b4b" />
      <circle cx="36" cy="24" r="3" fill="#1e1b4b" />
    </svg>
  );
}

function BrainIcon({ className = "" }) {
  // Stylized brain — two lobes with a center fissure.
  return (
    <svg viewBox="0 0 64 56" className={className} fill="currentColor" aria-hidden>
      <path d="M22 6 Q12 6 10 16 Q4 20 6 28 Q4 36 12 40 Q14 50 26 48 L26 8 Q24 6 22 6 Z" />
      <path d="M42 6 Q52 6 54 16 Q60 20 58 28 Q60 36 52 40 Q50 50 38 48 L38 8 Q40 6 42 6 Z" />
      <path
        d="M26 14 Q22 18 26 22 M26 28 Q22 32 26 36 M38 14 Q42 18 38 22 M38 28 Q42 32 38 36"
        stroke="#1e1b4b"
        strokeWidth="1.5"
        fill="none"
        opacity="0.35"
      />
    </svg>
  );
}

function TrophyIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 64 72" className={className} fill="currentColor" aria-hidden>
      {/* cup */}
      <path d="M16 4 H48 V24 A16 16 0 0 1 32 40 A16 16 0 0 1 16 24 Z" />
      {/* handles */}
      <path d="M16 8 H8 A6 6 0 0 0 8 20 H16" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M48 8 H56 A6 6 0 0 1 56 20 H48" fill="none" stroke="currentColor" strokeWidth="3" />
      {/* star on cup */}
      <path d="M32 14 L34 20 L40 20 L35 24 L37 30 L32 26 L27 30 L29 24 L24 20 L30 20 Z" fill="#78350f" opacity="0.7" />
      {/* stem */}
      <rect x="28" y="40" width="8" height="10" />
      {/* base */}
      <rect x="18" y="50" width="28" height="6" rx="2" />
      <rect x="14" y="56" width="36" height="8" rx="2" />
    </svg>
  );
}

function SpeechBubble({ className = "" }) {
  return (
    <svg viewBox="0 0 56 44" className={className} fill="currentColor" aria-hidden>
      <path d="M6 4 H50 Q54 4 54 8 V28 Q54 32 50 32 H22 L12 42 L14 32 H6 Q2 32 2 28 V8 Q2 4 6 4 Z" />
      <circle cx="18" cy="18" r="2" fill="#0f172a" opacity="0.4" />
      <circle cx="28" cy="18" r="2" fill="#0f172a" opacity="0.4" />
      <circle cx="38" cy="18" r="2" fill="#0f172a" opacity="0.4" />
    </svg>
  );
}
