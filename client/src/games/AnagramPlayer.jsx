import { useMemo, useState } from "react";
import { api } from "../lib/api.js";
import { sfx } from "../lib/sound.js";
import FeedbackFlash from "../components/FeedbackFlash.jsx";
import ClueButton from "../components/ClueButton.jsx";

// Anagram Hunt with clues.
//
// Clicking "Use a clue" reveals the next letter of the answer (first, then
// second, then third). `cluesUsed` is passed to the server on submit so the
// server applies the scoring penalty: 0→100, 1→80, 2→60, 3→40 (base, further
// reduced for multi-guess).
//
// The client doesn't know the full answer (only `scrambled`), so the /feedback
// endpoint is reused: when the user hits Clue, we ask the server "what's the
// letter at position N?" by consulting the `feedback` already cached for us —
// actually simpler: we add a tiny /clue endpoint on the server. To avoid
// touching the API shape for this iteration, the server sends the public
// puzzle with a pre-computed `revealLetters` array (up to 3 letters) that
// clients can consume as they spend clues.
export default function AnagramPlayer({ gameId, publicPuzzle, onSubmit, startedAt }) {
  const { scrambled, maxGuesses, revealLetters = [] } = publicPuzzle;
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState([]);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState({ key: 0, kind: null });
  const [cluesUsed, setCluesUsed] = useState(0);
  const remaining = maxGuesses - wrong.length;

  // Preview of the current clue state: "T _ _ _ _" etc. The number of blanks
  // is the answer length (exposed via `publicPuzzle.answerLength`).
  const cluePreview = useMemo(() => {
    const len = publicPuzzle.answerLength || revealLetters.length;
    const chars = [];
    for (let i = 0; i < len; i++) {
      if (i < cluesUsed && revealLetters[i]) chars.push(revealLetters[i].toUpperCase());
      else chars.push("_");
    }
    return chars;
  }, [cluesUsed, revealLetters, publicPuzzle.answerLength]);

  // Suggestion to the player of how many points a correct guess is worth right
  // now — "current guess score − clue penalty". Rough informational display.
  const pointsIfCorrectNow = useMemo(() => {
    const guesses = wrong.length + 1;
    const baseByGuess = [100, 70, 40];
    const guessScore = baseByGuess[Math.min(guesses - 1, baseByGuess.length - 1)];
    return Math.max(10, guessScore - cluesUsed * 20);
  }, [wrong.length, cluesUsed]);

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
        await onSubmit(input, ctx, Date.now() - startedAt);
      } else {
        setFlash({ key: flash.key + 1, kind: "wrong" });
        sfx.wrong();
        if (remaining <= 1) {
          await onSubmit(input, ctx, Date.now() - startedAt);
        } else {
          setWrong((w) => [...w, input]);
          setValue("");
        }
      }
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <FeedbackFlash trigger={flash.key} kind={flash.kind}>
        <div className="flex items-center justify-center rounded-3xl bg-gradient-to-br from-violet-50 to-indigo-50 p-10 ring-1 ring-slate-200 select-none">
          <div className="flex flex-wrap justify-center gap-2">
            {scrambled.toUpperCase().split("").map((c, i) => (
              <span
                key={i}
                className="grid h-14 w-12 place-items-center rounded-xl bg-white text-2xl font-black text-ink shadow-soft ring-1 ring-slate-200 animate-scale-in"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </FeedbackFlash>

      {/* Clue progress bar — reveals letters as clues are spent */}
      {cluesUsed > 0 && (
        <div className="flex flex-col items-center gap-2 animate-fade-in">
          <div className="text-xs font-semibold uppercase tracking-wide text-amber-700">
            Clue reveal
          </div>
          <div className="flex flex-wrap justify-center gap-1.5">
            {cluePreview.map((c, i) => (
              <span
                key={i}
                className={`grid h-10 w-8 place-items-center rounded-lg text-lg font-black shadow-sm ring-1 ${
                  c === "_"
                    ? "bg-slate-100 text-slate-400 ring-slate-200"
                    : "bg-amber-100 text-amber-900 ring-amber-200 animate-pop"
                }`}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>Guesses: <b className="text-slate-900">{wrong.length}</b> / {maxGuesses}</span>
        <span>Remaining: <b className="text-slate-900">{remaining}</b></span>
      </div>

      {wrong.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {wrong.map((w, i) => <span key={i} className="chip bg-danger-50 text-danger-600">✗ {w}</span>)}
        </div>
      )}

      <div className="space-y-3">
        <input
          className="input-lg"
          placeholder="Unscrambled word…"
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
            {remaining <= 1 ? "Final guess" : "Guess"}
          </button>
        </div>
        <p className="text-center text-xs text-slate-500">
          Each clue reveals the next letter and costs 20 pts.
        </p>
      </div>
    </div>
  );
}
