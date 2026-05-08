import Button from "./ui/Button.jsx";
import { sfx } from "../lib/sound.js";

/**
 * Reusable pre-game alert screen.
 *
 * Shown before any time-sensitive game starts so the timer doesn't begin
 * counting until the player has read the rules and explicitly chosen to play.
 *
 * Props:
 *   title         — game name (required)
 *   icon          — emoji or node shown next to the title
 *   subtitle      — short description under the title
 *   rules         — array of rule strings rendered as a numbered list
 *   warning       — warning note rendered in a yellow callout
 *   scoringHint   — one-liner explaining scoring (defaults to "Faster answers = higher score")
 *   startLabel    — button label (default "Start game")
 *   onStart       — called when the user taps the start button
 */
export default function PreGameModal({
  title,
  icon,
  subtitle,
  rules = [],
  warning,
  visual,
  scoringHint = "Faster answers = higher score",
  startLabel = "Start game",
  onStart,
}) {
  function handleStart() {
    // Optional, silent-friendly — sfx.start is a no-op when sound is off.
    sfx.start?.();
    onStart?.();
  }

  return (
    <div className="animate-fade-in">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary-50 via-white to-primary-100 p-6 ring-1 ring-primary-200 shadow-soft animate-scale-in">
        <div className="flex items-start gap-3">
          {icon && (
            <div className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-white text-2xl shadow-soft ring-1 ring-primary-100">
              {icon}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-primary-700">
              Before you start
            </div>
            <h3 className="mt-0.5 text-2xl font-extrabold text-ink">{title}</h3>
            {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
          </div>
        </div>

        {rules.length > 0 && (
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            {rules.map((r, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-0.5 inline-grid h-5 w-5 flex-none place-items-center rounded-full bg-primary-600 text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-px leading-snug">{r}</span>
              </li>
            ))}
          </ul>
        )}

        {visual && (
          <div className="mt-4">
            {visual}
          </div>
        )}

        {scoringHint && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white/80 px-3 py-2.5 ring-1 ring-primary-100">
            <span className="text-lg">⚡</span>
            <span className="text-sm font-medium text-primary-800">{scoringHint}</span>
          </div>
        )}

        {warning && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-warn-50 px-3 py-2.5 text-sm text-warn-700 ring-1 ring-warn-100">
            <span className="flex-none">⚠️</span>
            <span className="leading-snug">{warning}</span>
          </div>
        )}
      </div>

      <Button variant="accent" size="xl" className="mt-4 w-full" onClick={handleStart}>
        ▶ {startLabel}
      </Button>
      <p className="mt-2 text-center text-xs text-slate-500">
        Timer starts when you tap Start.
      </p>
    </div>
  );
}
