import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { sfx } from "../lib/sound.js";
import FeedbackFlash from "../components/FeedbackFlash.jsx";
import SuggestionInput from "../components/SuggestionInput.jsx";

const MAX_GUESSES_PER_FLAG = 3;

export default function FlagsPlayer({ gameId, publicPuzzle, onSubmit, startedAt, savedState, onStateChange }) {
  const { flags, flagsPerRound = 3, suggestions = [] } = publicPuzzle;
  const [flagIdx, setFlagIdx] = useState(() => savedState?.flagIdx ?? 0);
  const [stage, setStage] = useState(() => savedState?.stage ?? 0);
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(() => savedState?.wrong ?? []);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState({ key: 0, kind: null });
  const [results, setResults] = useState(() => savedState?.results ?? []);
  const [transitioning, setTransitioning] = useState(false);
  const [revealedAnswer, setRevealedAnswer] = useState(null);

  // Persist durable progress (not transient UI flash/busy).
  useEffect(() => {
    onStateChange?.({ flagIdx, stage, wrong, results });
  }, [flagIdx, stage, wrong, results, onStateChange]);

  const currentFlag = flags[flagIdx];
  const crop = currentFlag.crops[stage];
  const innerSvg = extractSvgInner(currentFlag.svg);
  const viewBox = `${crop.x} ${crop.y} ${crop.size} ${crop.size}`;
  const guessesLeft = MAX_GUESSES_PER_FLAG - wrong.length;

  async function nextFlag(thisGuess) {
    const allResults = [...results, thisGuess];
    setResults(allResults);

    if (flagIdx + 1 < flagsPerRound) {
      setTransitioning(true);
      await new Promise((r) => setTimeout(r, 1200));
      setFlagIdx(flagIdx + 1);
      setStage(0);
      setValue("");
      setWrong([]);
      setRevealedAnswer(null);
      setTransitioning(false);
    } else {
      await onSubmit(allResults, {}, Date.now() - startedAt);
    }
  }

  async function bustOut() {
    // Player ran out of guesses — fetch the correct answer to reveal,
    // then move on after a pause.
    setBusy(true);
    try {
      // Pull the answer from the existing feedback by sending an obviously-wrong
      // guess plus a special marker. Easier: use a tiny new "reveal" feedback path.
      const { feedback } = await api.feedback(gameId, { reveal: true, flagIndex: flagIdx });
      const answer = feedback?.answer || "";
      setRevealedAnswer(answer);
      sfx.wrong();
      await new Promise((r) => setTimeout(r, 1800));
      await nextFlag({ input: "", stage, busted: true });
    } finally {
      setBusy(false);
    }
  }

  async function onGuess(overrideValue) {
    const input = (overrideValue ?? value).trim();
    if (!input || busy || transitioning) return;
    setBusy(true);
    try {
      const { feedback } = await api.feedback(gameId, { input, flagIndex: flagIdx });
      if (feedback.correct) {
        setFlash({ key: flash.key + 1, kind: "correct" });
        sfx.correct();
        await new Promise((r) => setTimeout(r, 600));
        await nextFlag({ input, stage });
      } else {
        setFlash({ key: flash.key + 1, kind: "wrong" });
        sfx.wrong();
        const newWrong = [...wrong, input];
        setWrong(newWrong);
        setValue("");
        // Out of guesses → reveal answer + advance
        if (newWrong.length >= MAX_GUESSES_PER_FLAG) {
          setBusy(false);
          await bustOut();
          return;
        }
      }
    } finally {
      setBusy(false);
    }
  }

  function revealMore() {
    if (stage < currentFlag.crops.length - 1) {
      setStage(stage + 1);
      sfx.tick();
    }
  }

  return (
    <div className="space-y-5">
      {/* Round progress */}
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-widest text-violet-600">
          Flag {flagIdx + 1} of {flagsPerRound}
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: flagsPerRound }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i < flagIdx ? "w-6 bg-emerald-500"
                : i === flagIdx ? "w-8 bg-violet-600"
                : "w-3 bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      <FeedbackFlash trigger={flash.key} kind={flash.kind}>
        <div className="mx-auto overflow-hidden rounded-3xl ring-1 ring-slate-200 bg-white" style={{ maxWidth: 320 }}>
          <svg
            viewBox={viewBox}
            className="w-full aspect-square transition-all duration-700 ease-in-out"
            aria-label="Flag fragment"
          >
            <svg viewBox="0 0 300 200" width="300" height="200">
              <g dangerouslySetInnerHTML={{ __html: innerSvg }} />
            </svg>
          </svg>
        </div>
      </FeedbackFlash>

      {/* Reveal banner — when player ran out of guesses */}
      {revealedAnswer && (
        <div className="rounded-2xl bg-rose-50 px-4 py-3 text-center ring-1 ring-rose-200 animate-fade-in">
          <div className="text-xs font-semibold uppercase tracking-widest text-rose-600">Out of guesses</div>
          <div className="mt-0.5 text-base font-bold text-ink">It was: {revealedAnswer}</div>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Fragment: <b className="text-slate-900">{stage + 1}</b> / {currentFlag.crops.length}</span>
        <button
          className="btn-ghost py-1 text-xs"
          onClick={revealMore}
          disabled={stage >= currentFlag.crops.length - 1 || busy || transitioning || revealedAnswer}
        >
          Show more →
        </button>
      </div>

      {/* Guess counter — shows remaining attempts */}
      {!revealedAnswer && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: MAX_GUESSES_PER_FLAG }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 w-2.5 rounded-full transition-all ${
                i < wrong.length ? "bg-rose-400" : "bg-emerald-400"
              }`}
            />
          ))}
          <span className="ml-2 text-xs text-slate-500">
            {guessesLeft} guess{guessesLeft === 1 ? "" : "es"} left
          </span>
        </div>
      )}

      {wrong.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {wrong.map((w, i) => (
            <span key={i} className="chip bg-rose-50 text-rose-600">✗ {w}</span>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <SuggestionInput
          value={value}
          onChange={setValue}
          onPick={(text) => onGuess(text)}
          suggestions={suggestions}
          placeholder="Country name…"
          inputClassName="input"
          disabled={busy || transitioning || !!revealedAnswer}
        />
        <button
          className="btn-accent w-full py-3"
          onClick={() => onGuess()}
          disabled={!value.trim() || busy || transitioning || !!revealedAnswer}
        >
          Guess
        </button>
        <p className="text-center text-xs text-slate-500">
          {MAX_GUESSES_PER_FLAG} guesses per flag · earlier-stage guesses earn more
        </p>
      </div>
    </div>
  );
}

function extractSvgInner(svgString) {
  if (!svgString) return "";
  return svgString.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
}
