import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BackButton from "../components/BackButton.jsx";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import GameSelector, { MIN_GAMES } from "../components/GameSelector.jsx";
import { toast } from "../components/ui/Toast.jsx";

export default function GroupSettings() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const user = useSession();
  const [group, setGroup] = useState(null);
  const [selection, setSelection] = useState([]);
  const [dailyMode, setDailyMode] = useState("fixed");
  const [dailyPoolSize, setDailyPoolSize] = useState(5);
  const [alliancesEnabled, setAlliancesEnabled] = useState(false);
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api.getGroup(groupId).then((g) => {
      setGroup(g);
      setSelection(g.selectedGames || []);
      setDailyMode(g.dailyMode || "fixed");
      setDailyPoolSize(g.dailyPoolSize || 5);
      setAlliancesEnabled(!!g.alliancesEnabled);
    }).catch((e) => setErr(e.message));
  }, [groupId]);

  if (err) {
    return (
      <div className="min-h-screen bg-[#0a0515] text-white flex items-center justify-center p-6">
        <p className="text-rose-400 text-center">{err}</p>
      </div>
    );
  }
  if (!group) {
    return (
      <div className="min-h-screen bg-[#0a0515]">
        <div className="mx-auto max-w-lg px-4 pt-6 space-y-4">
          <div className="h-8 rounded-full bg-white/5 animate-pulse" />
          <div className="h-64 rounded-2xl bg-white/5 animate-pulse" />
        </div>
      </div>
    );
  }

  const isCreator = !group.createdByUserId || group.createdByUserId === user?.id;

  async function saveGames() {
    setBusy("games");
    setErr(null);
    try {
      await api.updateGroupGames(groupId, user.id, selection);
      toast("Games updated", { kind: "success" });
    } catch (e) { setErr(e.message); } finally { setBusy(null); }
  }

  async function saveSettings() {
    setBusy("settings");
    setErr(null);
    try {
      await api.updateGroupSettings(groupId, user.id, {
        dailyMode,
        dailyPoolSize,
        alliancesEnabled,
      });
      toast("Settings saved", { kind: "success" });
    } catch (e) { setErr(e.message); } finally { setBusy(null); }
  }

  async function doLeave() {
    setConfirmLeave(false);
    setBusy("leave");
    try {
      await api.leaveGroup(groupId, user.id);
      toast("You left the group", { kind: "success" });
      navigate("/", { replace: true });
    } catch (e) { setErr(e.message); setBusy(null); }
  }

  async function doDelete() {
    setConfirmDelete(false);
    setBusy("delete");
    try {
      await api.deleteGroup(groupId, user.id);
      toast("Group deleted", { kind: "success" });
      navigate("/", { replace: true });
    } catch (e) { setErr(e.message); setBusy(null); }
  }

  return (
    <div className="relative min-h-screen bg-[#0a0515] text-white pb-28">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-lg px-4 pt-5 pb-8 animate-fade-in space-y-5">
        <div>
          <BackButton to={`/group/${group.id}`} label={group.name} />
          <h1 className="text-3xl font-extrabold tracking-tight">Group settings</h1>
        </div>

        {/* Game selection */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">Games</h2>
              <p className="text-sm text-white/50">Which games your group plays.</p>
            </div>
          </div>
          {!isCreator && (
            <div className="mb-4 rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 text-sm text-amber-300">
              Only the group creator can change the games.
            </div>
          )}
          <fieldset disabled={!isCreator || busy === "games"}>
            <GameSelector value={selection} onChange={setSelection} />
          </fieldset>
          {isCreator && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={saveGames}
                disabled={busy === "games" || selection.length < MIN_GAMES}
                className="rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] transition hover:bg-blue-400 active:scale-[0.98] disabled:opacity-50"
              >
                {busy === "games" ? "Saving…" : "Save games"}
              </button>
            </div>
          )}
        </div>

        {/* Daily mode + Alliances */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">Daily mode</h2>
            <p className="mt-1 text-sm text-white/50">
              Use all selected games every day, or shuffle a subset each day.
            </p>
          </div>

          <fieldset disabled={!isCreator || busy === "settings"} className="space-y-2">
            <label className={`flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 transition ${
              dailyMode === "fixed" ? "bg-violet-500/10 ring-violet-500/30" : "bg-white/5 ring-white/10 hover:bg-white/10"
            }`}>
              <input
                type="radio" name="mode" value="fixed"
                checked={dailyMode === "fixed"}
                onChange={() => setDailyMode("fixed")}
                className="mt-1 accent-violet-500"
              />
              <div>
                <div className="font-semibold text-white">Fixed</div>
                <div className="text-xs text-white/50">Every day includes all selected games.</div>
              </div>
            </label>
            <label className={`flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 transition ${
              dailyMode === "random" ? "bg-violet-500/10 ring-violet-500/30" : "bg-white/5 ring-white/10 hover:bg-white/10"
            }`}>
              <input
                type="radio" name="mode" value="random"
                checked={dailyMode === "random"}
                onChange={() => setDailyMode("random")}
                className="mt-1 accent-violet-500"
              />
              <div className="flex-1">
                <div className="font-semibold text-white">Random daily subset</div>
                <div className="text-xs text-white/50">
                  Each day picks a different subset from your games (same for all members).
                </div>
                {dailyMode === "random" && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-white/60">Games per day:</span>
                    <input
                      type="number" min="1" max="20"
                      value={dailyPoolSize}
                      onChange={(e) => setDailyPoolSize(Number(e.target.value) || 1)}
                      className="w-20 rounded-lg bg-white/10 border border-white/20 px-2 py-1 text-sm tabular-nums text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                )}
              </div>
            </label>
          </fieldset>

          <div className="border-t border-white/10 pt-4">
            <h3 className="text-base font-bold flex items-center gap-2 text-white">
              🤝 Alliances
              <span className="rounded-md bg-white/10 text-white/60 ring-1 ring-white/20 px-1.5 py-0.5 text-[10px] font-bold">Optional</span>
            </h3>
            <p className="mt-1 text-sm text-white/50">
              Let members form sub-teams that compete against each other inside the group.
            </p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                disabled={!isCreator || busy === "settings"}
                checked={alliancesEnabled}
                onChange={(e) => setAlliancesEnabled(e.target.checked)}
                className="h-5 w-5 rounded border-white/30 accent-violet-500"
              />
              <span className="text-sm font-semibold text-white/80">Enable alliances in this group</span>
            </label>
          </div>

          {isCreator && (
            <div className="flex justify-end">
              <button
                onClick={saveSettings}
                disabled={busy === "settings"}
                className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-violet-500 active:scale-[0.98] disabled:opacity-50"
              >
                {busy === "settings" ? "Saving…" : "Save settings"}
              </button>
            </div>
          )}
        </div>

        {/* Danger zone */}
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 space-y-3">
          <h2 className="text-lg font-bold text-rose-400">Danger zone</h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-white/5 ring-1 ring-white/10 p-3 gap-3">
              <div>
                <div className="font-semibold text-white">Leave this group</div>
                <div className="text-xs text-white/50">You can rejoin later with the invite code.</div>
              </div>
              <button
                onClick={() => setConfirmLeave(true)}
                disabled={busy === "leave"}
                className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-white/70 transition hover:bg-white/15 disabled:opacity-50 shrink-0"
              >
                Leave
              </button>
            </div>
            {isCreator && (
              <div className="flex items-center justify-between rounded-xl bg-rose-500/10 ring-1 ring-rose-500/30 p-3 gap-3">
                <div>
                  <div className="font-semibold text-rose-300">Delete group</div>
                  <div className="text-xs text-white/50">Permanently removes the group, members, submissions, and alliances.</div>
                </div>
                <button
                  onClick={() => setConfirmDelete(true)}
                  disabled={busy === "delete"}
                  className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2 text-sm font-bold text-rose-300 transition hover:bg-rose-500/30 disabled:opacity-50 shrink-0"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {err && (
          <p className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">{err}</p>
        )}
      </div>

      <ConfirmDialog
        open={confirmLeave}
        title="Leave this group?"
        body={<>You'll lose access to the group's leaderboard. You can rejoin later with the invite code <b>{group.inviteCode}</b>.</>}
        confirmLabel="Leave" confirmVariant="danger"
        onConfirm={doLeave} onCancel={() => setConfirmLeave(false)}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete this group?"
        body={<>This <b>cannot be undone</b>. All members, submissions, and alliances will be removed.</>}
        confirmLabel="Delete forever" confirmVariant="danger"
        onConfirm={doDelete} onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
