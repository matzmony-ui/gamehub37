import { mulberry32, defaultDailySeed, normText } from "./engine.js";

// Flag Fragments — iteration 31: 3 flags per round.
// Player guesses 3 flags in succession; total score is summed (max 100).

const FLAGS = [
  { country: "Japan", aliases: ["japan"], anchor: { x: 150, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="200" fill="#fff"/><circle cx="150" cy="100" r="60" fill="#bc002d"/></svg>` },
  { country: "France", aliases: ["france"], anchor: { x: 100, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="100" height="200" fill="#0055a4"/><rect x="100" y="0" width="100" height="200" fill="#fff"/><rect x="200" y="0" width="100" height="200" fill="#ef4135"/></svg>` },
  { country: "Germany", aliases: ["germany"], anchor: { x: 150, y: 66 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect y="0" width="300" height="66" fill="#000"/><rect y="66" width="300" height="67" fill="#dd0000"/><rect y="133" width="300" height="67" fill="#ffce00"/></svg>` },
  { country: "Italy", aliases: ["italy"], anchor: { x: 100, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect x="0" width="100" height="200" fill="#009246"/><rect x="100" width="100" height="200" fill="#fff"/><rect x="200" width="100" height="200" fill="#ce2b37"/></svg>` },
  { country: "Brazil", aliases: ["brazil"], anchor: { x: 150, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="200" fill="#009c3b"/><polygon points="150,30 270,100 150,170 30,100" fill="#ffdf00"/><circle cx="150" cy="100" r="35" fill="#002776"/></svg>` },
  { country: "Canada", aliases: ["canada"], anchor: { x: 150, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect width="75" height="200" fill="#ff0000"/><rect x="75" width="150" height="200" fill="#fff"/><rect x="225" width="75" height="200" fill="#ff0000"/><path d="M150 50 L158 80 L180 70 L170 95 L195 105 L170 115 L180 140 L158 128 L150 160 L142 128 L120 140 L130 115 L105 105 L130 95 L120 70 L142 80 Z" fill="#ff0000"/></svg>` },
  { country: "United Kingdom", aliases: ["united kingdom","uk","britain","great britain"], anchor: { x: 150, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="200" fill="#012169"/><path d="M0,0 L300,200 M300,0 L0,200" stroke="#fff" stroke-width="30"/><path d="M0,0 L300,200 M300,0 L0,200" stroke="#c8102e" stroke-width="12"/><rect x="130" width="40" height="200" fill="#fff"/><rect y="80" width="300" height="40" fill="#fff"/><rect x="140" width="20" height="200" fill="#c8102e"/><rect y="90" width="300" height="20" fill="#c8102e"/></svg>` },
  { country: "Sweden", aliases: ["sweden"], anchor: { x: 105, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="200" fill="#006aa7"/><rect x="90" width="30" height="200" fill="#fecc00"/><rect y="85" width="300" height="30" fill="#fecc00"/></svg>` },
  { country: "Greece", aliases: ["greece"], anchor: { x: 60, y: 55 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="200" fill="#fff"/><g fill="#0d5eaf"><rect y="0" width="300" height="22"/><rect y="45" width="300" height="22"/><rect y="89" width="300" height="22"/><rect y="133" width="300" height="22"/><rect y="178" width="300" height="22"/><rect x="0" y="0" width="120" height="112" fill="#0d5eaf"/><rect x="45" y="0" width="30" height="112" fill="#fff"/><rect x="0" y="41" width="120" height="30" fill="#fff"/></g></svg>` },
  { country: "South Korea", aliases: ["south korea","korea"], anchor: { x: 150, y: 100 },
    svg: `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="200" fill="#fff"/><circle cx="150" cy="100" r="40" fill="#cd2e3a"/><path d="M110 100 A20 20 0 0 1 150 100 A20 20 0 0 0 190 100" fill="#0047a0"/></svg>` },
];

function cropFor(rng, stage, anchor) {
  const size = stage === 0 ? 90 : stage === 1 ? 150 : 300;
  if (size >= 300) return { x: 0, y: 0, size: 300 };
  const margin = Math.min(20, Math.floor(size * 0.15));
  const minX = Math.max(0, anchor.x - size + margin);
  const maxX = Math.min(300 - size, anchor.x - margin);
  const minY = Math.max(0, anchor.y - size + margin);
  const maxY = Math.min(200 - size, anchor.y - margin);
  const spanX = Math.max(0, maxX - minX);
  const spanY = Math.max(0, maxY - minY);
  return {
    x: Math.floor(minX + rng() * (spanX + 1)),
    y: Math.floor(minY + rng() * (spanY + 1)),
    size,
  };
}

const COUNTRY_NAMES = [
  "Japan","France","Germany","Italy","Brazil","Canada","United Kingdom","Sweden",
  "Greece","South Korea","Spain","Portugal","Mexico","Argentina","Australia",
  "Netherlands","Norway","Denmark","Finland","Poland","Ireland","Switzerland",
  "Austria","Belgium","Turkey","Egypt","Morocco","Kenya","South Africa","Nigeria",
  "India","China","Thailand","Vietnam","Indonesia","New Zealand","United States",
  "Chile","Colombia","Peru",
];

const FLAGS_PER_ROUND = 3;

export const flagsGame = {
  id: "flag-fragments",
  name: "Flag Fragments",
  description: "Guess 3 countries from cropped fragments of their flags.",
  difficulty: "hard",
  maxScore: 100,
  stages: 3,
  flagsPerRound: FLAGS_PER_ROUND,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    const used = new Set();
    const picks = [];
    while (picks.length < FLAGS_PER_ROUND) {
      const idx = Math.floor(rng() * FLAGS.length);
      if (!used.has(idx)) {
        used.add(idx);
        const pick = FLAGS[idx];
        picks.push({
          country: pick.country,
          aliases: pick.aliases,
          svg: pick.svg,
          crops: [cropFor(rng, 0, pick.anchor), cropFor(rng, 1, pick.anchor), { x: 0, y: 0, size: 300 }],
        });
      }
    }
    return { flags: picks };
  },

  getPublicPuzzle(p) {
    return {
      flags: p.flags.map((f) => ({ svg: f.svg, crops: f.crops })),
      flagsPerRound: FLAGS_PER_ROUND,
      suggestions: COUNTRY_NAMES,
    };
  },

  validateAnswer(input, puzzle) {
    if (Array.isArray(input)) {
      return input.every((g, i) => {
        const flag = puzzle.flags[i];
        if (!flag) return false;
        const n = normText(g?.input || "");
        return flag.aliases.some((a) => normText(a) === n);
      });
    }
    return false;
  },

  getFeedback(input, puzzle) {
    // Reveal mode — return the answer for a specific flag.
    if (input && typeof input === "object" && input.reveal === true) {
      const flag = puzzle.flags[input.flagIndex];
      return { reveal: true, answer: flag?.country || "" };
    }
    // Per-flag feedback: { input, flagIndex }
    if (input && typeof input === "object" && typeof input.flagIndex === "number") {
      const flag = puzzle.flags[input.flagIndex];
      if (!flag) return { correct: false };
      const n = normText(input.input || "");
      return { correct: flag.aliases.some((a) => normText(a) === n) };
    }
    return { correct: false };
  },

  scoreAnswer(input, puzzle, ctx) {
    const guesses = Array.isArray(input) ? input : [];
    const perFlag = [33, 33, 34]; // sums to 100
    const stagePoints = [1.0, 0.6, 0.3];
    let total = 0;
    const breakdown = [];
    for (let i = 0; i < puzzle.flags.length; i++) {
      const flag = puzzle.flags[i];
      const g = guesses[i];
      const stage = Math.min(Math.max(0, g?.stage ?? 2), 2);
      const correct = g
        ? flag.aliases.some((a) => normText(a) === normText(g.input || ""))
        : false;
      const flagScore = correct ? Math.round(perFlag[i] * stagePoints[stage]) : 0;
      total += flagScore;
      breakdown.push({
        country: flag.country,
        guess: g?.input || "",
        correct,
        stage,
        score: flagScore,
      });
    }
    return {
      score: Math.min(100, total),
      correct: breakdown.every((b) => b.correct),
      accuracy: breakdown.filter((b) => b.correct).length / puzzle.flags.length,
      metadata: { breakdown, answer: puzzle.flags.map((f) => f.country).join(" · ") },
    };
  },
};
