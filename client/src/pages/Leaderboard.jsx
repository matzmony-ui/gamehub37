import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BackButton from "../components/BackButton.jsx";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { getGameIcon } from "../games/index.js";
import Avatar from "../components/ui/Avatar.jsx";

const TABS = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "allTime", label: "All-time" },
];

const DIFF_BADGE = {
  easy: "bg-emerald-500/20 text-emerald-300 ring-emerald-500/40",
  medium: "bg-amber-500/20 text-amber-300 ring-amber-500/40",
  hard: "bg-rose-500/20 text-rose-300 ring-rose-500/40",
};

export default function Leaderboard() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const user = useSession();
  const [group, setGroup] = useState(null);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("daily");
  const [myDaily, setMyDaily] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    Promise.all([
      api.getGroup(groupId),
      api.leaderboard(groupId),
      api.getDaily(user.id, groupId),
    ])
      .then(([g, lb, d]) => { setGroup(g); setData(lb); setMyDaily(d); })
      .catch((e) => setErr(e.message));
  }, [groupId, user?.id]);

  if (err) {
    return (
      <div className="min-h-screen bg-[#0a0515] text-white flex items-center justify-center p-6">
        <p className="text-rose-400 text-center">{err}</p>
      </div>
    );
  }
  if (!data || !group || !myDaily) {
    return (
      <div className="min-h-screen bg-[#0a0515]">
        <div className="mx-auto max-w-lg px-4 pt-6 space-y-4">
          <div className="h-8 rounded-full bg-white/5 animate-pulse" />
          <div className="h-10 rounded-xl bg-white/5 animate-pulse" />
          <div className="h-64 rounded-2xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  const rows = data[tab];
  const myUnfinished = myDaily.games.some((g) => !g.submitted);
  const ddGame = myDaily.games.find((g) => g.id === data.dailyDouble);

  return (
    <div className="relative min-h-screen bg-[#0a0515] text-white pb-28">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute -right-20 top-2/3 h-64 w-64 rounded-full bg-blue-500/8 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-lg px-4 pt-5 pb-8 animate-fade-in space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <BackButton to={`/group/${group.id}`} label={group.name} />
            <h1 className="text-3xl font-extrabold tracking-tight">Leaderboard</h1>
            <p className="text-sm text-white/50 mt-1">
              Week starting {data.weekStart} · today is {data.date}
              {ddGame && <> · ⭐ Daily double: <b className="text-amber-300">{ddGame.name}</b></>}
            </p>
          </div>
          <Link
            to={`/group/${group.id}/games`}
            className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400 active:scale-[0.98]"
          >
            {myUnfinished ? "Finish today" : "Review today"}
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ring-1 transition-all duration-200 ${
                tab === t.id
                  ? "bg-violet-600 text-white ring-violet-500"
                  : "bg-white/5 text-white/60 ring-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
          <table className="w-full text-sm">
            <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-white/40">
              <tr>
                <th className="px-4 py-3 w-10">#</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3 text-right">Score</th>
                {tab === "daily" && <th className="px-4 py-3 text-right hidden sm:table-cell">Games</th>}
                {tab === "allTime" && <th className="px-4 py-3 text-right hidden sm:table-cell">Δ</th>}
                <th className="px-4 py-3 text-right">Streak</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const leader = rows[0];
                const gap = leader ? leader[tab] - r[tab] : 0;
                const isWeeklyWinner = tab === "weekly" && i === 0 && r[tab] > 0;
                const isMe = r.userId === user.id;
                return (
                  <tr
                    key={r.userId}
                    className={`border-t border-white/10 ${isMe ? "bg-violet-500/10" : ""} ${isWeeklyWinner ? "bg-amber-500/10" : ""}`}
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-white/50">{medal(i)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.displayName} size="md" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 truncate font-semibold text-white">
                            {r.displayName}
                            {i === 0 && tab === "allTime" && <span title="Leader">👑</span>}
                            {isWeeklyWinner && (
                              <span className="rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">
                                This week's winner
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-white/40">
                            @{r.username}
                            {gap > 0 && i > 0 && <span className="ml-1.5">· −{gap} from leader</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-white">{r[tab]}</td>
                    {tab === "daily" && (
                      <td className="px-4 py-3 text-right tabular-nums text-white/40 hidden sm:table-cell">
                        {r.dailyGamesPlayed}/{myDaily.games.length}
                      </td>
                    )}
                    {tab === "allTime" && (
                      <td className="px-4 py-3 text-right hidden sm:table-cell">
                        <RankDelta delta={r.rankDelta} />
                      </td>
                    )}
                    <td className="px-4 py-3 text-right text-white">
                      {r.streak > 0 ? <span>{r.streak} 🔥</span> : <span className="text-white/30">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {tab === "daily" && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <h3 className="mb-3 font-bold text-white">Today's per-game breakdown</h3>
            {myUnfinished ? (
              <p className="text-sm text-white/50">
                Finish all of today's games to see how everyone did. (No spoilers!)
              </p>
            ) : (
              <DailyBreakdown
                games={myDaily.games}
                dailyDetails={data.dailyDetails}
                members={group.members}
              />
            )}
          </div>
        )}

        {tab === "daily" && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <h3 className="mb-2 font-bold text-white">Bonuses</h3>
            <ul className="space-y-1 text-sm">
              {rows.map((r) =>
                r.dailyBonuses.length ? (
                  <li key={r.userId} className="text-white/80">
                    <b className="text-white">{r.displayName}:</b>{" "}
                    {r.dailyBonuses.map((b, i) => (
                      <span key={i} className="mr-1 inline-block rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">
                        +{b.points} {b.label}
                      </span>
                    ))}
                  </li>
                ) : null
              )}
              {rows.every((r) => !r.dailyBonuses.length) && (
                <li className="text-sm text-white/40">No bonuses earned today (yet).</li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function medal(i) {
  return ["🥇", "🥈", "🥉"][i] ?? `${i + 1}`;
}

function RankDelta({ delta }) {
  if (delta == null || delta === 0) return <span className="text-white/30">—</span>;
  if (delta > 0) return <span className="font-semibold text-emerald-400">↑ +{delta}</span>;
  return <span className="font-semibold text-rose-400">↓ {Math.abs(delta)}</span>;
}

function DailyBreakdown({ games, dailyDetails, members }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-white/40">
            <th className="py-2 pr-4">Player</th>
            {games.map((g) => (
              <th key={g.id} className="py-2 pr-4 text-right">
                <span className="mr-1">{getGameIcon(g.id)}</span>{g.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {members.map((m) => (
            <tr key={m.id} className="border-t border-white/10">
              <td className="py-2 pr-4">
                <div className="flex items-center gap-2">
                  <Avatar name={m.user.displayName} size="sm" />
                  <span className="font-semibold text-white">{m.user.displayName}</span>
                </div>
              </td>
              {games.map((g) => {
                const s = dailyDetails[m.userId]?.[g.id];
                return (
                  <td key={g.id} className="py-2 pr-4 text-right tabular-nums text-white/80">
                    {s ? `${s.score}/${s.maxScore}` : <span className="text-white/20">—</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
