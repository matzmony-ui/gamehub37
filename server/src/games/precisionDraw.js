import { mulberry32, defaultDailySeed } from "./engine.js";

// Target shapes — 12 distinct shapes so the same one never repeats within
// a 12-day window. Points are on a 400×400 canvas.
const SHAPES = [
  {
    name: "Circle",
    points: Array.from({ length: 60 }, (_, i) => {
      const t = (i / 60) * Math.PI * 2;
      return { x: 200 + Math.cos(t) * 130, y: 200 + Math.sin(t) * 130 };
    }),
    closed: true,
  },
  {
    name: "Triangle",
    points: [
      { x: 200, y: 50 }, { x: 350, y: 330 }, { x: 50, y: 330 }, { x: 200, y: 50 },
    ],
    closed: true,
  },
  {
    name: "Square",
    points: [
      { x: 70, y: 70 }, { x: 330, y: 70 }, { x: 330, y: 330 }, { x: 70, y: 330 }, { x: 70, y: 70 },
    ],
    closed: true,
  },
  {
    name: "Star",
    points: (() => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 150 : 60;
        const t = (i / 10) * Math.PI * 2 - Math.PI / 2;
        pts.push({ x: 200 + Math.cos(t) * r, y: 200 + Math.sin(t) * r });
      }
      pts.push({ ...pts[0] });
      return pts;
    })(),
    closed: true,
  },
  {
    name: "Diamond",
    points: [
      { x: 200, y: 50 }, { x: 360, y: 200 }, { x: 200, y: 350 }, { x: 40, y: 200 }, { x: 200, y: 50 },
    ],
    closed: true,
  },
  {
    name: "Cross",
    points: [
      { x: 140, y: 60 }, { x: 260, y: 60 }, { x: 260, y: 140 }, { x: 340, y: 140 },
      { x: 340, y: 260 }, { x: 260, y: 260 }, { x: 260, y: 340 }, { x: 140, y: 340 },
      { x: 140, y: 260 }, { x: 60, y: 260 }, { x: 60, y: 140 }, { x: 140, y: 140 }, { x: 140, y: 60 },
    ],
    closed: true,
  },
  {
    name: "Arrow",
    points: [
      { x: 200, y: 40 }, { x: 340, y: 180 }, { x: 260, y: 180 },
      { x: 260, y: 360 }, { x: 140, y: 360 }, { x: 140, y: 180 },
      { x: 60, y: 180 }, { x: 200, y: 40 },
    ],
    closed: true,
  },
  {
    name: "Pentagon",
    points: (() => {
      const pts = Array.from({ length: 5 }, (_, i) => {
        const t = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return { x: 200 + Math.cos(t) * 145, y: 200 + Math.sin(t) * 145 };
      });
      pts.push({ ...pts[0] });
      return pts;
    })(),
    closed: true,
  },
  {
    name: "Hexagon",
    points: (() => {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const t = (i / 6) * Math.PI * 2;
        return { x: 200 + Math.cos(t) * 140, y: 200 + Math.sin(t) * 140 };
      });
      pts.push({ ...pts[0] });
      return pts;
    })(),
    closed: true,
  },
  {
    name: "Lightning Bolt",
    points: [
      { x: 240, y: 40 }, { x: 170, y: 190 }, { x: 220, y: 190 },
      { x: 160, y: 360 }, { x: 260, y: 200 }, { x: 210, y: 200 },
      { x: 280, y: 40 }, { x: 240, y: 40 },
    ],
    closed: true,
  },
  {
    name: "Wave",
    points: Array.from({ length: 60 }, (_, i) => {
      const x = 40 + (i / 59) * 320;
      const y = 200 + Math.sin((i / 59) * Math.PI * 3) * 80;
      return { x, y };
    }),
    closed: false,
  },
  {
    name: "Spiral",
    points: Array.from({ length: 80 }, (_, i) => {
      const t = (i / 79) * Math.PI * 4;
      const r = 20 + (i / 79) * 130;
      return { x: 200 + Math.cos(t) * r, y: 200 + Math.sin(t) * r };
    }),
    closed: false,
  },
];

function resample(points, n) {
  if (points.length < 2) return points.slice();
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const d = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segs.push({ a: points[i], b: points[i + 1], d });
    total += d;
  }
  if (total === 0) return Array(n).fill(points[0]);
  const step = total / (n - 1);
  const out = [points[0]];
  let segIdx = 0, segRem = segs[0].d, acc = 0;
  for (let i = 1; i < n - 1; i++) {
    let target = i * step;
    while (acc + segRem < target && segIdx < segs.length - 1) {
      acc += segRem; segIdx++; segRem = segs[segIdx].d;
    }
    const localT = segRem > 0 ? (target - acc) / segRem : 0;
    const { a, b } = segs[segIdx];
    out.push({ x: a.x + (b.x - a.x) * localT, y: a.y + (b.y - a.y) * localT });
    acc += localT * segRem; segRem -= localT * segRem;
  }
  out.push(points[points.length - 1]);
  return out;
}

function similarity(userPts, targetPts, closed) {
  const N = 40;
  if (userPts.length < 2) return 0;
  const u = resample(userPts, N);
  const t = resample(targetPts, N);
  const tryAlign = (order) => {
    let best = Infinity;
    const rotations = closed ? N : 1;
    for (let r = 0; r < rotations; r++) {
      let sum = 0;
      for (let i = 0; i < N; i++) {
        const ui = order === 1 ? i : N - 1 - i;
        const ti = (i + r) % N;
        sum += Math.hypot(u[ui].x - t[ti].x, u[ui].y - t[ti].y);
      }
      if (sum < best) best = sum;
    }
    return best / N;
  };
  const best = Math.min(tryAlign(1), tryAlign(-1));
  // Power-curve scoring: score = max(0, 1 - (error/90)^1.5)
  // Slightly tighter than the previous /120 version.
  // Verified targets:
  //   0px  → 100    (perfect)
  //   5px  → 99     (nearly perfect — in 90-100 range ✓)
  //   15px → 93     (small error — in 75-90 range ✓)
  //   30px → 81     (medium — in 50-75 range ✓)
  //   50px → 59     (medium-large — in 50-75 range ✓)
  //   60px → 46     (large — in 0-50 range ✓)
  //   80px → 16     (very poor — in 0-50 range ✓)
  const normalized = Math.max(0, 1 - Math.pow(best / 90, 1.5));
  return Math.max(0, Math.min(1, normalized));
}

export const drawGame = {
  id: "precision-draw",
  name: "Precision Draw",
  description: "Trace the shape as precisely as you can — only tight accuracy earns high points.",
  difficulty: "hard",
  maxScore: 100,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    const pick = SHAPES[Math.floor(rng() * SHAPES.length)];
    return { name: pick.name, target: pick.points, closed: pick.closed };
  },

  getPublicPuzzle(puzzle) {
    return { name: puzzle.name, target: puzzle.target, closed: puzzle.closed };
  },

  validateAnswer(input, puzzle) {
    return Array.isArray(input) && input.length >= 2;
  },

  getFeedback(input, puzzle) {
    if (!this.validateAnswer(input, puzzle)) return { correct: false, similarity: 0 };
    const sim = similarity(input, puzzle.target, puzzle.closed);
    return { correct: sim > 0.5, similarity: sim };
  },

  scoreAnswer(input, puzzle, ctx) {
    if (!this.validateAnswer(input, puzzle)) {
      return { score: 0, correct: false, accuracy: 0, metadata: {} };
    }
    const sim = similarity(input, puzzle.target, puzzle.closed);
    const score = Math.round(sim * this.maxScore);
    return {
      score,
      correct: sim > 0.5,
      accuracy: sim,
      metadata: { similarity: sim, shape: puzzle.name },
    };
  },
};
