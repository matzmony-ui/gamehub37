import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSession, clearSession, setSession } from "../lib/session.js";
import { soundEnabled, setSoundEnabled } from "../lib/sound.js";
import { api } from "../lib/api.js";
import { toast } from "../components/ui/Toast.jsx";
import BackButton from "../components/BackButton.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import AvatarPicker from "../components/AvatarPicker.jsx";

export default function Settings() {
  const user = useSession();
  const navigate = useNavigate();
  const [snd, setSnd] = useState(soundEnabled());
  const [showPicker, setShowPicker] = useState(false);

  function toggleSound() {
    const next = !snd;
    setSnd(next);
    setSoundEnabled(next);
  }

  async function changeAvatar(preset) {
    setShowPicker(false);
    if (!user || preset === user.avatar) return;
    try {
      const updated = await api.updateUser(user.id, { avatar: preset });
      setSession(updated);
      toast("Avatar updated", { kind: "success" });
    } catch (e) {
      toast(e.message || "Couldn't update avatar", { kind: "error" });
    }
  }

  function signOut() {
    clearSession();
    navigate("/", { replace: true });
  }

  if (!user) {
    navigate("/", { replace: true });
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515] text-white">
      {showPicker && (
        <AvatarPicker
          name={user.displayName || user.username}
          current={user.avatar}
          onPick={changeAvatar}
          onClose={() => setShowPicker(false)}
        />
      )}

      <div className="container-narrow section animate-fade-in">
        <div className="mb-4">
          <BackButton to="/" label="Lobby" className="text-white/70 hover:text-white hover:bg-white/10" />
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight mb-2">Settings</h1>
        <p className="text-sm text-white/60 mb-8">
          Manage your account and app preferences.
        </p>

        {/* Avatar */}
        <section className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-300 mb-3">
            Avatar
          </h2>
          <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-5 flex items-center gap-4">
            <Avatar
              name={user.displayName || user.username}
              preset={user.avatar}
              size="2xl"
              shape="square"
            />
            <div className="flex-1">
              <div className="font-bold">{user.displayName}</div>
              <div className="text-xs text-white/55">@{user.username}</div>
            </div>
            <button
              onClick={() => setShowPicker(true)}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-500 transition active:scale-[0.97]"
            >
              Change
            </button>
          </div>
        </section>

        {/* Account section */}
        <section className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-300 mb-3">
            Account
          </h2>
          <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 divide-y divide-white/10">
            <Row label="Username" value={`@${user.username}`} />
            <Row label="Display name" value={user.displayName} />
          </div>
        </section>

        {/* Preferences */}
        <section className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-300 mb-3">
            Preferences
          </h2>
          <div className="rounded-2xl bg-white/5 ring-1 ring-white/10 divide-y divide-white/10">
            <button
              onClick={toggleSound}
              className="flex w-full items-center justify-between px-4 py-3.5 transition hover:bg-white/5"
            >
              <span className="font-semibold">Sound effects</span>
              <span
                className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                  snd ? "bg-violet-600" : "bg-white/15"
                }`}
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white transition-transform ${
                    snd ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </section>

        {/* Danger zone */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-rose-300 mb-3">
            Account actions
          </h2>
          <button
            onClick={signOut}
            className="w-full rounded-2xl bg-rose-500/15 px-4 py-3.5 text-left font-semibold text-rose-300 ring-1 ring-rose-500/30 transition hover:bg-rose-500/25"
          >
            Sign out
          </button>
        </section>

        <p className="mt-8 text-center text-xs text-white/40">
          Daily Duel · play together
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <span className="text-sm text-white/60">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  );
}
