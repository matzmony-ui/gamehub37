// AvatarPicker — modal dialog for choosing an avatar preset.
// Used on the sign-in page (before sign-up) and from Settings (post sign-in).
//
// Renders 12 gradient tiles in a 4-col grid. Tapping selects + closes;
// tapping outside cancels.

import { useEffect, useRef } from "react";
import Avatar, { AVATAR_PRESETS } from "./ui/Avatar.jsx";

export default function AvatarPicker({ name, current, onPick, onClose }) {
  const ref = useRef(null);

  // Click outside to close
  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose?.();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  // Escape to close
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") onClose?.(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const presets = Object.keys(AVATAR_PRESETS);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0820]/85 backdrop-blur-sm px-4 animate-fade-in">
      <div
        ref={ref}
        className="w-full max-w-sm rounded-3xl bg-gradient-to-br from-[#1a1240] to-[#10082a] ring-1 ring-violet-500/20 p-6 shadow-[0_30px_80px_-15px_rgba(15,23,42,0.6)] animate-scale-in"
      >
        <div className="mb-4">
          <h3 className="text-xl font-extrabold text-white tracking-tight">Pick an avatar</h3>
          <p className="text-sm text-white/60 mt-1">Choose a color tile — your initials will sit in the center.</p>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {presets.map((id) => {
            const isCurrent = id === current;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onPick?.(id)}
                aria-label={`Avatar ${id}`}
                className={`relative aspect-square rounded-2xl transition-all duration-150 active:scale-[0.95] ${
                  isCurrent ? "ring-2 ring-amber-400 ring-offset-2 ring-offset-[#10082a] scale-105" : "hover:scale-105"
                }`}
              >
                <Avatar
                  name={name || "?"}
                  preset={id}
                  size="2xl"
                  shape="square"
                  className="!h-full !w-full"
                />
                {isCurrent && (
                  <span className="absolute -right-1 -bottom-1 grid h-6 w-6 place-items-center rounded-full bg-amber-400 text-xs font-bold text-amber-900 ring-2 ring-[#10082a]">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
