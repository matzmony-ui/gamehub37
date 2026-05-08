import { useState } from "react";
import { api } from "../lib/api.js";
import { sfx } from "../lib/sound.js";
import FeedbackFlash from "../components/FeedbackFlash.jsx";
import PreGameModal from "../components/PreGameModal.jsx";
import SuggestionInput from "../components/SuggestionInput.jsx";

export default function SonglessPlayer({ gameId, publicPuzzle, onSubmit, startedAt }) {
  const [started, setStarted] = useState(false);
  const [playStart, setPlayStart] = useState(startedAt);
  const { hint1, artist, year, suggestions = [] } = publicPuzzle;
  const [value, setValue] = useState("");
  const [hint2, setHint2] = useState(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState({ key: 0, kind: null });

  if (!started) {
    return (
      <PreGameModal
        title="Lyric Line"
        icon="🎵"
        subtitle="A famous song described in riddles. Guess the title."
        rules={[
          "You'll see a cryptic description of a well-known song.",
          "Type the song title — autocomplete suggestions will appear.",
          "A second clue appears after a wrong guess but costs 30 pts.",
          "Artist and year are shown as context only.",
        ]}
        scoringHint="1st guess = 100 pts · after hint = 70 pts"
        startLabel="Start round"
        onStart={() => { setPlayStart(Date.now()); setStarted(true); }}
      />
    );
  }

  async function guess(overrideValue) {
    const input = (overrideValue ?? value).trim();
    if (!input || busy) return;
    setBusy(true);
    try {
      const { feedback } = await api.feedback(gameId, input);
      if (feedback.correct) {
        setFlash({ key: flash.key + 1, kind: "correct" });
        sfx.correct();
        await onSubmit(input, { hintsUsed }, Date.now() - playStart);
      } else {
        setFlash({ key: flash.key + 1, kind: "wrong" });
        sfx.wrong();
        if (feedback.hint2 && !hint2) {
          setHint2(feedback.hint2);
          setHintsUsed(1);
        } else {
          await onSubmit(input, { hintsUsed }, Date.now() - playStart);
        }
        setValue("");
      }
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <FeedbackFlash trigger={flash.key} kind={flash.kind}>
        <div className="rounded-3xl bg-gradient-to-br from-violet-50 to-indigo-50 p-7 ring-1 ring-violet-200 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-widest text-violet-600">🎵 Lyric Riddle</div>
          <p className="text-base leading-relaxed text-slate-700 font-medium">"{hint1}"</p>
          {hint2 && (
            <div className="rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200 animate-fade-in">
              <div className="text-xs font-semibold text-amber-700 mb-1">Second clue (−30 pts):</div>
              <p className="text-sm leading-relaxed text-amber-900">"{hint2}"</p>
            </div>
          )}
          <div className="flex gap-4 text-xs text-slate-400">
            <span>🎤 {artist}</span>
            <span>📅 {year}</span>
          </div>
        </div>
      </FeedbackFlash>

      <div className="space-y-2">
        <SuggestionInput
          value={value}
          onChange={setValue}
          onPick={(text) => guess(text)}
          suggestions={suggestions}
          placeholder="Song title…"
          inputClassName="input"
          autoFocus
          disabled={busy}
        />
        <button className="btn-accent w-full py-3" onClick={() => guess()} disabled={!value.trim() || busy}>
          Guess
        </button>
      </div>
    </div>
  );
}
