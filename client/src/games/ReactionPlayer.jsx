import { useEffect, useRef, useState } from "react";
import { sfx } from "../lib/sound.js";
import PreGameModal from "../components/PreGameModal.jsx";

// Phases: intro → armed → go → done | falseStart
//
// Bug fixes vs. the previous version:
//   1. The "turn green" swap used bg-gradient-to-br classes on both the
//      waiting and ready states. Tailwind's `transition-colors` cannot
//      animate between two gradient backgrounds, so on some devices the
//      change looked laggy or did not appear at all. We now use SOLID
//      colors for every state — these transition reliably everywhere.
//   2. A `key={phase}` on the surface button forces React to remount the
//      element on every state change, which replays the scale-in animation
//      and makes the color swap feel snappy and satisfying.
//   3. Phase is still read from a ref inside the click dispatcher so we
//      never act on stale state when React hasn't flushed yet.
export default function ReactionPlayer({ gameId, publicPuzzle, onSubmit, startedAt }) {
  const { waitMs } = publicPuzzle;
  const [phase, setPhase] = useState("intro");
  const phaseRef = useRef("intro");
  const [reactionMs, setReactionMs] = useState(null);
  const [busy, setBusy] = useState(false);
  const goAt = useRef(0);
  const timer = useRef(null);

  function go(next) {
    phaseRef.current = next;
    setPhase(next);
  }

  function arm() {
    clearTimeout(timer.current);
    go("armed");
    setReactionMs(null);
    // Small jitter on top of waitMs so repeat plays never feel identical.
    const extra = Math.floor(Math.random() * 400);
    timer.current = setTimeout(() => {
      if (phaseRef.current !== "armed") return; // user already clicked early
      goAt.current = performance.now();
      go("go");
      sfx.tick();
    }, waitMs + extra);
  }

  function onClickDispatch() {
    if (busy) return;
    const p = phaseRef.current;
    if (p === "armed") {
      clearTimeout(timer.current);
      go("falseStart");
      sfx.wrong();
      commit(0, true);
      return;
    }
    if (p === "go") {
      const ms = Math.round(performance.now() - goAt.current);
      setReactionMs(ms);
      go("done");
      sfx.correct();
      commit(ms, false);
    }
    // idle / done / falseStart — one-shot game, ignore further clicks.
  }

  async function commit(ms, falseStart) {
    setBusy(true);
    try {
      await onSubmit(falseStart ? 0 : ms, { falseStart }, Date.now() - startedAt);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  // --------- INTRO ---------
  if (phase === "intro") {
    return (
      <PreGameModal
        title="Reaction Time"
        icon="⏱️"
        subtitle="Test your raw reflexes."
        rules={[
          "The surface below will flash GREEN after a short delay.",
          "Tap the instant it turns green.",
          "Tapping before it's green = false start (0 points).",
        ]}
        warning="You only get one attempt — don't jump the gun."
        scoringHint="Faster reaction = more points (≤200 ms ≈ 100 pts)"
        startLabel="Start test"
        onStart={arm}
      />
    );
  }

  // --------- GAME SURFACE ---------
  // Solid background colors transition smoothly — no gradient swap.
  const bg =
    phase === "armed"      ? "bg-slate-500"   :
    phase === "go"         ? "bg-success-500" :
    phase === "falseStart" ? "bg-danger-500"  :
    phase === "done"       ? "bg-indigo-500"  :
                             "bg-slate-200";

  const ring =
    phase === "go"         ? "ring-4 ring-success-300/70" :
    phase === "falseStart" ? "ring-4 ring-danger-300/70"  :
                             "ring-1 ring-white/20";

  const label =
    phase === "armed"      ? "Wait for green…" :
    phase === "go"         ? "TAP!"            :
    phase === "falseStart" ? "Too early!"      :
    phase === "done"       ? `${reactionMs} ms`:
                             "";

  const sublabel =
    phase === "armed"      ? "Don't click yet" :
    phase === "go"         ? "NOW · NOW · NOW" :
    phase === "falseStart" ? "You jumped the gun" :
    phase === "done"       ? "Your reaction"   :
                             "";

  const motion =
    phase === "go"         ? "animate-pop" :
    phase === "falseStart" ? "animate-shake" :
                             "animate-scale-in";

  return (
    <div className="space-y-5">
      <button
        key={phase}
        onClick={onClickDispatch}
        disabled={phase === "done" || phase === "falseStart" || busy}
        className={`${bg} ${ring} ${motion} mx-auto flex aspect-[3/2] w-full max-w-md select-none touch-none flex-col items-center justify-center gap-2 rounded-3xl px-6 text-white shadow-lift transition-colors duration-75 active:scale-[0.97] disabled:opacity-95`}
        aria-label="Reaction test surface"
      >
        <div className="text-4xl font-black leading-none tabular-nums sm:text-5xl">{label}</div>
        {sublabel && (
          <div className="text-xs font-semibold uppercase tracking-[0.25em] opacity-80 sm:text-sm">
            {sublabel}
          </div>
        )}
      </button>

      {phase === "armed" && (
        <p className="text-center text-sm text-slate-500">
          Wait for the flash of <b className="text-success-600">GREEN</b> — tap the instant it happens.
        </p>
      )}
      {phase === "done" && (
        <div className="text-center text-sm text-slate-500">
          Reaction: <b className="text-slate-900 tabular-nums">{reactionMs} ms</b>
        </div>
      )}
      {phase === "falseStart" && (
        <div className="text-center text-sm text-danger-600">
          You tapped before green. No points this round.
        </div>
      )}
    </div>
  );
}
