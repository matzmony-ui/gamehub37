import { useEffect, useState } from "react";
import Confetti from "./ui/Confetti.jsx";

export default function PostGameSummary({ game, submission, stats, revealAnswer }) {
  const score = submission.score;
  const max = submission.maxScore;
  const correct = score > 0;
  const isPerfect = correct && score === max;
  const [confettiKey, setConfettiKey] = useState(null);

  useEffect(() => {
    if (isPerfect) setConfettiKey(Date.now());
  }, [isPerfect]);

  const borderColor = isPerfect
    ? "border-amber-500/30 bg-amber-500/5"
    : correct
    ? "border-emerald-500/30 bg-emerald-500/5"
    : "border-rose-500/30 bg-rose-500/5";

  const pct = Math.max(0, Math.min(100, (score / max) * 100));
  const barColor = correct ? "bg-gradient-to-r from-emerald-500 to-teal-400" : "bg-rose-500";

  return (
    <div className="relative">
      {isPerfect && <Confetti trigger={confettiKey} count={40} />}
      <div className={`rounded-2xl border p-5 ${borderColor}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-white/40">{game.name}</div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <div className={`text-6xl font-black tabular-nums text-white ${isPerfect ? "animate-pop" : ""}`}>
                {score}
              </div>
              <div className="text-lg font-semibold text-white/40">/ {max}</div>
            </div>
            <div className={`mt-1 text-sm font-semibold ${isPerfect ? "text-amber-300" : correct ? "text-emerald-300" : "text-rose-300"}`}>
              {isPerfect ? "✨ Perfect Run!" : correct ? "✓ Nice one" : "✗ Not quite"}
            </div>
          </div>
          <div className="text-right">
            <RankPill rank={stats?.rank} total={stats?.submittersInGroup} />
            <div className="mt-2 text-xs text-white/40">
              {stats?.groupCorrectPct != null && `${stats.groupCorrectPct}% of group scored today`}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full ${barColor} transition-[width] duration-700 ease-out`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {stats?.rival && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/5 ring-1 ring-white/10 px-4 py-3 text-sm text-white/80">
            <div className="flex items-center gap-2">
              <span className="text-lg">🎯</span>
              <span>
                <b className="text-white">{stats.rival.displayName}</b> is <b className="text-rose-300">{stats.rival.gap}</b> pts ahead today
              </span>
            </div>
          </div>
        )}

        {stats?.xpEarned > 0 && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1 text-xs font-bold text-white">
            +{stats.xpEarned} XP
          </div>
        )}

        {revealAnswer != null && (
          <div className="mt-4 rounded-xl bg-white/5 ring-1 ring-white/10 px-4 py-3 text-sm text-white/70">{revealAnswer}</div>
        )}
      </div>
    </div>
  );
}

function RankPill({ rank, total }) {
  if (!rank) return null;
  const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/70 ring-1 ring-white/15">
      {medal && <span>{medal}</span>}
      <span>Rank <b className="tabular-nums text-white">{rank}</b><span className="text-white/40"> / {total}</span></span>
    </span>
  );
}
