import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { toast } from "../components/ui/Toast.jsx";

const COLOR_GRADIENTS = {
  rose:    "from-rose-500 to-pink-700",
  emerald: "from-emerald-500 to-teal-700",
  sky:     "from-sky-400 to-blue-600",
  amber:   "from-amber-400 to-orange-600",
  violet:  "from-violet-500 to-purple-700",
  pink:    "from-pink-400 to-rose-600",
  teal:    "from-teal-400 to-cyan-600",
  indigo:  "from-indigo-500 to-blue-700",
};

const COLORS = [
  { id: "rose",    bg: "bg-rose-500" },
  { id: "emerald", bg: "bg-emerald-500" },
  { id: "sky",     bg: "bg-sky-400" },
  { id: "amber",   bg: "bg-amber-400" },
  { id: "violet",  bg: "bg-violet-500" },
  { id: "pink",    bg: "bg-pink-400" },
  { id: "teal",    bg: "bg-teal-400" },
  { id: "indigo",  bg: "bg-indigo-500" },
];

function formatScore(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

function AllianceAvatar({ alliance, size = "md" }) {
  const gradient = COLOR_GRADIENTS[alliance.color] || "from-violet-500 to-blue-600";
  const sizeClass = {
    sm: "h-10 w-10 rounded-xl text-base",
    md: "h-14 w-14 rounded-xl text-xl",
    lg: "h-16 w-16 rounded-2xl text-2xl",
  }[size];
  return (
    <div
      className={`flex-none grid place-items-center bg-gradient-to-br ${gradient} ${sizeClass} ring-2 ring-white/20 shadow-lg`}
    >
      <span className="font-extrabold text-white">
        {(alliance.name || "?").charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

export default function Alliances() {
  const { groupId } = useParams();
  const user = useSession();
  const [group, setGroup] = useState(null);
  const [data, setData] = useState(null);
  const [lb, setLb] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("violet");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  async function refresh() {
    const [g, a, l] = await Promise.all([
      api.getGroup(groupId),
      api.listAlliances(groupId),
      api.leaderboard(groupId),
    ]);
    setGroup(g); setData(a); setLb(l);
  }

  useEffect(() => { refresh().catch((e) => setErr(e.message)); }, [groupId]);

  if (err) {
    return (
      <div className="min-h-screen bg-[#0a0515] text-white flex items-center justify-center p-6">
        <p className="text-rose-400 text-center">{err}</p>
      </div>
    );
  }

  if (!group || !data || !lb) {
    return (
      <div className="min-h-screen bg-[#0a0515]">
        <div className="mx-auto max-w-lg px-4 pt-6 space-y-4">
          <div className="h-10 rounded-full bg-white/5 animate-pulse" />
          <div className="h-48 rounded-2xl bg-white/5 animate-pulse" />
          <div className="h-32 rounded-2xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!data.alliancesEnabled) {
    return (
      <div className="min-h-screen bg-[#0a0515] text-white flex flex-col items-center justify-center p-6 gap-3">
        <p className="text-xl font-bold">Alliances are off</p>
        <p className="text-white/55 text-center text-sm">Enable alliances in Group Settings first.</p>
        <Link to={`/group/${groupId}`} className="text-blue-400 underline text-sm">
          Back to group
        </Link>
      </div>
    );
  }

  const myAlliance = data.alliances.find((a) => {
    const ids = a.memberIds || a.members?.map((m) => m.userId) || [];
    return ids.some((id) => String(id) === String(user.id));
  });

  const enrichedAlliances = lb.alliances && lb.alliances.length > 0
    ? lb.alliances
    : data.alliances.map((a) => ({ ...a, weekly: 0, allTime: 0, members: a.members }));

  const myEnriched = myAlliance
    ? (enrichedAlliances.find((a) => a.id === myAlliance.id) || myAlliance)
    : null;

  const myRank = myEnriched ? enrichedAlliances.indexOf(myEnriched) + 1 : null;

  async function create() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await api.createAlliance(groupId, user.id, name.trim(), color);
      toast(`Alliance "${name}" created`, { kind: "success" });
      setShowCreate(false);
      setName("");
      await refresh();
    } catch (e) { toast(e.message, { kind: "error" }); }
    finally { setBusy(false); }
  }

  async function join(allianceId) {
    if (myAlliance) {
      toast("Leave your current alliance first.", { kind: "error" });
      return;
    }
    setBusy(true);
    try {
      await api.joinAlliance(groupId, allianceId, user.id);
      toast("Joined alliance!", { kind: "success" });
      await refresh();
    } catch (e) { toast(e.message, { kind: "error" }); }
    finally { setBusy(false); }
  }

  async function leave() {
    setBusy(true);
    try {
      await api.leaveAlliance(groupId, user.id);
      toast("Left alliance", { kind: "success" });
      await refresh();
    } catch (e) { toast(e.message, { kind: "error" }); }
    finally { setBusy(false); }
  }

  return (
    <div className="relative min-h-screen bg-[#0a0515] text-white pb-28">
      {/* Background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute -right-20 top-2/3 h-64 w-64 rounded-full bg-blue-500/8 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-lg px-4 pt-5 pb-8 animate-fade-in">
        {/* Tab bar */}
        <div className="mb-6 flex gap-2">
          <Link
            to={`/group/${groupId}`}
            className="flex-1 rounded-full border border-white/15 bg-white/5 py-2.5 text-center text-sm font-bold text-white/60 transition-colors hover:text-white"
          >
            Overview
          </Link>
          <div className="flex-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 py-2.5 text-center text-sm font-bold text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.5)]">
            Alliances
          </div>
        </div>

        {/* Your Current Alliance */}
        {myEnriched && (
          <section className="mb-7">
            <h2 className="mb-3 text-xl font-extrabold">Your Current Alliance</h2>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
              <div className="flex items-center gap-4 p-5">
                <AllianceAvatar alliance={myEnriched} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-lg font-extrabold text-white">
                      {myEnriched.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
                      Active
                    </span>
                  </div>
                  {myRank && (
                    <p className="mt-0.5 text-sm text-white/50">Rank #{myRank} Global</p>
                  )}
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-2 border-t border-white/10">
                <div className="flex flex-col items-center py-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                    Members
                  </span>
                  <span className="mt-1 text-2xl font-extrabold tabular-nums">
                    {myEnriched.members?.length ?? 0}
                  </span>
                </div>
                <div className="flex flex-col items-center border-l border-white/10 py-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                    Weekly Score
                  </span>
                  <span className="mt-1 text-2xl font-extrabold tabular-nums">
                    {formatScore(myEnriched.weekly ?? 0)}
                  </span>
                </div>
              </div>

              <div className="px-5 pb-5 pt-1">
                <button
                  onClick={leave}
                  disabled={busy}
                  className="w-full rounded-xl border border-rose-400/30 bg-rose-500/10 py-2.5 text-sm font-bold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                >
                  Leave Alliance
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Discover / All Alliances */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">
              {myAlliance ? "All Alliances" : "Discover Alliances"}
            </h2>
            <button className="flex items-center gap-1.5 text-sm font-semibold text-white/50 transition-colors hover:text-white">
              Filter
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="8" y1="12" x2="16" y2="12" />
                <line x1="11" y1="18" x2="13" y2="18" />
              </svg>
            </button>
          </div>

          {enrichedAlliances.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center">
              <div className="mb-3 text-4xl">⚔️</div>
              <p className="font-bold text-white">No alliances yet</p>
              <p className="mt-1 text-sm text-white/50">
                Be the first to create one and recruit members.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {enrichedAlliances.map((a) => {
                const isMyAlliance = myAlliance?.id === a.id;
                return (
                  <div
                    key={a.id}
                    className={`overflow-hidden rounded-2xl border bg-white/[0.04] ${
                      isMyAlliance ? "border-violet-500/30" : "border-white/10"
                    }`}
                  >
                    <div className="flex items-center gap-3 p-4">
                      <AllianceAvatar alliance={a} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-white">{a.name}</p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-sm text-white/50">
                          <svg
                            viewBox="0 0 24 24"
                            className="h-3.5 w-3.5 flex-none"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                          </svg>
                          {a.members?.length ?? 0}/50 members
                        </div>
                      </div>
                    </div>

                    {!myAlliance ? (
                      <div className="px-4 pb-4">
                        <button
                          onClick={() => join(a.id)}
                          disabled={busy}
                          className="w-full rounded-xl bg-blue-500 py-3 text-sm font-extrabold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400 active:scale-[0.98] disabled:opacity-50"
                        >
                          Join Alliance
                        </button>
                      </div>
                    ) : isMyAlliance ? (
                      <div className="px-4 pb-4">
                        <div className="rounded-xl bg-violet-500/10 py-2.5 text-center text-sm font-bold text-violet-300 ring-1 ring-violet-500/20">
                          Your Alliance ✓
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          {/* Create new alliance */}
          {!myAlliance && (
            <div className="mt-4">
              {showCreate ? (
                <div className="space-y-4 rounded-2xl border border-white/15 bg-white/[0.04] p-5">
                  <h3 className="font-extrabold text-white">Create an Alliance</h3>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alliance name…"
                    maxLength={40}
                    autoFocus
                    className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 ring-1 ring-white/10 focus:ring-2 focus:ring-violet-400 transition"
                  />
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-white/40">
                      Color
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setColor(c.id)}
                          className={`h-8 w-8 rounded-full ${c.bg} ring-2 transition-all ${
                            color === c.id ? "scale-110 ring-white" : "ring-transparent"
                          }`}
                          aria-label={c.id}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowCreate(false)}
                      className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-bold text-white/60 transition hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={create}
                      disabled={busy || !name.trim()}
                      className="flex-1 rounded-xl bg-violet-600 py-2.5 text-sm font-bold text-white transition hover:bg-violet-500 disabled:opacity-50"
                    >
                      Create
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowCreate(true)}
                  className="w-full rounded-2xl border border-dashed border-white/20 py-4 text-sm font-bold text-white/40 transition hover:border-white/40 hover:text-white/70"
                >
                  + Create New Alliance
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
