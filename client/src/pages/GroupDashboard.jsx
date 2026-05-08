import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { useGroupSocket } from "../lib/useGroupSocket.js";
import { getGameIcon } from "../games/index.js";
import Avatar from "../components/ui/Avatar.jsx";
import ProgressionCard from "../components/ProgressionCard.jsx";
import { toast } from "../components/ui/Toast.jsx";
import BackButton from "../components/BackButton.jsx";

export default function GroupDashboard() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const user = useSession();
  const [group, setGroup] = useState(null);
  const [daily, setDaily] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [activity, setActivity] = useState([]);
  const [err, setErr] = useState(null);
  const [copied, setCopied] = useState(false);
  const [openInfo, setOpenInfo] = useState(null);
  const infoPopupRef = useRef(null);

  useGroupSocket(groupId, {
    onSubmission: ({ displayName, gameName, score, doubled, userId: submitterId }) => {
      if (submitterId === user?.id) return;
      const pts = doubled ? `${score} 🔥×2` : `${score}`;
      toast(`${displayName} just played ${gameName} — ${pts} pts`, { kind: "success" });
      api.leaderboard(groupId).then(setLeaderboard).catch(() => {});
    },
  });

  useEffect(() => {
    if (!openInfo) return;
    function handler(e) {
      if (infoPopupRef.current && !infoPopupRef.current.contains(e.target)) setOpenInfo(null);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [openInfo]);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    Promise.all([
      api.getGroup(groupId),
      api.getDaily(user.id, groupId),
      api.leaderboard(groupId),
      api.activity(groupId, 12),
    ])
      .then(([g, d, lb, act]) => { setGroup(g); setDaily(d); setLeaderboard(lb); setActivity(act); })
      .catch((e) => setErr(e.message));
  }, [groupId, user?.id]);

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(group.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  if (err) {
    return (
      <div className="min-h-screen bg-[#0a0515] text-white flex items-center justify-center p-6">
        <p className="text-rose-400 text-center">{err}</p>
      </div>
    );
  }
  if (!group || !daily || !leaderboard) {
    return (
      <div className="min-h-screen bg-[#0a0515]">
        <div className="mx-auto max-w-5xl px-4 pt-6 space-y-4">
          <div className="h-28 rounded-3xl bg-white/5 animate-pulse" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
            <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
            <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
          </div>
          <div className="h-64 rounded-2xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  const playedCount = daily.games.filter((g) => g.submitted).length;
  const totalCount = daily.games.length;
  const me = leaderboard.daily.find((r) => r.userId === user.id);
  const myAllTime = leaderboard.allTime.find((r) => r.userId === user.id);
  const leader = leaderboard.allTime[0];
  const isLeaderMe = leader?.userId === user.id;

  return (
    <div className="relative min-h-screen bg-[#0a0515] text-white pb-28">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute -right-20 top-2/3 h-64 w-64 rounded-full bg-blue-500/8 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 pt-5 pb-8 animate-fade-in space-y-5">
        <div>
          <BackButton to="/" label="Lobby" />
        </div>

        {/* Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 px-6 py-7 shadow-[0_8px_32px_-8px_rgba(79,70,229,0.45)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-white/60 mb-1">Group</div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">{group.name}</h1>
                {isLeaderMe && (
                  <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/40">
                    👑 #1
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/70">
                <span>{group.members.length} members</span>
                <span>·</span>
                <button
                  onClick={copyInvite}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white hover:bg-white/25 transition"
                >
                  <span className="font-mono tracking-widest">{group.inviteCode}</span>
                  <span>{copied ? "✓ copied" : "📋"}</span>
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/group/${group.id}/leaderboard`}
                className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/25 active:scale-[0.98]"
              >
                Leaderboard
              </Link>
              {group.alliancesEnabled && (
                <Link
                  to={`/group/${group.id}/alliances`}
                  className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/25 active:scale-[0.98]"
                >
                  🤝 Alliances
                </Link>
              )}
              <Link
                to={`/group/${group.id}/stats`}
                className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/25 active:scale-[0.98]"
              >
                My stats
              </Link>
              <Link
                to={`/group/${group.id}/settings`}
                className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/25 active:scale-[0.98]"
              >
                ⚙️ Settings
              </Link>
            </div>
          </div>
        </div>

        {/* Today's hub CTA */}
        <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-2xl text-white shadow-lg">
                🎯
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-widest text-violet-400">Today</div>
                <h2 className="text-xl font-extrabold tracking-tight text-white">
                  {playedCount === totalCount ? "All done — great work 🎉" : `${playedCount} / ${totalCount} games played`}
                </h2>
                <p className="text-sm text-white/50 mt-0.5">
                  {daily.dailyDouble && (
                    <><span className="font-semibold text-amber-300">2× bonus</span> on <b className="text-white">{daily.games.find((g) => g.id === daily.dailyDouble)?.name}</b>. </>
                  )}
                  Same puzzles for everyone.
                </p>
              </div>
            </div>
            <Link
              to={`/group/${group.id}/games`}
              className="w-full sm:w-auto rounded-xl bg-blue-500 px-6 py-3 text-sm font-extrabold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400 active:scale-[0.98] whitespace-nowrap text-center"
            >
              {playedCount === totalCount ? "Review today" : "▶ Play now"}
            </Link>
          </div>
          <div className="mt-5">
            <div className="mb-1 flex items-baseline justify-between text-xs text-white/50">
              <span className="font-medium">Progress</span>
              <span className="tabular-nums"><b className="text-white">{playedCount}</b><span className="text-white/40"> / {totalCount}</span></span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400 transition-[width] duration-700 ease-out"
                style={{ width: `${totalCount > 0 ? (playedCount / totalCount) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Progression + stat tiles */}
        <ProgressionCard userId={user.id} groupId={groupId} compact />
        <div className="grid gap-3 sm:grid-cols-3">
          <StatBlock label="Streak" value={`${me?.streak ?? 0}`} suffix="🔥" hint="consecutive days" />
          <StatBlock
            label="Your rank"
            value={`#${myAllTime?.rank ?? "—"}`}
            hint={
              myAllTime?.rankDelta > 0 ? <span className="text-emerald-400">↑ +{myAllTime.rankDelta}</span>
              : myAllTime?.rankDelta < 0 ? <span className="text-rose-400">↓ {Math.abs(myAllTime.rankDelta)}</span>
              : "no change"
            }
          />
          <StatBlock label="All-time pts" value={myAllTime?.allTime ?? 0} hint="total points" />
        </div>

        {/* Main 2-col: games + sidebar */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Today's games */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold tracking-tight text-white">Today's games</h3>
                <p className="text-xs text-white/40 mt-0.5">{daily.date} · {totalCount} games</p>
              </div>
              <Link
                to={`/group/${group.id}/games`}
                className="rounded-xl bg-blue-500 px-4 py-2 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400 active:scale-[0.98]"
              >
                Play all →
              </Link>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 items-stretch">
              {daily.games.map((g) => {
                const isInfoOpen = openInfo === g.id;
                return (
                  <div key={g.id} className="relative flex">
                    <div className={`flex min-h-[68px] w-full items-center gap-2 rounded-2xl px-3 py-2.5 ring-1 transition-all duration-200 hover:-translate-y-0.5 ${
                      g.submitted
                        ? "bg-emerald-500/10 ring-emerald-500/30"
                        : g.isDailyDouble
                        ? "bg-amber-500/10 ring-amber-500/30"
                        : "bg-white/[0.04] ring-white/10 hover:bg-white/[0.07]"
                    }`}>
                      <Link
                        to={`/group/${group.id}/games?game=${encodeURIComponent(g.id)}`}
                        className="group flex min-w-0 flex-1 items-center gap-3"
                      >
                        <div className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white/10 text-xl ring-1 ring-white/15 transition group-hover:scale-110">
                          {getGameIcon(g.id)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-white leading-tight">{g.name}</span>
                            {g.isDailyDouble && (
                              <span className="rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">2×</span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-white/40">
                            <DiffBadge diff={g.difficulty} />
                          </div>
                        </div>
                      </Link>

                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpenInfo(isInfoOpen ? null : g.id); }}
                        className={`flex-none grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition-colors z-20 ${
                          isInfoOpen ? "bg-violet-600 text-white shadow-md" : "bg-white/10 text-white/60 ring-1 ring-white/15 hover:bg-violet-600/30 hover:text-violet-300"
                        }`}
                        aria-label={`Info about ${g.name}`}
                      >
                        ⓘ
                      </button>

                      <Link to={`/group/${group.id}/games?game=${encodeURIComponent(g.id)}`} className="flex-none">
                        {g.submitted ? (
                          <span className="rounded-lg bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40 px-2.5 py-1.5 text-xs font-extrabold">
                            ✓ {g.submission.score}
                          </span>
                        ) : (
                          <span className="rounded-lg bg-white/10 text-white/70 ring-1 ring-white/20 px-2.5 py-1.5 text-xs font-bold">
                            Play →
                          </span>
                        )}
                      </Link>
                    </div>

                    {isInfoOpen && (
                      <div
                        ref={infoPopupRef}
                        className="absolute left-0 right-0 top-full z-30 mt-1 rounded-2xl bg-[#1a0d2e] p-3 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10 animate-scale-in"
                        style={{ transformOrigin: "top center" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <p className="text-sm text-white/70 leading-relaxed">{g.description}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <DiffBadge diff={g.difficulty} />
                          <span className="text-xs text-white/40">Max {g.maxScore} pts</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Players */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight text-white">Players</h3>
                  <p className="text-xs text-white/40 mt-0.5">All-time leaderboard</p>
                </div>
                {leaderboard.allTime.length <= 1 && (
                  <span className="text-xs text-white/30">Invite friends!</span>
                )}
              </div>
              {leaderboard.allTime.length <= 1 ? (
                <div className="rounded-2xl border border-dashed border-violet-500/30 bg-violet-500/5 p-5 text-center">
                  <div className="text-3xl mb-2">👥</div>
                  <div className="text-sm font-semibold text-white">You're the only one here</div>
                  <div className="text-xs text-white/50 mt-1 mb-3">Share your invite code to start competing</div>
                  <button
                    onClick={copyInvite}
                    className="rounded-xl bg-blue-500 px-4 py-2 text-xs font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400"
                  >
                    Copy invite code: {group.inviteCode}
                  </button>
                </div>
              ) : (
                <ul className="space-y-2">
                  {leaderboard.allTime.slice(0, 8).map((p, i) => (
                    <li
                      key={p.userId}
                      className={`flex items-center justify-between rounded-xl px-2 py-2 transition ${
                        p.userId === user.id ? "bg-violet-500/10" : ""
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={p.displayName} size="md" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 truncate font-semibold text-white">
                            {p.displayName}
                            {i === 0 && <span title="Group leader">👑</span>}
                            {p.userId === user.id && <span className="text-xs text-white/40">(you)</span>}
                          </div>
                          <div className="text-xs text-white/40">
                            {p.streak > 0 && <span className="mr-1.5">🔥 {p.streak}</span>}
                            <span className="tabular-nums">{p.allTime} pts</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-white/30 tabular-nums">#{p.rank}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Alliances */}
            <AllianceCard group={group} groupId={groupId} onEnable={async () => {
              await api.updateGroupSettings(groupId, user.id, { alliancesEnabled: true });
              const g = await api.getGroup(groupId);
              setGroup(g);
              toast("Alliances enabled!", { kind: "success" });
            }} />

            {/* Activity */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <h3 className="mb-3 text-xl font-extrabold tracking-tight text-white">Activity</h3>
              <ActivityFeed activity={activity} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DiffBadge({ diff }) {
  const cls = diff === "hard"
    ? "text-rose-300"
    : diff === "medium"
    ? "text-amber-300"
    : "text-emerald-300";
  return <span className={`capitalize ${cls}`}>{diff}</span>;
}

function StatBlock({ label, value, suffix, hint }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="text-xs uppercase tracking-wider text-white/40">{label}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <div className="text-3xl font-black tabular-nums text-white">{value}</div>
        {suffix && <div className="text-xl">{suffix}</div>}
      </div>
      <div className="mt-1 text-xs text-white/40">{hint}</div>
    </div>
  );
}

function ActivityFeed({ activity }) {
  if (!activity || activity.length === 0) {
    return <p className="text-sm text-white/40">No activity yet — be the first to play.</p>;
  }
  return (
    <ul className="space-y-2 text-sm">
      {activity.map((a) => {
        const correct = a.score > 0;
        const text = correct ? `scored ${a.score} on ${a.gameName}` : `tried ${a.gameName}`;
        return (
          <li key={a.id} className="flex items-center gap-3">
            <Avatar name={a.displayName} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-white/80">
                <b className="text-white">{a.displayName}</b>{" "}
                <span className="text-white/50">{text}</span>
              </div>
              <div className="text-[11px] text-white/30">{timeAgo(new Date(a.createdAt))}</div>
            </div>
            {correct && (
              <span className="rounded-md bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40 px-1.5 py-0.5 text-[10px] font-extrabold">
                +{a.score}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function timeAgo(d) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function AllianceCard({ group, groupId, onEnable }) {
  const [enabling, setEnabling] = useState(false);

  async function handleEnable() {
    setEnabling(true);
    try { await onEnable(); } finally { setEnabling(false); }
  }

  if (!group.alliancesEnabled) {
    return (
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 p-5 shadow-[0_8px_24px_-6px_rgba(79,70,229,0.45)]">
        <div className="flex items-center gap-3 mb-3">
          <div className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-white/20 text-2xl">⚔️</div>
          <div>
            <div className="font-extrabold text-white text-lg leading-tight">Alliances</div>
            <div className="text-xs text-white/75">Team up and dominate the leaderboard</div>
          </div>
        </div>
        <ul className="space-y-1.5 mb-4">
          {["Form sub-teams within your group", "Compete for the top alliance spot", "See team scores on the leaderboard"].map((t) => (
            <li key={t} className="flex items-center gap-2 text-xs text-white/90">
              <span className="text-white/60">✦</span> {t}
            </li>
          ))}
        </ul>
        <button
          onClick={handleEnable}
          disabled={enabling}
          className="w-full rounded-xl bg-white py-2.5 text-sm font-bold text-violet-700 transition hover:bg-white/90 active:scale-[0.98] disabled:opacity-60"
        >
          {enabling ? "Enabling…" : "Enable alliances →"}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold text-white">🤝 Alliances</h3>
        <Link to={`/group/${groupId}/alliances`} className="text-xs text-violet-300 font-semibold hover:text-violet-200 transition">
          View all →
        </Link>
      </div>
      <p className="text-xs text-white/50 mb-3">
        Form a team with friends and compete as a unit on the group leaderboard.
      </p>
      <Link
        to={`/group/${groupId}/alliances`}
        className="block w-full rounded-xl bg-violet-600 py-2.5 text-center text-sm font-bold text-white transition hover:bg-violet-500 active:scale-[0.98]"
      >
        Manage alliances
      </Link>
    </div>
  );
}
