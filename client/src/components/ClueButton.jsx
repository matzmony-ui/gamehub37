// Reusable Clue button. Tap to consume a clue (caps at `max`, default 3).
// Parent manages the `used` count and reveals content based on it.
//
// Props:
//   used      — how many clues have been used so far (0..max)
//   max       — maximum clues (default 3)
//   onUse()   — called when user taps to use one more clue
//   disabled  — force-disable (e.g. while submitting)
//   pointsLeft — optional string like "80 pts" shown under the button to
//                convey the scoring impact of using another clue
export default function ClueButton({
  used = 0,
  max = 3,
  onUse,
  disabled = false,
  pointsLeft,
}) {
  const exhausted = used >= max;
  return (
    <div className="inline-flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={onUse}
        disabled={disabled || exhausted}
        className="inline-flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
      >
        💡 {exhausted ? "No clues left" : "Use a clue"}
        {!exhausted && (
          <span className="inline-flex items-center rounded-full bg-white/70 px-1.5 text-[11px] font-bold">
            {used}/{max}
          </span>
        )}
      </button>
      {pointsLeft && (
        <span className="text-[11px] text-slate-500">Worth: {pointsLeft}</span>
      )}
    </div>
  );
}
