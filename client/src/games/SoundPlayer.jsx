import { useState } from "react";
import { api } from "../lib/api.js";
import { sfx } from "../lib/sound.js";
import FeedbackFlash from "../components/FeedbackFlash.jsx";

export default function SoundPlayer({ gameId, publicPuzzle, onSubmit, startedAt }) {
  const { title, artist, decades } = publicPuzzle;
  const [picked, setPicked] = useState(null);
  const [reveal, setReveal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState({ key: 0, kind: null });

  async function pick(decade) {
    if (picked || busy) return;
    setPicked(decade);
    setBusy(true);
    try {
      const { feedback } = await api.feedback(gameId, decade);
      setReveal(feedback);
      feedback.correct ? sfx.correct() : sfx.wrong();
      setFlash({ key: flash.key + 1, kind: feedback.correct ? "correct" : "wrong" });
      await new Promise((r) => setTimeout(r, 1200));
      await onSubmit(decade, {}, Date.now() - startedAt);
    } finally { setBusy(false); }
  }

  function btnCls(decade) {
    if (!reveal) {
      return picked === decade
        ? "bg-violet-600 text-white ring-0 scale-95"
        : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-violet-50 hover:ring-violet-300";
    }
    if (decade === reveal.correct_decade) return "bg-emerald-500 text-white ring-0 animate-pop";
    if (decade === picked && decade !== reveal.correct_decade) return "bg-rose-500 text-white ring-0 animate-shake";
    return "bg-white text-slate-400 ring-1 ring-slate-100 opacity-60";
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <FeedbackFlash trigger={flash.key} kind={flash.kind}>
        <div className="rounded-3xl bg-gradient-to-br from-fuchsia-50 to-pink-50 p-8 ring-1 ring-slate-200 text-center space-y-2">
          <div className="text-xs font-semibold uppercase tracking-widest text-fuchsia-600">🎸 Decade Guesser</div>
          <div className="text-2xl font-black text-ink">{title}</div>
          <div className="text-base text-slate-500">by {artist}</div>
          <div className="text-sm text-slate-400 mt-2">Which decade is this song from?</div>
        </div>
      </FeedbackFlash>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {decades.map((decade) => (
          <button
            key={decade}
            onClick={() => pick(decade)}
            disabled={!!picked || busy}
            className={`rounded-2xl px-4 py-4 text-sm font-bold transition-all duration-200 ${btnCls(decade)}`}
          >
            {decade}
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-slate-500">
        Pick the decade this song was released.
      </p>
    </div>
  );
}
