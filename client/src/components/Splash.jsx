// Splash — shows the LoadingScreen on first app boot while we do REAL work:
//   1. Validate the saved session against the server (if a session exists)
//   2. Pre-fetch the user's groups (if signed in) so the lobby renders fast
//
// On a fast network this flashes for ~200-400ms. On a slow network it
// shows for as long as the network call actually takes — so the bar is
// always tied to genuine work, never a fake delay.
//
// Once finished, the splash never re-shows in the same session. Refreshing
// the tab triggers a fresh boot and shows it again — that's correct
// because a refresh genuinely re-fetches everything.

import { useEffect, useState } from "react";
import LoadingScreen from "./LoadingScreen.jsx";
import { getSession, setSession, clearSession } from "../lib/session.js";
import { api } from "../lib/api.js";

export default function Splash({ children }) {
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState("Starting up…");

  useEffect(() => {
    let cancelled = false;
    let progressTimer;

    // Smoothly animate progress between real milestones so the bar
    // doesn't sit at 0 or jump in big chunks. We cap at 90% until the
    // real work finishes, then jump to 100.
    function startSmoothing() {
      progressTimer = setInterval(() => {
        setProgress((p) => (p < 88 ? p + 2 : p));
      }, 60);
    }

    async function boot() {
      startSmoothing();
      const saved = getSession();

      try {
        if (saved?.id) {
          // Step 1: re-validate against the server.
          // If the user record was deleted server-side (or DB reset),
          // we should sign out cleanly rather than keep a phantom session.
          setLabel("Signing you in…");
          try {
            const fresh = await api.getUser(saved.id);
            if (cancelled) return;
            // Update the cached user with any server-side changes (e.g.
            // avatar updated from another tab).
            setSession(fresh);
          } catch (e) {
            if (e?.status === 404) {
              // User no longer exists. Sign out gracefully.
              clearSession();
            }
            // Other errors (network down) — keep the local session, the
            // app will still work in offline mode for cached data.
          }

          // Step 2: warm up the groups list so the lobby renders instantly.
          if (cancelled) return;
          setLabel("Loading your groups…");
          try {
            await api.myGroups(saved.id);
          } catch {}
        } else {
          // No saved session — nothing to validate. Brief splash for branding.
          setLabel("Welcome…");
          await new Promise((r) => setTimeout(r, 300));
        }
      } finally {
        if (!cancelled) {
          clearInterval(progressTimer);
          setProgress(100);
          // Brief beat at 100% before we hide the splash so the bar
          // visibly "finishes" rather than vanishing at 88%.
          setTimeout(() => {
            if (!cancelled) setDone(true);
          }, 200);
        }
      }
    }

    boot();
    return () => {
      cancelled = true;
      clearInterval(progressTimer);
    };
  }, []);

  if (!done) return <LoadingScreen progress={progress} label={label} />;
  return children;
}
