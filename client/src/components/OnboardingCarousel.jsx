// Onboarding carousel — shown once to new users after first sign-in.
// Each game card is clean by default. Clicking the ⓘ info button opens
// a small popup with the explanation + sample question + "Show answer" reveal.
// Clicking outside the popup (or the ⓘ button again) closes it.
// Only one popup is open at a time.

import { useEffect, useRef, useState } from "react";

const GAMES = [
  {
    id: "wordle", icon: "🟩", name: "Wordle",
    tagline: "Guess the 5-letter word in 6 tries.",
    desc: "Green = right letter & place. Yellow = right letter, wrong place. Gray = not in word.",
    sample: { label: "Which word fits these clues?",
      preview: (
        <div className="flex gap-1 justify-center mt-2">
          {["C","R","A","N","E"].map((l, i) => (
            <div key={i} className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-black text-white ${i === 0 ? "bg-emerald-500" : i === 2 ? "bg-amber-400" : "bg-slate-500"}`}>{l}</div>
          ))}
        </div>
      ),
      hint: "C is in the right place. A is in the word but wrong place.",
    },
  },
  {
    id: "connections", icon: "🔗", name: "Connections",
    tagline: "Sort 16 words into 4 hidden groups.",
    desc: "Find the common thread between 4 words. You get 4 mistakes before it's over.",
    sample: { label: "Which 4 words go together?",
      preview: (
        <div className="grid grid-cols-4 gap-1 mt-2">
          {["Apple","Rain","Storm","Grape","Cherry","Snow","Thunder","Plum","Hail","Blueberry","Lightning","Wind","Orange","Frost","Mango","Sleet"].map((w,i) => (
            <div key={i} className="rounded-lg bg-slate-100 px-1 py-1.5 text-center text-[10px] font-semibold text-slate-700 leading-tight">{w}</div>
          ))}
        </div>
      ),
      hint: "Groups: Fruits / Weather events / Winter precip / Storm types.",
    },
  },
  {
    id: "emoji", icon: "🎬", name: "Emoji Phrase",
    tagline: "Guess the movie from emojis.",
    desc: "Each set of emojis hints at a well-known movie title. Fewer guesses = more points.",
    sample: { label: "What movie is this?",
      preview: <div className="text-4xl text-center mt-2 tracking-widest">🦖 🏞️</div>,
      hint: "Answer: Jurassic Park",
    },
  },
  {
    id: "flag-fragments", icon: "🏳️", name: "Flag Fragments",
    tagline: "Name the country from a cropped flag.",
    desc: "Only a small fragment of a flag is shown at first. Reveal more if you're stuck.",
    sample: { label: "Which country's flag?",
      preview: (
        <div className="flex justify-center mt-2">
          <div className="w-24 h-16 overflow-hidden rounded-lg ring-1 ring-slate-200 bg-[#012169] flex items-center justify-center">
            <span className="text-3xl">🇬🇧</span>
          </div>
        </div>
      ),
      hint: "Answer: United Kingdom",
    },
  },
  {
    id: "number-sequence", icon: "🔢", name: "Number Sequence",
    tagline: "Spot the pattern. Predict the next number.",
    desc: "Expert-level sequences using digit manipulation, primes, and multi-rule cycles. Use clues if stuck.",
    sample: { label: "What comes next?",
      preview: (
        <div className="flex gap-2 justify-center mt-2">
          {[2, 3, 5, 8, 13, "?"].map((n, i) => (
            <div key={i} className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-black ${i === 5 ? "bg-amber-100 text-amber-700 ring-2 ring-dashed ring-amber-300" : "bg-white ring-1 ring-slate-200 text-slate-900"}`}>{n}</div>
          ))}
        </div>
      ),
      hint: "Each term = sum of previous two. Answer: 21",
    },
  },
  {
    id: "capital", icon: "🏛️", name: "Guess the Capital",
    tagline: "Name the capital city of the country shown.",
    desc: "Autocomplete suggestions help — but watch out for trick capitals (Australia's is NOT Sydney).",
    sample: { label: "What is the capital of…",
      preview: (
        <div className="text-center mt-2">
          <div className="text-5xl">🇦🇺</div>
          <div className="text-lg font-bold mt-1">Australia</div>
        </div>
      ),
      hint: "Answer: Canberra",
    },
  },
  {
    id: "songless", icon: "🎵", name: "Lyric Line",
    tagline: "Guess the song from a cryptic lyric description.",
    desc: "A famous song is described in riddles — not quoted directly. A second clue costs points.",
    sample: { label: "Which song is described?",
      preview: (
        <div className="rounded-xl bg-violet-50 p-3 text-sm text-slate-700 italic mt-2">
          "A young person refuses to stop doing the thing they love, insisting nothing will hold them back."
        </div>
      ),
      hint: `"Don't Stop Believin'" — Journey`,
    },
  },
  {
    id: "sound-guess", icon: "🎸", name: "Decade Guesser",
    tagline: "Which decade is this famous song from?",
    desc: "Song title and artist are shown. Pick the correct decade from 8 options.",
    sample: { label: "Which decade?",
      preview: (
        <div className="text-center mt-2 space-y-1">
          <div className="text-lg font-bold">Bohemian Rhapsody</div>
          <div className="text-sm text-slate-500">by Queen</div>
        </div>
      ),
      hint: "Answer: 1970s",
    },
  },
];

export const ONBOARDING_KEY = "dgh.onboarded";

export default function OnboardingCarousel({ onDone }) {
  const [idx, setIdx] = useState(0);
  const [openPopup, setOpenPopup] = useState(null); // game id with open popup
  const [showHint, setShowHint] = useState({});
  const popupRef = useRef(null);

  // Close popup when clicking outside
  useEffect(() => {
    if (!openPopup) return;
    function handler(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setOpenPopup(null);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [openPopup]);

  function togglePopup(gameId) {
    setOpenPopup(prev => prev === gameId ? null : gameId);
  }

  function done() {
    localStorage.setItem(ONBOARDING_KEY, "1");
    onDone?.();
  }

  const isLast = idx === GAMES.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0a2a]/80 backdrop-blur-sm px-4 animate-fade-in">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-[0_30px_80px_-15px_rgba(15,23,42,0.55)] animate-scale-in sm:p-7">

        {/* Header */}
        <div className="mb-4 text-center">
          <div className="text-xs font-semibold uppercase tracking-widest text-violet-600">Daily Duel</div>
          <h2 className="mt-1 text-xl font-extrabold text-ink">Here's what you'll be playing</h2>
          <p className="mt-1 text-sm text-slate-500">Tap ⓘ on any card to learn how it works.</p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5 mb-5">
          {GAMES.map((_, i) => (
            <div key={i} onClick={() => setIdx(i)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${i === idx ? "w-6 bg-violet-600" : "w-1.5 bg-slate-200"}`}
            />
          ))}
        </div>

        {/* Game cards — 2 visible at a time (current + next), just show current on mobile */}
        <div key={idx} className="grid grid-cols-1 gap-3 sm:grid-cols-2 animate-fade-in">
          {GAMES.slice(idx, idx + 2).map((game) => (
            <GameCard
              key={game.id}
              game={game}
              isOpen={openPopup === game.id}
              showHint={!!showHint[game.id]}
              onToggleInfo={() => togglePopup(game.id)}
              onShowHint={() => setShowHint(h => ({ ...h, [game.id]: true }))}
              popupRef={openPopup === game.id ? popupRef : null}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <button onClick={() => { setIdx(Math.max(0, idx - 2)); setOpenPopup(null); }}
            disabled={idx === 0}
            className="btn-secondary text-sm disabled:opacity-30 px-4 py-2">
            ← Back
          </button>
          <button onClick={() => {
            if (isLast || idx + 2 >= GAMES.length) { done(); }
            else { setIdx(idx + 2); setOpenPopup(null); }
          }} className="btn-accent flex-1 py-2.5 text-sm">
            {idx + 2 >= GAMES.length ? "Start playing 🎉" : "Next →"}
          </button>
        </div>

        <button onClick={done} className="mt-3 w-full text-center text-xs text-slate-400 hover:text-slate-600">
          Skip tour
        </button>
      </div>
    </div>
  );
}

function GameCard({ game, isOpen, showHint, onToggleInfo, onShowHint, popupRef }) {
  return (
    <div className="relative rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
      {/* Info button — top right corner */}
      <button
        onClick={onToggleInfo}
        className={`absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full text-xs font-bold transition-colors ${
          isOpen ? "bg-violet-600 text-white" : "bg-slate-200 text-slate-600 hover:bg-violet-100 hover:text-violet-700"
        }`}
        aria-label={`Info about ${game.name}`}
      >
        ⓘ
      </button>

      {/* Card body — clean by default */}
      <div className="flex items-center gap-3 pr-8">
        <div className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-2xl ring-1 ring-violet-200">
          {game.icon}
        </div>
        <div>
          <div className="font-extrabold text-ink">{game.name}</div>
          <div className="text-xs text-slate-500 leading-snug mt-0.5">{game.tagline}</div>
        </div>
      </div>

      {/* Popup — appears below the card, anchored to it */}
      {isOpen && (
        <div
          ref={popupRef}
          className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl bg-white p-4 shadow-lift ring-1 ring-slate-200 animate-scale-in"
          style={{ transformOrigin: "top center" }}
        >
          <p className="text-sm text-slate-600 leading-relaxed">{game.desc}</p>

          <div className="mt-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">
              {game.sample.label}
            </div>
            {game.sample.preview}
            {showHint ? (
              <div className="mt-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800 ring-1 ring-emerald-200 animate-fade-in">
                💡 {game.sample.hint}
              </div>
            ) : (
              <button onClick={onShowHint} className="mt-2 text-xs font-semibold text-violet-600 hover:text-violet-800">
                Show answer →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
