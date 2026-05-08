/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
      },
      // Semantic palette layered on top of Tailwind defaults so existing classes still work.
      colors: {
        ink: {
          DEFAULT: "#0b1220",
          soft: "#1f2937",
        },
        primary: {
          50: "#eef2ff",
          100: "#e0e7ff",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          900: "#312e81",
        },
        success: {
          50: "#ecfdf5",
          100: "#d1fae5",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
        },
        danger: {
          50: "#fef2f2",
          100: "#fee2e2",
          500: "#ef4444",
          600: "#dc2626",
        },
        warn: {
          50: "#fffbeb",
          100: "#fef3c7",
          500: "#f59e0b",
          600: "#d97706",
        },
      },
      boxShadow: {
        // Iteration 17: more layered, softer shadows for a premium feel.
        // `soft` = resting card; `lift` = hover/interactive; `glow` = focus ring.
        soft: "0 1px 2px rgba(15,23,42,0.03), 0 2px 8px -2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(15,23,42,0.10)",
        lift: "0 2px 4px -1px rgba(15,23,42,0.04), 0 8px 20px -4px rgba(15,23,42,0.08), 0 20px 40px -12px rgba(15,23,42,0.14)",
        glow: "0 0 0 4px rgba(139,92,246,0.18)",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.06)" },
          "100%": { transform: "scale(1)" },
        },
        "scale-in": {
          from: { opacity: 0, transform: "scale(0.96)" },
          to: { opacity: 1, transform: "scale(1)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-6px)" },
          "75%": { transform: "translateX(6px)" },
        },
        fadeIn: {
          from: { opacity: 0, transform: "translateY(6px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        confetti: {
          "0%": { transform: "translateY(0) rotate(0deg)", opacity: 1 },
          "100%": { transform: "translateY(220px) rotate(720deg)", opacity: 0 },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        // --- sign-in page decorations ---
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%":      { transform: "translateY(-14px) rotate(2deg)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.35", transform: "scale(1)" },
          "50%":      { opacity: "0.6",  transform: "scale(1.08)" },
        },
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%":      { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        pop: "pop 240ms ease-out",
        "scale-in": "scale-in 220ms ease-out",
        shake: "shake 360ms ease-in-out",
        "fade-in": "fadeIn 260ms ease-out",
        confetti: "confetti 1100ms ease-out forwards",
        shimmer: "shimmer 1.6s linear infinite",
        float: "float 5s ease-in-out infinite",
        "pulse-glow": "pulse-glow 4.5s ease-in-out infinite",
        "gradient-shift": "gradient-shift 12s ease infinite",
      },
    },
  },
  plugins: [],
};
