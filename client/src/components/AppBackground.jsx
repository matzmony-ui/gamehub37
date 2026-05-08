// Shared soft-lavender backdrop for the Group Dashboard and other signed-in
// pages that need atmosphere without a dark hero. Lightweight enough to
// not hurt readability (all decorations `pointer-events-none` and at low
// opacity), with slow subtle animation so the page feels alive.
//
// Layers (back to front):
//   1. Animated lavender gradient base (slow drift via `animate-gradient-shift`)
//   2. Three atmospheric blur blobs with staggered `animate-pulse-glow`
//   3. Scattered 4-point sparkle stars
//   4. Floating game-related icons (🎮 🧩 🎯 🏆) on desktop — hidden below sm
//      to keep mobile uncluttered and readable

export default function AppBackground({ children, className = "" }) {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        {/* 1. Slow-drifting gradient base */}
        <div className="absolute inset-0 bg-[length:200%_200%] bg-gradient-to-br from-[#ecebff] via-[#eae6ff] to-[#e3dcff] animate-gradient-shift" />

        {/* 2. Soft color haze */}
        <div className="absolute -left-32 top-10 h-[28rem] w-[28rem] rounded-full bg-violet-300/35 blur-3xl animate-pulse-glow" />
        <div
          className="absolute -right-32 top-20 h-[32rem] w-[32rem] rounded-full bg-indigo-300/35 blur-3xl animate-pulse-glow"
          style={{ animationDelay: "1.4s" }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-64 w-[40rem] rounded-full bg-fuchsia-200/25 blur-3xl animate-pulse-glow"
          style={{ animationDelay: "2.8s" }}
        />

        {/* 3. Sparkle stars */}
        <Sparkle className="left-[8%]  top-[14%] text-violet-400/50" size={22} rotate={-8} delay="0.1s" />
        <Sparkle className="left-[24%] top-[10%] text-violet-400/40" size={14} rotate={12} delay="0.9s" />
        <Sparkle className="left-[40%] top-[32%] text-violet-400/45" size={18} rotate={-4} delay="1.6s" />
        <Sparkle className="right-[30%] top-[11%] text-amber-300/75" size={22} rotate={6}  delay="0.4s" />
        <Sparkle className="right-[14%] top-[15%] text-violet-400/50" size={20} rotate={-10} delay="2.1s" />
        <Sparkle className="right-[6%]  top-[26%] text-violet-400/40" size={16} rotate={8}  delay="1.2s" />
        <Sparkle className="left-[16%] top-[44%] text-violet-400/40" size={14} rotate={2}  delay="2.6s" />
        <Sparkle className="right-[18%] top-[40%] text-violet-400/45" size={18} rotate={-6} delay="0.6s" />

        {/* 4. Floating game icons — desktop only so mobile stays airy */}
        <div className="hidden sm:block">
          <span className="absolute left-[4%] top-[52%] text-3xl opacity-25 animate-float" style={{ animationDelay: "0.2s" }}>🎮</span>
          <span className="absolute right-[6%] top-[56%] text-3xl opacity-25 animate-float" style={{ animationDelay: "1.1s" }}>🧩</span>
          <span className="absolute left-[10%] bottom-[14%] text-2xl opacity-20 animate-float" style={{ animationDelay: "2s" }}>🎯</span>
          <span className="absolute right-[12%] bottom-[18%] text-3xl opacity-25 animate-float" style={{ animationDelay: "0.7s" }}>🏆</span>
          <span className="absolute left-[48%] bottom-[10%] text-2xl opacity-20 animate-float" style={{ animationDelay: "1.5s" }}>🔤</span>
        </div>
      </div>

      <div className={className}>{children}</div>
    </>
  );
}

function Sparkle({ className = "", size = 18, rotate = 0, delay = "0s" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`absolute animate-float ${className}`}
      style={{ transform: `rotate(${rotate}deg)`, animationDelay: delay }}
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
    </svg>
  );
}
