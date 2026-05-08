import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useSession, setSession } from "../lib/session.js";
import { toast } from "../components/ui/Toast.jsx";
import OnboardingCarousel, { ONBOARDING_KEY } from "../components/OnboardingCarousel.jsx";
import Avatar, { AVATAR_PRESETS } from "../components/ui/Avatar.jsx";
import AvatarPicker from "../components/AvatarPicker.jsx";

// Layout follows the 7-section structure from the design spec:
//   1. NavBar (rendered globally, not here)
//   2. Hero section (purple→blue gradient, full bleed)
//   3. Hero content (badge, title, subtitle — centered)
//   4. Center visual (trophy + side characters)
//   5. Leaderboard card (right, tilted, desktop only)
//   6. Sign-in card (overlaps the hero, pulled up with -mt)
//   7. Bottom feature row (3 columns on white)
export default function Home() {
  const navigate = useNavigate();
  const user = useSession();
  const [username, setUsername] = useState("");
  const [groups, setGroups] = useState([]);
  const [progression, setProgression] = useState(null);
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  // Avatar preset chosen on the sign-in screen — saved with the new user record.
  // Defaults to a deterministic-from-name color if user never opens the picker.
  const [chosenAvatar, setChosenAvatar] = useState(null);
  const usernameRef = useRef(null);

  useEffect(() => {
    if (!user) {
      requestAnimationFrame(() => usernameRef.current?.focus());
      return;
    }
    api.myGroups(user.id).then(setGroups).catch(() => {});
    api.progression(user.id).then(setProgression).catch(() => {});
  }, [user]);

  // Scroll to top whenever the user state transitions (sign-in or sign-out).
  // Home.jsx renders two completely different views (signed-out hero vs.
  // signed-in dashboard) at the same URL `/`. Because the URL doesn't change,
  // the global PageTransition scroll-to-top doesn't fire. We do it here.
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [!!user]);

  async function signIn(e) {
    e.preventDefault();
    setErr(null);
    if (!username.trim()) return;
    setBusy("signin");
    try {
      const u = await api.createUser(username.trim(), username.trim(), chosenAvatar || undefined);
      setSession(u);
      toast(`Welcome, ${u.displayName}!`, { kind: "success" });
      // Show the game tour to first-timers. localStorage persists between sessions
      // so returning users never see it again.
      if (!localStorage.getItem(ONBOARDING_KEY)) {
        setShowOnboarding(true);
      }
    } catch (e) {
      setErr(e.message || "Couldn't sign in. Try a different username.");
    } finally {
      setBusy(null);
    }
  }

  // ================= NOT SIGNED IN — STITCH SIGN-IN DESIGN =================
  // Iteration 34: rewritten to match the Stitch sign-in mock.
  // Layout (top → bottom on a single full-screen dark card):
  //   - Centered "Daily Duel" title with violet glow
  //   - Subtitle: "Forging a new legend"
  //   - Glass card containing:
  //       avatar tile (square, gradient, with edit pill) →
  //       "Customize Avatar" pill button →
  //       "PLAYER NAME" label + input →
  //       "Continue →" gradient button
  //
  // The avatar tile uses the player's typed name to derive initials. Picking
  // an avatar before sign-up sets the preset that will be saved alongside the
  // user record on submission.
  if (!user) {
    return (
      <SignInScreen
        username={username}
        setUsername={setUsername}
        avatarPreset={chosenAvatar}
        onPickAvatar={(preset) => setChosenAvatar(preset)}
        onSubmit={signIn}
        busy={busy}
        err={err}
        usernameRef={usernameRef}
      />
    );
  }

  // ================= SIGNED IN — STITCH LOBBY DESIGN =================
  // Iteration 33: rewritten to match the Stitch lobby mock.
  // Layout (top → bottom):
  //   - Header bar: avatar + "Daily Duel" wordmark
  //   - Current Rank card with XP progress bar
  //   - 4-tile action grid: big featured Create Group + Join Group + Settings
  //   - Your Groups list with status pill
  //   - BottomNav handles mobile nav (separate component)
  const lvl = progression?.level;
  const myInitial = (user.displayName || user.username || "?").charAt(0).toUpperCase();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0515] text-white pb-24">
      {showOnboarding && (
        <OnboardingCarousel onDone={() => setShowOnboarding(false)} />
      )}

      {/* Layered dark gradient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute -left-24 top-32 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="container-narrow px-4 pt-5 animate-fade-in">
        {/* ---- Header ---- */}
        <header className="flex items-center gap-3 mb-6">
          <div className="relative">
            <Avatar
              name={user.displayName || user.username}
              preset={user.avatar}
              size="lg"
              shape="circle"
              className="ring-2 ring-violet-400/40 shadow-[0_0_20px_-2px_rgba(167,139,250,0.6)]"
            />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
            Daily Duel
          </h1>
        </header>

        {/* ---- Current Rank card ---- */}
        <RankCard progression={progression} />

        {/* ---- 4-tile action grid ---- */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          {/* Big featured "Create Group" tile, spans 2 rows */}
          <button
            onClick={() => navigate("/create-group")}
            className="row-span-2 group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 p-6 text-left shadow-[0_8px_32px_-8px_rgba(59,130,246,0.7)] ring-1 ring-blue-400/30 transition-all hover:-translate-y-1 hover:shadow-[0_12px_36px_-8px_rgba(59,130,246,0.85)] active:scale-[0.98]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent" />
            <div className="relative flex h-full flex-col items-center justify-center gap-3">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-white/20 ring-2 ring-white/30">
                <svg viewBox="0 0 24 24" className="h-7 w-7 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 5 V19 M5 12 H19" />
                </svg>
              </div>
              <div className="text-base font-extrabold text-white">Create Group</div>
            </div>
          </button>

          {/* Join Group tile */}
          <ActionTile
            label="Join Group"
            onClick={() => navigate("/join-group")}
            icon={
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M19 8v6 M22 11h-6" />
              </svg>
            }
          />

          {/* Settings tile */}
          <ActionTile
            label="Settings"
            onClick={() => navigate("/settings")}
            icon={
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/85" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            }
          />
        </div>

        {/* ---- Your Groups ---- */}
        <h2 className="mt-8 mb-4 text-3xl font-extrabold tracking-tight text-violet-200">
          Your Groups
        </h2>

        {groups.length === 0 ? (
          <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6 text-center text-sm text-white/60">
            No groups yet — create or join one above.
          </div>
        ) : (
          <ul className="space-y-3">
            {groups.map((g, i) => (
              <li key={g.id}>
                <button
                  onClick={() => navigate(`/group/${g.id}`)}
                  className="group relative w-full overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-3.5 text-left transition-all hover:bg-white/10 hover:-translate-y-0.5 active:scale-[0.99]"
                >
                  {/* Active accent on first group */}
                  {i === 0 && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-gradient-to-b from-violet-400 to-fuchsia-500" />
                  )}
                  <div className="flex items-center gap-3">
                    <GroupAvatar group={g} />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-white truncate">{g.name}</div>
                      <div className="flex items-center gap-1.5 text-xs text-white/55">
                        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor" aria-hidden>
                          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-6 1.8-6 4v2h12v-2c0-2.2-2.7-4-6-4z" />
                        </svg>
                        <span>{g.memberCount} Members</span>
                      </div>
                    </div>
                    <GroupStatusPill group={g} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ---------- Sign-in screen ----------

// Stitch sign-in design (iteration 34): centered glass card with avatar tile,
// name input, and Continue button.
function SignInScreen({ username, setUsername, avatarPreset, onPickAvatar, onSubmit, busy, err, usernameRef }) {
  const [showPicker, setShowPicker] = useState(false);
  const previewName = username.trim() || "?";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0515] text-white">
      {/* Layered violet→dark gradient — matches Stitch */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#2a1854] via-[#1a0d2e] to-[#0a0515]" />
        <div className="absolute left-1/2 top-1/4 h-72 w-72 -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />
      </div>

      {/* Modal picker */}
      {showPicker && (
        <AvatarPicker
          name={previewName}
          current={avatarPreset}
          onPick={(p) => { onPickAvatar(p); setShowPicker(false); }}
          onClose={() => setShowPicker(false)}
        />
      )}

      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center px-6 py-10 animate-fade-in">
        {/* Title block */}
        <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_0_30px_rgba(167,139,250,0.5)] sm:text-5xl">
          Daily Duel
        </h1>
        <p className="mt-2 text-base text-white/70">Forging a new legend</p>

        {/* Glass card */}
        <form
          onSubmit={onSubmit}
          className="mt-8 w-full rounded-3xl bg-white/[0.04] ring-1 ring-white/10 p-6 backdrop-blur-sm shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)]"
        >
          {/* Avatar tile + edit pill */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setShowPicker(true)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setShowPicker(true); }}
                className="cursor-pointer transition-transform active:scale-95"
              >
                <Avatar
                  name={previewName}
                  preset={avatarPreset}
                  size="3xl"
                  shape="square"
                  className="shadow-[0_8px_24px_-4px_rgba(0,0,0,0.6)]"
                />
              </div>
              {/* Yellow edit pill — Stitch detail */}
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                aria-label="Customize avatar"
                className="absolute -bottom-1 -right-1 grid h-10 w-10 place-items-center rounded-full bg-amber-400 ring-4 ring-[#0a0515] shadow-[0_4px_16px_-2px_rgba(251,191,36,0.6)] transition-all hover:scale-110 active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-amber-900" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </button>
            </div>

            {/* Customize button */}
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 ring-1 ring-white/10 text-sm font-bold text-violet-200 transition hover:bg-white/10 active:scale-[0.98]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
                <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
                <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
                <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" />
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.273-.297-.453-.687-.453-1.125 0-.937.748-1.688 1.687-1.688h1.997c3.094 0 5.558-2.464 5.558-5.558C22 6.5 17.5 2 12 2z" />
              </svg>
              Customize Avatar
            </button>
          </div>

          {/* Name input */}
          <div className="mt-6">
            <label className="block text-xs font-bold uppercase tracking-widest text-white/60 mb-2">
              Player name
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 grid w-11 place-items-center text-white/40">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21v-1a8 8 0 0 1 16 0v1" />
                </svg>
              </span>
              <input
                ref={usernameRef}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your legend's name"
                autoComplete="username"
                className="w-full rounded-xl bg-white/5 ring-1 ring-white/10 pl-11 pr-4 py-3 text-base text-white placeholder:text-white/40 outline-none transition focus:bg-white/10 focus:ring-2 focus:ring-violet-400"
                disabled={busy === "signin"}
              />
            </div>
          </div>

          {/* Error */}
          {err && (
            <p className="mt-3 rounded-lg bg-rose-500/15 px-3 py-2 text-sm text-rose-300 ring-1 ring-rose-500/30">
              {err}
            </p>
          )}

          {/* Continue button */}
          <button
            type="submit"
            disabled={busy === "signin" || !username.trim()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-blue-400 to-blue-300 py-4 text-base font-extrabold text-blue-900 shadow-[0_8px_28px_-6px_rgba(59,130,246,0.6)] transition-all hover:shadow-[0_12px_36px_-6px_rgba(59,130,246,0.8)] hover:-translate-y-0.5 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === "signin" ? "Signing in…" : "Continue"}
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14 M13 5l7 7-7 7" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

// ---------- Lobby helpers ----------

// Simple action tile (used for Join Group and Settings)
function ActionTile({ label, onClick, icon }) {
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 px-4 py-5 text-left transition-all hover:bg-white/10 hover:-translate-y-0.5 active:scale-[0.97]"
    >
      <div className="flex items-center gap-2.5">
        {icon}
        <span className="text-sm font-bold text-white">{label}</span>
      </div>
    </button>
  );
}

// Current Rank progress card
function RankCard({ progression }) {
  if (!progression) {
    return (
      <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-5">
        <div className="skel h-5 w-32 mb-2 bg-white/10" />
        <div className="skel h-7 w-48 bg-white/10" />
      </div>
    );
  }
  const lvl = progression.level || {};
  // Width of the progress bar (xpIntoLevel / span)
  const span = (lvl.xpIntoLevel ?? 0) + (lvl.xpToNext ?? 0);
  const pct = span > 0 ? Math.round(((lvl.xpIntoLevel ?? 0) / span) * 100) : 100;
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#1a1240] to-[#10082a] ring-1 ring-violet-500/20 px-5 py-4 shadow-[0_8px_24px_-8px_rgba(124,58,237,0.4)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-violet-400">
            Current Rank
          </div>
          <div className="mt-1 text-2xl font-extrabold tracking-tight">
            {lvl.name || "Rookie"}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-bold text-white/70">Level {lvl.level ?? 1}</div>
          <div className="mt-1.5 h-1.5 w-32 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Group avatar — gradient block with first letter
function GroupAvatar({ group }) {
  const colors = [
    "from-emerald-500 to-teal-700",
    "from-violet-500 to-purple-700",
    "from-rose-500 to-pink-700",
    "from-amber-500 to-orange-700",
    "from-sky-500 to-blue-700",
  ];
  const color = colors[(group.name?.charCodeAt(0) ?? 0) % colors.length];
  return (
    <div className={`grid h-12 w-12 flex-none place-items-center rounded-xl bg-gradient-to-br ${color} ring-1 ring-white/15 shadow-md`}>
      <span className="text-lg font-extrabold text-white">
        {(group.name || "?").charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

// Status pill — "Active" / "Waiting"
function GroupStatusPill({ group }) {
  // We don't have a real "in match" / "waiting" status, so derive from member count.
  // Group with >1 member = Active; otherwise = Waiting.
  const isActive = (group.memberCount ?? 1) > 1;
  if (isActive) {
    return (
      <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300 ring-1 ring-blue-400/30">
        Active
      </span>
    );
  }
  return (
    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/60">
      Waiting
    </span>
  );
}
