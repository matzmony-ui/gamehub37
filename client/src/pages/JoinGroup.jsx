import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { toast } from "../components/ui/Toast.jsx";

export default function JoinGroup() {
  const navigate = useNavigate();
  const user = useSession();
  const [rawCode, setRawCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const display =
    rawCode.length > 3 ? rawCode.slice(0, 3) + "-" + rawCode.slice(3) : rawCode;

  function handleInput(e) {
    const val = e.target.value
      .replace(/[^A-Z0-9]/gi, "")
      .toUpperCase()
      .slice(0, 6);
    setRawCode(val);
    setErr(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (rawCode.length < 6 || busy) return;
    setBusy(true);
    setErr(null);
    try {
      const g = await api.joinGroup(rawCode, user.id);
      toast(`Joined "${g.name}"`, { kind: "success" });
      navigate(`/group/${g.id}`);
    } catch (e) {
      if (e.status === 404) setErr("Code not found. Please double-check and try again.");
      else setErr(e.message || "Couldn't join. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const hasError = !!err;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0a0515] text-white">
      {/* Layered background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0d2e] via-[#0f0820] to-[#0a0515]" />
        <div className="absolute left-1/2 top-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="absolute -right-24 top-1/2 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-sm flex-col px-5 py-6 animate-fade-in">
        {/* Back to Hub */}
        <Link
          to="/"
          className="flex w-fit items-center gap-1.5 text-sm font-bold text-white/70 transition-colors hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M19 12H5 M12 19l-7-7 7-7" />
          </svg>
          Back to Hub
        </Link>

        {/* Centered card */}
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full rounded-3xl bg-white/[0.05] ring-1 ring-white/10 backdrop-blur-md p-7 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
            {/* Icon */}
            <div className="mb-5 flex justify-center">
              <div className="relative">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_8px_24px_-4px_rgba(99,102,241,0.6)]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-8 w-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M19 8v6 M22 11h-6" />
                  </svg>
                </div>
                {/* Cyan glow ring */}
                <div className="absolute inset-0 rounded-2xl ring-2 ring-cyan-400/40 blur-sm" />
              </div>
            </div>

            {/* Title & subtitle */}
            <h1 className="mb-2 text-center text-2xl font-extrabold text-white">
              Join a Group
            </h1>
            <p className="mb-7 text-center text-sm leading-relaxed text-white/55">
              Enter the 6-character invite code provided by your party leader to
              jump into the action.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error label */}
              {hasError && (
                <div className="flex items-center gap-1.5 text-sm font-bold text-orange-400">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 flex-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4 M12 16h.01" />
                  </svg>
                  Invalid Code
                </div>
              )}

              {/* Code input */}
              <div
                className={`rounded-2xl border-2 bg-white/5 transition-colors ${
                  hasError ? "border-orange-400/80" : "border-white/15"
                }`}
              >
                <input
                  value={display}
                  onChange={handleInput}
                  maxLength={7}
                  placeholder="- - -"
                  spellCheck={false}
                  autoCapitalize="characters"
                  disabled={busy}
                  className={`w-full bg-transparent px-4 py-4 text-center font-mono text-4xl font-bold tracking-[0.2em] outline-none placeholder:text-white/20 disabled:opacity-60 ${
                    hasError ? "text-orange-400" : "text-white"
                  }`}
                />
              </div>

              {/* Error message */}
              {hasError && (
                <p className="text-center text-sm leading-snug text-orange-400">
                  {err}
                </p>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={rawCode.length < 6 || busy}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-500 py-4 text-base font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.6)] transition-all hover:-translate-y-0.5 hover:bg-blue-400 hover:shadow-[0_12px_32px_-6px_rgba(59,130,246,0.8)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  "Joining…"
                ) : (
                  <>
                    Join Quest
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <path d="M5 12h14 M13 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            {/* Help link */}
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  toast(
                    "Ask your group leader to share the invite code from the group settings page.",
                    { kind: "info" }
                  )
                }
                className="flex items-center gap-1.5 text-xs text-white/40 transition-colors hover:text-white/70"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3 M12 17h.01" />
                </svg>
                Where do I find my code?
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
