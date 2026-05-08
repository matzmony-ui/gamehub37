// Avatar component — renders a colored tile/circle with the user's initials.
// Iteration 34: now supports a `preset` prop matching one of the avatar
// picker colors. Falls back to hashing the name if no preset.

// Preset id → tailwind gradient classes. These mirror AVATAR_PRESETS on the
// server so saved avatars round-trip correctly.
export const AVATAR_PRESETS = {
  violet:  "from-violet-500 to-purple-700",
  rose:    "from-rose-500 to-pink-700",
  emerald: "from-emerald-500 to-teal-700",
  amber:   "from-amber-500 to-orange-700",
  sky:     "from-sky-500 to-blue-700",
  fuchsia: "from-fuchsia-500 to-purple-600",
  teal:    "from-teal-500 to-cyan-700",
  indigo:  "from-indigo-500 to-blue-700",
  orange:  "from-orange-500 to-red-700",
  lime:    "from-lime-500 to-green-700",
  cyan:    "from-cyan-500 to-sky-700",
  pink:    "from-pink-500 to-fuchsia-700",
};

const PRESET_ORDER = Object.keys(AVATAR_PRESETS);

function colorFor(name) {
  if (!name) return "violet";
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return PRESET_ORDER[h % PRESET_ORDER.length];
}

function initials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const SIZES = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
  "2xl": "h-24 w-24 text-3xl",
  "3xl": "h-36 w-36 text-5xl",
};

// Shape: "circle" (default, used everywhere) or "square" (for the big sign-in tile).
export default function Avatar({
  name = "",
  preset,
  size = "md",
  shape = "circle",
  className = "",
  ring = false,
}) {
  const id = preset && AVATAR_PRESETS[preset] ? preset : colorFor(name);
  const grad = AVATAR_PRESETS[id];
  const shapeCls = shape === "square" ? "rounded-2xl" : "rounded-full";
  const ringCls = ring ? "ring-2 ring-white" : "";

  return (
    <span
      className={`inline-flex flex-none items-center justify-center font-bold text-white select-none
                  bg-gradient-to-br ${grad} ${SIZES[size]} ${shapeCls} ${ringCls} ${className}`}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
