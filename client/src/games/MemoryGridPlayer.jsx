import { useEffect, useState } from "react";
import { sfx } from "../lib/sound.js";
import PreGameModal from "../components/PreGameModal.jsx";

// Memory Grid — 3 progressive patterns. Each stage:
//   preview (countdown) → recall → reveal → next stage
// At end of stage 3, all picks submitted together.

export default function MemoryGridPlayer({ gameId, publicPuzzle, onSubmit, startedAt }) {
  const { patterns, patternsPerRound = 3 } = publicPuzzle;

  const [started, setStarted] = useState(false);
  const [playStart, setPlayStart] = useState(startedAt);
  const [stageIdx, setStageIdx] = useState(0);
  const [phase, setPhase] = useState("preview"); // preview | recall | reveal | done
  const [timeLeft, setTimeLeft] = useState(0);
  const [picks, setPicks] = useState([]);
  const [allResults, setAllResults] = useState([]); // { picks, stageIndex }[]
  const [busy, setBusy] = useState(false);

  const stage = patterns[stageIdx];
  const numRows = stage?.rows ?? 4;
  const numCols = stage?.cols ?? 4;

  // Preview countdown
  useEffect(() => {
    if (!started || phase !== "preview" || !stage) return;
    setTimeLeft(stage.previewMs);
    const start = Date.now();
    const tick = setInterval(() => {
      const remaining = stage.previewMs - (Date.now() - start);
      setTimeLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        clearInterval(tick);
        setPhase("recall");
      }
    }, 100);
    return () => clearInterval(tick);
  }, [started, phase, stageIdx, stage]);

  function toggle(i) {
    if (phase !== "recall" || busy) return;
    setPicks((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  }

  async function submitStage() {
    if (busy || phase !== "recall") return;
    setBusy(true);
    try {
      const result = { picks, stageIndex: stageIdx };
      const newAllResults = [...allResults, result];
      setAllResults(newAllResults);

      // Show reveal — green for hits, amber for missed, rose for wrong picks
      setPhase("reveal");
      const isLast = stageIdx + 1 >= patternsPerRound;
      const setExpected = new Set(stage.pattern);
      const correct = picks.every((c) => setExpected.has(c)) && picks.length === stage.pattern.length;
      correct ? sfx.correct() : sfx.wrong();

      await new Promise((r) => setTimeout(r, 1600));

      if (isLast) {
        // All stages done — submit together
        await onSubmit(newAllResults, {}, Date.now() - playStart);
        setPhase("done");
      } else {
        // Move to next stage
        setStageIdx(stageIdx + 1);
        setPicks([]);
        setPhase("preview");
      }
    } finally {
      setBusy(false);
    }
  }

  // Pre-game modal
  if (!started) {
    return (
      <PreGameModal
        title="Memory Grid"
        icon="🧠"
        subtitle="Memorize 3 patterns. Each one gets harder."
        rules={[
          "You'll see a grid with cells highlighted — memorize them.",
          "Then the grid clears — tap every cell you remember.",
          "There are 3 patterns total: easy → medium → hard.",
          "Correct hits score points; wrong picks reduce your score.",
        ]}
        scoringHint="Total 100 pts across 3 stages · later stages worth more"
        startLabel="Start memorizing"
        onStart={() => {
          setPlayStart(Date.now());
          setStageIdx(0);
          setPicks([]);
          setAllResults([]);
          setPhase("preview");
          setStarted(true);
        }}
      />
    );
  }

  if (!stage) return null;

  const cells = Array.from({ length: numRows * numCols });
  function cellClass(i) {
    if (phase === "preview")
      return stage.pattern.includes(i)
        ? "bg-violet-500 ring-violet-700 shadow-[0_0_8px_rgba(124,58,237,0.5)] animate-pop"
        : "bg-white ring-slate-200";
    if (phase === "recall")
      return picks.includes(i)
        ? "bg-indigo-600 ring-indigo-700 text-white scale-95"
        : "bg-white ring-slate-200 hover:bg-slate-50 hover:scale-[0.97]";
    // reveal
    const isExpected = stage.pattern.includes(i);
    const isPicked = picks.includes(i);
    if (isExpected && isPicked) return "bg-emerald-500 ring-emerald-700 text-white animate-pop";
    if (isExpected && !isPicked) return "bg-amber-200 ring-amber-500";
    if (!isExpected && isPicked) return "bg-rose-300 ring-rose-500 animate-shake";
    return "bg-white ring-slate-200";
  }

  const secLeft = (timeLeft / 1000).toFixed(1);
  const pct = stage.previewMs > 0 ? timeLeft / stage.previewMs : 0;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Stage progress */}
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-widest text-violet-600">
          Pattern {stageIdx + 1} of {patternsPerRound}
          <span className="ml-2 text-slate-400 normal-case tracking-normal">
            ({stageIdx === 0 ? "easy" : stageIdx === 1 ? "medium" : "hard"})
          </span>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: patternsPerRound }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i < stageIdx ? "w-6 bg-emerald-500"
                : i === stageIdx ? "w-8 bg-violet-600"
                : "w-3 bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Phase label */}
      <div className="text-center space-y-1">
        {phase === "preview" && (
          <>
            <p className="text-sm font-semibold text-violet-700">Memorize the pattern!</p>
            <div className="mx-auto h-1.5 w-48 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-500 transition-all duration-100"
                style={{ width: `${pct * 100}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 tabular-nums">{secLeft}s remaining</p>
          </>
        )}
        {phase === "recall" && (
          <p className="text-sm font-semibold text-ink">
            Tap the cells you remember
          </p>
        )}
        {phase === "reveal" && (
          <p className="text-sm font-semibold text-slate-600">
            {stageIdx + 1 < patternsPerRound ? "Next pattern coming up…" : "All done!"}
          </p>
        )}
      </div>

      {/* Grid */}
      <div
        className="mx-auto grid gap-2"
        style={{
          width: "min(100%, 320px)",
          gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
        }}
      >
        {cells.map((_, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            disabled={phase !== "recall" || busy}
            className={`aspect-square rounded-xl ring-2 shadow-soft transition-all duration-150 ${cellClass(i)}`}
          />
        ))}
      </div>

      {/* Submit */}
      {phase === "recall" && (
        <div className="flex justify-center">
          <button
            className="btn-accent px-8 py-3"
            onClick={submitStage}
            disabled={busy || picks.length === 0}
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}
