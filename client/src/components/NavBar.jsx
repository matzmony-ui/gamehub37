import { Link, useLocation, useNavigate, matchPath } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSession, clearSession } from "../lib/session.js";
import { soundEnabled, setSoundEnabled } from "../lib/sound.js";
import { api } from "../lib/api.js";
import Logo from "./Logo.jsx";
import ConfirmDialog from "./ui/ConfirmDialog.jsx";
import { toast } from "./ui/Toast.jsx";

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSession();
  const [snd, setSnd] = useState(soundEnabled());
  const [stats, setStats] = useState(null);
  const [confirmOut, setConfirmOut] = useState(false);

  const m = matchPath("/group/:groupId/*", location.pathname) || matchPath("/group/:groupId", location.pathname);
  const groupId = m?.params?.groupId;

  useEffect(() => {
    if (!user || !groupId) { setStats(null); return; }
    let stale = false;
    api.stats(user.id, groupId).catch(() => null).then((s) => {
      if (!stale) setStats(s);
    });
    return () => { stale = true; };
  }, [user?.id, groupId, location.pathname]);

  function toggleSound() { const next = !snd; setSoundEnabled(next); setSnd(next); }

  function doSignOut() {
    setConfirmOut(false);
    clearSession();
    setStats(null);
    toast("Signed out — see you tomorrow!", { kind: "success" });
    navigate("/", { replace: true });
  }

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#0a0515]/90 backdrop-blur-md border-b border-white/10">
        <div className="mx-auto max-w-5xl px-4 flex items-center justify-between gap-3 py-3">
          <Link to="/" className="flex items-center gap-2 flex-none group">
            <Logo className="h-9 w-9 transition-transform group-hover:scale-105" />
            <span className="hidden text-base font-bold tracking-tight text-white sm:inline">Daily Duel</span>
          </Link>

          <div className="flex items-center gap-2 ml-auto">
            {user && stats?.currentStreak > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 px-3 py-1.5 text-sm font-bold text-white">
                🔥 <span className="tabular-nums">{stats.currentStreak}</span>
              </span>
            )}
            <button
              className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sm transition hover:bg-white/20"
              onClick={toggleSound}
              title="Toggle sound"
              aria-label="Toggle sound"
            >
              {snd ? "🔊" : "🔇"}
            </button>
            {user && (
              <>
                <span className="hidden text-sm font-semibold text-white/80 sm:inline">{user.displayName}</span>
                <button
                  className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 ring-1 ring-white/10 transition hover:bg-white/15 hover:text-white"
                  onClick={() => setConfirmOut(true)}
                >
                  Sign out
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={confirmOut}
        title="Sign out?"
        body={user && <>You're signed in as <b>{user.displayName}</b>. You can sign back in any time.</>}
        confirmLabel="Sign out"
        confirmVariant="danger"
        onConfirm={doSignOut}
        onCancel={() => setConfirmOut(false)}
      />
    </>
  );
}
