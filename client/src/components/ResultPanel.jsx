// Reusable end-of-round result panel. Every game should render one of these
// once the submission is final so feedback is consistent across the hub.
//
// Props:
//   correct       — boolean, true if the player's answer was right
//   answer        — the correct answer (string or node)
//   userAnswer    — what the player submitted (string or node). Omit if N/A.
//   score         — base points earned this round (number)
//   breakdown     — optional [{ label, value, kind?: 'bonus'|'penalty' }]
//                   e.g. [{ label: 'Speed bonus', value: '+20' },
//                         { label: 'Clue penalty', value: '-20', kind: 'penalty' }]
//   explanation   — optional longer note (e.g. Odd One Out "why")
//   children      — optional extra content rendered inside the panel
//
// Visual:
//   - Green (correct) or rose (wrong) gradient band at the top with status
//   - Correct-answer pill
//   - Your-answer pill (if provided)
//   - Points number, then optional breakdown rows
//   - Optional explanation block
export default function ResultPanel({
  correct,
  answer,
  userAnswer,
  score,
  breakdown,
  explanation,
  children,
}) {
  const gradient = correct
    ? "from-emerald-500 to-green-600"
    : "from-rose-500 to-pink-600";
  const statusText = correct ? "Correct!" : "Not quite";
  const statusIcon = correct ? "✓" : "✗";

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-slate-100 animate-scale-in">
      <div className={`bg-gradient-to-r ${gradient} px-5 py-4 text-white`}>
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 flex-none place-items-center rounded-full bg-white/20 text-lg font-bold">
            {statusIcon}
          </div>
          <div>
            <div className="text-base font-extrabold">{statusText}</div>
            {typeof score === "number" && (
              <div className="text-xs font-semibold text-white/85">
                +{score} pts
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3 px-5 py-4 text-sm">
        {answer != null && (
          <Row label="Correct answer" value={answer} emphasis="primary" />
        )}
        {userAnswer != null && userAnswer !== "" && (
          <Row
            label="Your answer"
            value={userAnswer}
            emphasis={correct ? "good" : "bad"}
          />
        )}

        {breakdown && breakdown.length > 0 && (
          <div className="space-y-1 rounded-xl bg-slate-50 px-3 py-2 text-xs">
            {breakdown.map((row, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-slate-600">{row.label}</span>
                <span
                  className={`tabular-nums font-semibold ${
                    row.kind === "penalty" ? "text-rose-600" : "text-emerald-600"
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {explanation && (
          <div className="rounded-xl bg-violet-50 px-3 py-2 text-xs leading-relaxed text-violet-900">
            <span className="font-semibold">Why: </span>
            {explanation}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}

function Row({ label, value, emphasis }) {
  const valueCls =
    emphasis === "primary" ? "font-bold text-ink"
    : emphasis === "good"  ? "font-semibold text-emerald-700"
    : emphasis === "bad"   ? "font-semibold text-rose-700 line-through opacity-90"
    :                        "text-slate-900";
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-xs uppercase tracking-wide text-slate-500">{label}</span>
      <span className={`text-right ${valueCls}`}>{value}</span>
    </div>
  );
}
