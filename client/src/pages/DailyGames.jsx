import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { getPlayer, getGameIcon } from "../games/index.js";
import BackButton from "../components/BackButton.jsx";
import ShareResults from "../components/ShareResults.jsx";
import PostGameSummary from "../components/PostGameSummary.jsx";
import Confetti from "../components/ui/Confetti.jsx";
import { sfx } from "../lib/sound.js";
import {
  loadGameState,
  saveGameState,
  clearGameState,
  cleanupOldGameStates,
} from "../lib/gameState.js";

const DIFF_COLOR = {
  easy: "text-emerald-300",
  medium: "text-amber-300",
  hard: "text-rose-300",
};

export default function DailyGames() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useSession();
  const [group, setGroup] = useState(null);
  const [daily, setDaily] = useState(null);
  const [activeIdx, setActiveIdx] = useState(null);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [lastResult, setLastResult] = useState(null);
  const [confettiKey, setConfettiKey] = useState(null);
  const [focusMode, setFocusMode] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    Promise.all([api.getGroup(groupId), api.getDaily(user.id, groupId)])
      .then(([g, d]) => {
        setGroup(g); setDaily(d);
        cleanupOldGameStates(d.date);
        const requestedId = searchParams.get("game");
        const requestedIdx = requestedId ? d.games.findIndex((x) => x.id === requestedId) : -1;
        const firstUnplayed = d.games.findIndex((x) => !x.submitted);
        const initialIdx =
          requestedIdx !== -1 ? requestedIdx
          : firstUnplayed !== -1 ? firstUnplayed
          : 0;
        setActiveIdx(initialIdx);
        const resolvedId = d.games[initialIdx]?.id;
        if (resolvedId && resolvedId !== requestedId) {
          setSearchParams({ game: resolvedId }, { replace: true });
        }
        setStartedAt(Date.now());
      })
      .catch((e) => setErr(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId, user?.id]);

  const activeGame = activeIdx != null ? daily?.games[activeIdx] : null;
  const Player = activeGame ? getPlayer(activeGame.id) : null;
  const allPlayed = useMemo(() => daily?.games.every((g) => g.submitted), [daily]);
  const playedCount = daily?.games.filter((g) => g.submitted).length || 0;
  const dailyTotal = useMemo(
    () => (daily?.games || []).reduce((s, g) => s + (g.submission?.score || 0), 0),
    [daily]
  );

  async function handleSubmit(input, clientCtx, timeTaken) {
    const res = await api.submit({
      userId: user.id, groupId, gameId: activeGame.id,
      input, timeTaken, clientCtx,
    });
    setLastResult({ ...res, gameId: activeGame.id, timeTaken });
    if (user && daily?.date) {
      clearGameState(user.id, groupId, activeGame.id, daily.date);
    }
    const fresh = await api.getDaily(user.id, groupId);
    setDaily(fresh);
    if (fresh.games.every((g) => g.submitted)) {
      sfx.complete();
      setConfettiKey(Date.now());
    }
    return res;
  }

  function moveTo(i) {
    setActiveIdx(i);
    setStartedAt(Date.now());
    setLastResult(null);
    const gid = daily?.games[i]?.id;
    if (gid) setSearchParams({ game: gid }, { replace: true });
  }

  function nextUnplayed() {
    if (!daily) return;
    const n = daily.games.length;
    for (let offset = 1; offset < n; offset++) {
      const i = (activeIdx + offset) % n;
      if (!daily.games[i].submitted) { moveTo(i); return; }
    }
    setLastResult(null);
  }

  if (err) {
    return (
      <div className="min-h-screen bg-[#0a0515] text-white flex items-center justify-center p-6">
        <p className="text-rose-400 text-center">{err}</p>
      </div>
    );
  }
  if (!daily || !group) {
    return (
      <div className="min-h-screen bg-[#0a0515]">
        <div className="mx-auto max-w-lg px-4 pt-6 space-y-4">
          <div className="h-8 rounded-full bg-white/5 animate-pulse" />
          <div className="h-64 rounded-2xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  const submissionsByGame = {};
  for (const g of daily.games) if (g.submitted) submissionsByGame[g.id] = g.submission;
  const showResult = lastResult && lastResult.gameId === activeGame?.id;

  return (
    <div className="relative min-h-screen bg-[#0a0515] pb-28">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-lg px-4 pt-5 pb-8 animate-fade-in space-y-4">
        {/* Header */}
        <div className="flex items-end justify-between gap-3">
          <div>
            <BackButton to={`/group/${group.id}`} label={group.name} />
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Today's games</h1>
            <p className="text-sm text-white/50 mt-1">{daily.date} · one shot per game</p>
          </div>
          <div className="flex items-center gap-2 flex-none">
            <button
              onClick={() => setFocusMode(!focusMode)}
              className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 ring-1 ring-white/10 transition hover:bg-white/15 hover:text-white"
            >
              {focusMode ? "✕ Exit focus" : "🎯 Focus"}
            </button>
            <Link
              to={`/group/${group.id}/leaderboard`}
              className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 ring-1 ring-white/10 transition hover:bg-white/15 hover:text-white"
            >
              Leaderboard →
            </Link>
          </div>
        </div>

        {/* Progress */}
        {!focusMode && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-1 flex items-baseline justify-between text-xs text-white/50">
              <span className="font-medium">Progress today</span>
              <span className="tabular-nums">
                <b className="text-white">{playedCount}</b>
                <span className="text-white/40"> / {daily.games.length}</span>
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400 transition-[width] duration-700 ease-out"
                style={{ width: `${daily.games.length > 0 ? (playedCount / daily.games.length) * 100 : 0}%` }}
              />
            </div>
          </div>
        )}

        {/* Game tabs */}
        {!focusMode && <GameTabs games={daily.games} active={activeIdx} onPick={moveTo} />}

        {focusMode && (
          <div className="flex justify-center">
            <span className="rounded-xl bg-white/10 px-4 py-2 text-sm text-white/70 ring-1 ring-white/10">
              {getGameIcon(activeGame?.id)} {activeGame?.name} · Round {playedCount + 1}/{daily.games.length}
            </span>
          </div>
        )}

        {/* Active game area */}
        <div key={activeGame?.id} className="animate-scale-in">
          {activeGame && !activeGame.submitted && !showResult && Player && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="mb-5 flex items-start gap-3">
                <div className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-white/10 text-2xl ring-1 ring-white/15">
                  {getGameIcon(activeGame.id)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold leading-tight text-white">{activeGame.name}</h2>
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ring-1 ${
                      activeGame.difficulty === "hard" ? "bg-rose-500/20 text-rose-300 ring-rose-500/40"
                      : activeGame.difficulty === "medium" ? "bg-amber-500/20 text-amber-300 ring-amber-500/40"
                      : "bg-emerald-500/20 text-emerald-300 ring-emerald-500/40"
                    }`}>
                      {activeGame.difficulty}
                    </span>
                    {activeGame.isDailyDouble && (
                      <span className="rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">
                        ⭐ Daily double — 2× points
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-white/50">{activeGame.description}</p>
                </div>
              </div>
              <Player
                gameId={activeGame.id}
                publicPuzzle={activeGame.publicPuzzle}
                onSubmit={handleSubmit}
                startedAt={startedAt}
                savedState={
                  user && daily?.date
                    ? loadGameState(user.id, groupId, activeGame.id, daily.date)
                    : null
                }
                onStateChange={(state) => {
                  if (user && daily?.date) {
                    saveGameState(user.id, groupId, activeGame.id, daily.date, state);
                  }
                }}
              />
            </div>
          )}

          {activeGame && showResult && (
            <div className="space-y-4">
              <PostGameSummary
                game={activeGame}
                submission={lastResult.submission}
                stats={lastResult.stats}
                revealAnswer={
                  <div className="space-y-1">
                    <div><ResultDetails gameId={activeGame.id} submission={lastResult.submission} /></div>
                    <div className="text-xs text-slate-500">
                      ⏱ {formatTime(lastResult.timeTaken)}
                      {lastResult.stats?.doubled && <span className="ml-2 text-amber-600 font-semibold">⭐ Doubled</span>}
                    </div>
                  </div>
                }
              />
              <div className="flex justify-end gap-2">
                {daily.games.some((g, i) => i !== activeIdx && !g.submitted) ? (
                  <button
                    onClick={nextUnplayed}
                    className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400 active:scale-[0.98]"
                  >
                    Next game →
                  </button>
                ) : (
                  <Link
                    to={`/group/${group.id}/leaderboard`}
                    className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400 active:scale-[0.98]"
                  >
                    See leaderboard →
                  </Link>
                )}
              </div>
            </div>
          )}

          {activeGame && activeGame.submitted && !showResult && (
            <SubmittedSummary game={activeGame} />
          )}
        </div>

        {/* All done */}
        {allPlayed && (
          <>
            <div className="relative overflow-hidden">
              <Confetti trigger={confettiKey} />
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <div className="flex items-center gap-4">
                  <div className="text-5xl animate-pop">🎉</div>
                  <div>
                    <h2 className="text-xl font-extrabold text-emerald-300">All games done for today</h2>
                    <p className="text-sm text-emerald-300/70">
                      Base total <b className="tabular-nums text-white">{dailyTotal}</b> · check leaderboard for bonus points.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <ShareResults
              date={daily.date}
              groupName={group.name}
              submissions={submissionsByGame}
              games={daily.games}
              user={user}
              groupId={groupId}
            />
          </>
        )}
      </div>
    </div>
  );
}

function formatTime(ms) {
  if (!ms) return "0s";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${s % 60}s`;
}

function GameTabs({ games, active, onPick }) {
  return (
    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5 lg:grid-cols-10">
      {games.map((g, i) => {
        const isActive = i === active;
        return (
          <button
            key={g.id}
            onClick={() => onPick(i)}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-2 text-center ring-1 transition-all duration-200 ${
              isActive
                ? "bg-violet-600 text-white ring-violet-500 shadow-[0_4px_12px_-4px_rgba(139,92,246,0.5)]"
                : g.submitted
                ? "bg-emerald-500/20 text-emerald-300 ring-emerald-500/30 hover:bg-emerald-500/30"
                : "bg-white/[0.04] text-white/70 ring-white/10 hover:bg-white/10 hover:-translate-y-0.5"
            }`}
          >
            <span className="text-xl leading-none">{getGameIcon(g.id)}</span>
            <span className="mt-1 w-full break-words text-[10px] font-semibold leading-tight">
              {g.name}
            </span>
            {g.submitted && (
              <span className="tabular-nums text-[9px] opacity-70">{g.submission.score}</span>
            )}
            {g.isDailyDouble && (
              <span className="rounded bg-amber-500/40 px-0.5 text-[8px] font-bold text-amber-200">2×</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function ResultDetails({ gameId, submission }) {
  const m = submission.metadata || {};
  if (gameId === "emoji") return <>Answer: <b>{m.answer}</b>. Solved in {m.guesses} guess{m.guesses === 1 ? "" : "es"}.</>;
  if (gameId === "higher-lower") return <>Streak: <b>{m.streak}</b> correct in a row.</>;
  if (gameId === "wordle") return <>Word: <b>{m.answer}</b>. {m.solvedIn ? `Solved in ${m.solvedIn}.` : "Not solved."}</>;
  if (gameId === "connections") {
    const fullGroups = m.fullGroups || [];
    const solved = m.solved || [];
    const solvedThemes = new Set(solved.map((s) => s.theme));
    const colorMap = {
      yellow: "bg-amber-200 text-amber-900",
      green: "bg-emerald-200 text-emerald-900",
      blue: "bg-sky-200 text-sky-900",
      purple: "bg-violet-200 text-violet-900",
    };
    return (
      <div className="space-y-2">
        <div className="text-sm text-white/70">
          Solved {solved.length} of 4 groups with {m.mistakes} mistake{m.mistakes === 1 ? "" : "s"}.
        </div>
        {fullGroups.length > 0 && (
          <div className="space-y-1.5 mt-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-white/40">All groups</div>
            {fullGroups.map((g, i) => {
              const wasSolved = solvedThemes.has(g.theme);
              return (
                <div
                  key={i}
                  className={`rounded-lg p-2.5 ${colorMap[g.color] || "bg-slate-200 text-slate-900"} ${!wasSolved ? "ring-2 ring-rose-300" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-bold uppercase tracking-wide opacity-70">{g.theme}</div>
                    {!wasSolved && <span className="text-[10px] font-bold text-rose-700">missed</span>}
                  </div>
                  <div className="mt-1 text-xs font-semibold">{g.words.join(" · ")}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }
  if (gameId === "songless") return <>Answer: <b>{m.answer}</b>. Hints used: {m.hintsUsed}.</>;
  if (gameId === "flag-fragments") return <>Answer: <b>{m.answer}</b>.</>;
  if (gameId === "fake-fact") return <>The fake was statement <b>{"ABC"[m.fakeIndex]}</b>. {m.explain}</>;
  if (gameId === "set") return <>Attempts: {m.attempts}.</>;
  if (gameId === "precision-draw") return <>Similarity: {Math.round((m.similarity || 0) * 100)}%.</>;
  if (gameId === "which-first") return <>Earlier: <b>{m.earlierSide === "left" ? `left (${m.leftYear})` : `right (${m.rightYear})`}</b>. Other event: {m.earlierSide === "left" ? m.rightYear : m.leftYear}.</>;
  if (gameId === "sound-guess") return <>Answer: <b>{m.answer}</b>. Plays used: {m.plays}.</>;
  if (gameId === "capital") return <>Capital: <b>{m.answer}</b>. Solved in {m.guesses} guess{m.guesses === 1 ? "" : "es"}.</>;
  if (gameId === "anagram") return <>Word: <b>{m.answer}</b>. Clues used: {m.cluesUsed ?? 0}.</>;
  if (gameId === "odd-one-out") return <>Odd one out: item <b>{(m.oddIndex ?? 0) + 1}</b>. {m.explain}</>;
  if (gameId === "category-blitz") return <>Accepted examples: {m.examples?.join(", ")}.</>;
  if (gameId === "pixel-guess") return <>Answer: <b>{m.answer}</b>. Revealed at stage {m.stage + 1}.</>;
  if (gameId === "number-sequence") return <>Next: <b>{m.answer}</b>. Rule: {m.rule}.</>;
  return null;
}

function SubmittedSummary({ game }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-white/10 text-2xl ring-1 ring-white/15">
          {getGameIcon(game.id)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-white">{game.name}</h2>
            <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ring-1 ${
              game.difficulty === "hard" ? "bg-rose-500/20 text-rose-300 ring-rose-500/40"
              : game.difficulty === "medium" ? "bg-amber-500/20 text-amber-300 ring-amber-500/40"
              : "bg-emerald-500/20 text-emerald-300 ring-emerald-500/40"
            }`}>
              {game.difficulty}
            </span>
            {game.isDailyDouble && (
              <span className="rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">2×</span>
            )}
          </div>
          <p className="text-sm text-white/50 mt-0.5">Already played — come back tomorrow.</p>
        </div>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <div className="text-5xl font-black tabular-nums text-white">{game.submission.score}</div>
        <div className="text-white/40">/ {game.maxScore}</div>
      </div>
      <div className="mt-1 text-xs text-white/50">
        <ResultDetails gameId={game.id} submission={game.submission} />
        {game.submission.timeTaken > 0 && <span className="ml-2">⏱ {formatTime(game.submission.timeTaken)}</span>}
      </div>
    </div>
  );
}
