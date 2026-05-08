import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BackButton from "../components/BackButton.jsx";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { getGameIcon } from "../games/index.js";
import ProgressionCard from "../components/ProgressionCard.jsx";

const NAMES = {
  emoji: "Emoji Phrase",
  "higher-lower": "Higher or Lower",
  wordle: "Wordle",
  connections: "Connections",
  songless: "Lyric Line",
  "flag-fragments": "Flag Fragments",
  "fake-fact": "Fake Fact",
  set: "Set",
  "precision-draw": "Precision Draw",
  "sound-guess": "Decade Guesser",
  capital: "Guess the Capital",
  anagram: "Anagram Hunt",
  "odd-one-out": "Odd One Out",
  "number-sequence": "Number Sequence",
  "category-blitz": "Category Blitz",
  "pixel-guess": "Pixel Guess",
  "memory-grid": "Memory Grid",
  "true-false": "True or False",
  "which-first": "Which First",
  reaction: "Reaction Time",
};

function prettyName(id) {
  return NAMES[id] || id;
}

export default function PlayerStats() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const user = useSession();
  const [stats, setStats] = useState(null);
  const [group, setGroup] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    Promise.all([api.stats(user.id, groupId), api.getGroup(groupId), api.leaderboard(groupId)])
      .then(([s, g, lb]) => { setStats(s); setGroup(g); setLeaderboard(lb); })
      .catch((e) => setErr(e.message));
  }, [groupId, user?.id]);

  if (err) {
    return (
      <div className="min-h-screen bg-[#0a0515] text-white flex items-center justify-center p-6">
        <p className="text-rose-400 text-center">{err}</p>
      </div>
    );
  }
  if (!stats || !group) {
    return (
      <div className="min-h-screen bg-[#0a0515]">
        <div className="mx-auto max-w-lg px-4 pt-6 space-y-4">
          <div className="h-8 rounded-full bg-white/5 animate-pulse" />
          <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
          <div className="h-48 rounded-2xl bg-white/5 animate-pulse" />
          <div className="h-64 rounded-2xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  const perGameEntries = Object.entries(stats.perGame || {})
    .filter(([, g]) => g.plays > 0)
    .sort((a, b) => b[1].avg - a[1].avg);

  const bestGame = perGameEntries[0];
  const worstGame = perGameEntries[perGameEntries.length - 1];

  const myRank = leaderboard?.allTime?.findIndex((r) => r.userId === user.id);
  const totalPlayers = leaderboard?.allTime?.length || 0;
  const myRankStr = myRank != null && myRank >= 0 ? `#${myRank + 1}` : null;
  const myAllTimeScore = leaderboard?.allTime?.find((r) => r.userId === user.id)?.allTime || 0;
  const daysPlayedLabel = stats.daysPlayed === 1 ? "1 day" : `${stats.daysPlayed} days`;

  return (
    <div className="relative min-h-screen bg-[#0a0515] text-white pb-28">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute -right-20 top-2/3 h-64 w-64 rounded-full bg-blue-500/8 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-lg px-4 pt-5 pb-8 animate-fade-in space-y-5">
        <div>
          <BackButton to={`/group/${group.id}`} label={group.name} />
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">My stats</h1>
          <p className="text-sm text-white/50 mt-1">
            In <span className="font-semibold text-white/80">{group.name}</span> · {daysPlayedLabel} played
            {myRankStr && (
              <> · <span className="font-semibold text-violet-300">{myRankStr} of {totalPlayers} players</span></>
            )}
          </p>
        </div>

        {stats.totalGames === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 text-center space-y-2">
            <div className="text-4xl">🎯</div>
            <p className="font-semibold text-white">No plays yet</p>
            <p className="text-sm text-white/50">Play today's games to start building your stats.</p>
            <Link
              to={`/group/${group.id}/games`}
              className="inline-block mt-3 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400"
            >
              Play today's games →
            </Link>
          </div>
        ) : (
          <>
            <ProgressionCard userId={user.id} groupId={groupId} />

            {/* Headline numbers */}
            <div className="grid gap-3 grid-cols-2">
              <StatTile label="Games played" value={stats.totalGames} icon="🎮" />
              <StatTile label="Average score" value={Math.round(stats.avgScore)} icon="📊" />
              <StatTile label="Accuracy" value={`${Math.round((stats.accuracy || 0) * 100)}%`} icon="🎯" />
              <StatTile label="Best streak" value={`${stats.bestStreak}d 🔥`} icon="🔥" />
            </div>

            {/* Rank callout */}
            {myRankStr && (
              <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <div className="text-xs uppercase tracking-widest text-violet-400 font-semibold">Your leaderboard rank</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-5xl font-black text-violet-300">{myRankStr}</span>
                      <span className="text-white/50 text-sm">of {totalPlayers} players</span>
                    </div>
                    <div className="text-sm text-white/60 mt-1">
                      <span className="font-bold tabular-nums text-white">{myAllTimeScore.toLocaleString()}</span> total points earned
                    </div>
                  </div>
                  {myRank === 0 && <div className="text-5xl animate-float">👑</div>}
                  {myRank === 1 && <div className="text-5xl animate-float">🥈</div>}
                  {myRank === 2 && <div className="text-5xl animate-float">🥉</div>}
                </div>
              </div>
            )}

            {/* Best & worst game spotlight */}
            {bestGame && worstGame && bestGame[0] !== worstGame[0] && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="text-xs uppercase tracking-widest text-emerald-400 font-semibold mb-2">💪 Strongest game</div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{getGameIcon(bestGame[0])}</span>
                    <div>
                      <div className="font-extrabold text-white">{prettyName(bestGame[0])}</div>
                      <div className="text-sm text-emerald-300">
                        avg <span className="font-bold">{Math.round(bestGame[1].avg)}</span> pts
                        · best <span className="font-bold">{bestGame[1].best}</span>
                        · {bestGame[1].plays} plays
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
                  <div className="text-xs uppercase tracking-widest text-rose-400 font-semibold mb-2">📉 Room to improve</div>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{getGameIcon(worstGame[0])}</span>
                    <div>
                      <div className="font-extrabold text-white">{prettyName(worstGame[0])}</div>
                      <div className="text-sm text-rose-300">
                        avg <span className="font-bold">{Math.round(worstGame[1].avg)}</span> pts
                        · best <span className="font-bold">{worstGame[1].best}</span>
                        · {worstGame[1].plays} plays
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Per-game breakdown */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <h3 className="mb-1 text-lg font-bold text-white">Game-by-game breakdown</h3>
              <p className="mb-4 text-xs text-white/40">Sorted by average score — higher is better</p>
              <div className="space-y-4">
                {perGameEntries.map(([gameId, g], i) => {
                  const isBest = i === 0;
                  const isWorst = i === perGameEntries.length - 1 && perGameEntries.length > 1;
                  const fillColor = isBest ? "bg-emerald-500" : isWorst ? "bg-rose-500" : "bg-violet-500";
                  return (
                    <div key={gameId}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-lg">{getGameIcon(gameId)}</span>
                          <span className="font-semibold text-white">{prettyName(gameId)}</span>
                          <span className="rounded-md bg-white/10 text-white/60 ring-1 ring-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                            {g.plays} play{g.plays === 1 ? "" : "s"}
                          </span>
                          {isBest && (
                            <span className="rounded-md bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">Best</span>
                          )}
                          {isWorst && (
                            <span className="rounded-md bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">Lowest</span>
                          )}
                        </div>
                        <span className="tabular-nums text-white/50">
                          avg <b className="text-white">{Math.round(g.avg)}</b>
                          {" "}· best <b className="text-white">{g.best}</b>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full ${fillColor} rounded-full transition-[width] duration-700 ease-out`}
                          style={{ width: `${Math.round(g.accuracy * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value, icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-white/40">{label}</div>
          <div className="mt-1 text-3xl font-black tabular-nums text-white">{value}</div>
        </div>
        <span className="text-2xl opacity-60">{icon}</span>
      </div>
    </div>
  );
}
