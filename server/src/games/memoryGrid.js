import { mulberry32, defaultDailySeed } from "./engine.js";

// Memory Grid — iteration 31: 3 progressive patterns per session.
// Each pattern increases in difficulty: easy → medium → hard.
//   Stage 1: 4×4, ~5 cells, 2.5s preview (easy)
//   Stage 2: 4×5 or 5×4, ~7 cells, 2.0s preview (medium)
//   Stage 3: 5×5 or 4×5, ~9 cells, 1.5s preview (hard)

function genPattern(rng, rows, cols, count, types) {
  const total = rows * cols;
  const G_r = rows;
  const G_c = cols;
  const G = Math.min(rows, cols);

  const add = (r, c) => (r >= 0 && r < G_r && c >= 0 && c < G_c ? r * G_c + c : null);
  const unique = (cells) => [...new Set(cells.filter((x) => x !== null))].sort((a, b) => a - b);

  const type = types[Math.floor(rng() * types.length)];
  let pattern;
  switch (type) {
    case "row": {
      const r = Math.floor(rng() * G_r);
      pattern = unique(Array.from({ length: G_c }, (_, c) => add(r, c)));
      break;
    }
    case "col": {
      const c = Math.floor(rng() * G_c);
      pattern = unique(Array.from({ length: G_r }, (_, r) => add(r, c)));
      break;
    }
    case "diagonal":
      pattern = unique(Array.from({ length: G }, (_, i) =>
        rng() < 0.5 ? add(i, i) : add(i, G - 1 - i)
      ));
      break;
    case "cross": {
      const r = Math.floor(rng() * G_r);
      const c = Math.floor(rng() * G_c);
      const row = Array.from({ length: G_c }, (_, cc) => add(r, cc));
      const col = Array.from({ length: G_r }, (_, rr) => add(rr, c));
      pattern = unique([...row, ...col]);
      break;
    }
    case "corners":
      pattern = unique([add(0,0), add(0,G_c-1), add(G_r-1,0), add(G_r-1,G_c-1)]);
      break;
    case "frame": {
      const r1 = Math.floor(rng() * Math.max(1, G_r - 2));
      const c1 = Math.floor(rng() * Math.max(1, G_c - 2));
      const r2 = Math.min(r1 + 1 + Math.floor(rng() * (G_r - r1 - 1)), G_r - 1);
      const c2 = Math.min(c1 + 1 + Math.floor(rng() * (G_c - c1 - 1)), G_c - 1);
      const cells = [];
      for (let c = c1; c <= c2; c++) { cells.push(add(r1, c)); cells.push(add(r2, c)); }
      for (let r = r1 + 1; r < r2; r++) { cells.push(add(r, c1)); cells.push(add(r, c2)); }
      pattern = unique(cells);
      break;
    }
    case "checker": {
      const cells = [];
      for (let r = 0; r < G_r; r++) for (let c = 0; c < G_c; c++)
        if ((r + c) % 2 === 0) cells.push(add(r, c));
      pattern = unique(cells.slice(0, count));
      break;
    }
    default: {
      // irregular — random cells, count clamped to total
      const cells = [];
      const target = Math.min(count, total);
      while (cells.length < target) {
        const c = Math.floor(rng() * total);
        if (!cells.includes(c)) cells.push(c);
      }
      pattern = cells.sort((a, b) => a - b);
    }
  }
  return { pattern, type };
}

export const memoryGame = {
  id: "memory-grid",
  name: "Memory Grid",
  description: "Memorize the highlighted cells across 3 patterns of increasing difficulty.",
  difficulty: "medium",
  maxScore: 100,
  patternsPerRound: 3,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    // Three stages — same RNG seed, deterministic per day.
    const stages = [
      // Stage 1: easy — 4×4, simple shapes, 5 cells, 2500ms preview
      { rows: 4, cols: 4, count: 5, previewMs: 2500,
        types: ["row", "col", "corners", "diagonal"] },
      // Stage 2: medium — 4×5, 7 cells, 2000ms preview
      { rows: rng() < 0.5 ? 4 : 5, cols: rng() < 0.5 ? 5 : 4, count: 7, previewMs: 2000,
        types: ["frame", "cross", "checker", "diagonal"] },
      // Stage 3: hard — 5×5, 9 cells irregular, 1500ms preview
      { rows: 5, cols: 5, count: 9, previewMs: 1500,
        types: ["irregular", "checker", "frame"] },
    ];

    const patterns = stages.map((s) => {
      const { pattern, type } = genPattern(rng, s.rows, s.cols, s.count, s.types);
      return {
        pattern,
        patternDesc: type,
        rows: s.rows,
        cols: s.cols,
        previewMs: s.previewMs,
      };
    });

    return { patterns };
  },

  getPublicPuzzle(p) {
    return {
      patterns: p.patterns,
      patternsPerRound: this.patternsPerRound,
    };
  },

  validateAnswer(input, p) {
    return Array.isArray(input) && input.length === p.patterns.length;
  },

  getFeedback(input, p) {
    // Per-stage feedback: { picks, stageIndex }
    if (input && typeof input === "object" && typeof input.stageIndex === "number") {
      const stage = p.patterns[input.stageIndex];
      if (!stage) return { correct: false };
      const set = new Set(stage.pattern);
      const picks = Array.isArray(input.picks) ? input.picks : [];
      const hits = picks.filter((c) => set.has(c)).length;
      const extra = picks.filter((c) => !set.has(c));
      const missed = stage.pattern.filter((c) => !picks.includes(c));
      return {
        correct: hits === stage.pattern.length && extra.length === 0,
        hits, missed, extra, expected: stage.pattern,
      };
    }
    return { correct: false };
  },

  scoreAnswer(input, p, ctx) {
    // input: array of { picks: [], stageIndex: number }
    const guesses = Array.isArray(input) ? input : [];
    const perStage = [30, 35, 35]; // total 100
    let total = 0;
    let totalHits = 0, totalExpected = 0;
    const breakdown = [];

    for (let i = 0; i < p.patterns.length; i++) {
      const stage = p.patterns[i];
      const set = new Set(stage.pattern);
      const picks = Array.isArray(guesses[i]?.picks) ? guesses[i].picks : [];
      const hits = picks.filter((c) => set.has(c)).length;
      const extra = picks.filter((c) => !set.has(c)).length;
      const expected = stage.pattern.length;
      // raw accuracy: hits proportion minus extras as penalty
      const acc = Math.max(0, (hits - extra * 0.5) / expected);
      const stageScore = Math.round(perStage[i] * acc);
      total += stageScore;
      totalHits += hits;
      totalExpected += expected;
      breakdown.push({
        stage: i + 1,
        hits, extra, expected,
        score: stageScore,
        correct: hits === expected && extra === 0,
      });
    }

    return {
      score: Math.min(100, total),
      correct: breakdown.every((b) => b.correct),
      accuracy: totalExpected > 0 ? totalHits / totalExpected : 0,
      metadata: { breakdown, patterns: p.patterns.map((p) => p.pattern) },
    };
  },
};
