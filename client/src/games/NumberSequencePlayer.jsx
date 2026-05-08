import { useMemo, useState } from "react";
import { api } from "../lib/api.js";
import { sfx } from "../lib/sound.js";
import FeedbackFlash from "../components/FeedbackFlash.jsx";
import ClueButton from "../components/ClueButton.jsx";

export default function NumberSequencePlayer({ gameId, publicPuzzle, onSubmit, startedAt }) {
  const { seq, hints = [], difficulty } = publicPuzzle;
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState([]);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState({ key: 0, kind: null });
  const [cluesUsed, setCluesUsed] = useState(0);
  const MAX_TRIES = 3;

  // Informational: what the current state would be worth if solved now.
  const pointsIfCorrectNow = useMemo(() => {
    const guesses = wrong.length + 1;
    const baseByGuess = difficulty === "expert" ? [120, 90, 60] : [100, 70, 40];
    const guessScore = baseByGuess[Math.min(guesses - 1, baseByGuess.length - 1)];
    return Math.max(10, guessScore - cluesUsed * 20);
  }, [wrong.length, cluesUsed, difficulty]);

  function onClue() {
    if (cluesUsed >= 3 || busy) return;
    setCluesUsed((n) => n + 1);
  }

  async function guess() {
    const input = value.trim();
    if (!input || busy) return;
    setBusy(true);
    try {
      const { feedback } = await api.feedback(gameId, input);
      const ctx = { guesses: wrong.length + 1, cluesUsed };
      if (feedback.correct) {
        setFlash({ key: flash.key + 1, kind: "correct" });
        sfx.correct();
        await onSubmit(Number(input), ctx, Date.now() - startedAt);
      } else {
        setFlash({ key: flash.key + 1, kind: "wrong" });
        sfx.wrong();
        if (wrong.length + 1 >= MAX_TRIES) {
          await onSubmit(Number(input), ctx, Date.now() - startedAt);
        } else {
          setWrong((w) => [...w, input]);
          setValue("");
        }
      }
    } finally { setBusy(false); }
  }

  const difficultyColor =
    difficulty === "expert" ? "bg-rose-100 text-rose-700 ring-rose-200"
                            : "bg-amber-100 text-amber-800 ring-amber-200";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest ring-1 ${difficultyColor}`}>
          {difficulty || "hard"}
        </span>
      </div>

      <FeedbackFlash trigger={flash.key} kind={flash.kind}>
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 p-8 ring-1 ring-slate-200 select-none">
          {seq.map((n, i) => (
            <span
              key={i}
              className="grid h-16 min-w-16 place-items-center rounded-xl bg-white px-3 text-2xl font-black text-ink shadow-soft ring-1 ring-slate-200 animate-scale-in"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {n}
            </span>
          ))}
          <span className="grid h-16 min-w-16 place-items-center rounded-xl bg-amber-100 px-3 text-2xl font-black text-amber-700 ring-2 ring-dashed ring-amber-300">
            ?
          </span>
        </div>
      </FeedbackFlash>

      {/* Progressive hint reveal — exactly the pattern Anagram uses */}
      {cluesUsed > 0 && (
        <div className="space-y-2 animate-fade-in">
          <div className="text-xs font-semibold uppercase tracking-wide text-amber-700">
            Clues
          </div>
          <ul className="space-y-1.5">
            {hints.slice(0, cluesUsed).map((h, i) => (
              <li
                key={i}
                className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200 animate-scale-in"
              >
                <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-amber-400 text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="leading-snug">{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {wrong.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {wrong.map((w, i) => <span key={i} className="chip bg-danger-50 text-danger-600">✗ {w}</span>)}
        </div>
      )}

      <div className="space-y-3">
        <input
          className="input-lg tabular-nums"
          type="number"
          placeholder="Next number…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && guess()}
          autoFocus
          disabled={busy}
        />
        <div className="flex items-center justify-between gap-3">
          <ClueButton
            used={cluesUsed}
            max={3}
            onUse={onClue}
            disabled={busy}
            pointsLeft={`${pointsIfCorrectNow} pts if correct`}
          />
          <button
            className="btn-accent flex-1 py-3 text-base"
            onClick={guess}
            disabled={!value.trim() || busy}
          >
            {wrong.length + 1 >= MAX_TRIES ? "Final guess" : "Guess"}
          </button>
        </div>
        <p className="text-center text-xs text-slate-500">
          Each clue reveals more about the pattern and costs 20 pts.
        </p>
      </div>
    </div>
  );
}
