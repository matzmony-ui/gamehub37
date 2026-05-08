import { mulberry32, defaultDailySeed } from "./engine.js";

// Number Sequence — expert-level with clue system (iteration 15).
//
// Every template carries:
//   rule   — the full explanation (shown ONLY after submission)
//   hints  — [hint1, hint2, hint3] progressive clue strings, revealed as
//            the player burns clues (1st click → hint1, etc.)
//            Each clue costs 20 pts. Scoring matches Anagram Hunt.

function sumDigits(n) {
  let s = 0, x = Math.abs(n);
  while (x > 0) { s += x % 10; x = Math.floor(x / 10); }
  return s;
}
function productDigits(n) {
  let p = 1, x = Math.abs(n);
  if (x === 0) return 0;
  while (x > 0) { p *= (x % 10 || 1); x = Math.floor(x / 10); }
  return p;
}
function reverseDigits(n) {
  const s = String(Math.abs(n)).split("").reverse().join("");
  return parseInt(s, 10);
}
function isPrime(n) {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
  return true;
}
function nthPrime(n) {
  const primes = [];
  let i = 2;
  while (primes.length <= n) { if (isPrime(i)) primes.push(i); i++; }
  return primes[n];
}

// ---- HARD ---- (accessible to a sharp player, no obscure digit tricks)
const HARD = [
  {
    rule: "Two interleaved sub-sequences: odd positions +4, even positions ×2",
    hints: [
      "The odd-indexed and even-indexed terms follow different rules.",
      "Try looking at positions 1, 3, 5 separately from 2, 4, 6.",
      "Odd positions increase by a constant. Even positions double.",
    ],
    gen: (rng) => {
      let o = 3 + Math.floor(rng() * 6);
      let e = 2 + Math.floor(rng() * 4);
      const seq = [];
      for (let i = 0; i < 6; i++) {
        if (i % 2 === 0) { seq.push(o); o += 4; }
        else             { seq.push(e); e *= 2; }
      }
      const answer = 6 % 2 === 0 ? o : e * 2;
      return { seq, answer };
    },
  },
  {
    rule: "Alternating cycle: +5, ×2, −3, then repeats",
    hints: [
      "The operation changes each step.",
      "Three operations cycle in a fixed order.",
      "The cycle is +5, then ×2, then −3, and repeats.",
    ],
    gen: (rng) => {
      let x = 2 + Math.floor(rng() * 6);
      const ops = ["+5", "×2", "−3"];
      const seq = [x];
      for (let i = 1; i < 6; i++) {
        const op = ops[(i - 1) % 3];
        if (op === "+5") x += 5;
        else if (op === "×2") x *= 2;
        else x -= 3;
        seq.push(x);
      }
      const nextOp = ops[5 % 3];
      const answer = nextOp === "+5" ? x + 5 : nextOp === "×2" ? x * 2 : x - 3;
      return { seq, answer };
    },
  },
  {
    rule: "Tribonacci: each term is the sum of the previous three",
    hints: [
      "It's recursive, like Fibonacci — but not quite.",
      "More than two previous terms contribute to each new one.",
      "Each term is the sum of the previous THREE terms.",
    ],
    gen: (rng) => {
      const a = 1 + Math.floor(rng() * 3);
      const b = a + 1;
      const c = a + b;
      const seq = [a, b, c];
      while (seq.length < 6) {
        const n = seq.length;
        seq.push(seq[n - 1] + seq[n - 2] + seq[n - 3]);
      }
      const n = seq.length;
      const answer = seq[n - 1] + seq[n - 2] + seq[n - 3];
      return { seq, answer };
    },
  },
  {
    rule: "a(n) = previous + nth prime (starting from the 1st: 2, 3, 5, 7, 11…)",
    hints: [
      "The jumps between terms aren't constant.",
      "Look at the differences between consecutive terms.",
      "The differences form a well-known sequence: 2, 3, 5, 7, 11…",
    ],
    gen: (rng) => {
      let x = 1 + Math.floor(rng() * 8);
      const seq = [x];
      for (let i = 0; i < 5; i++) { x = x + nthPrime(i); seq.push(x); }
      const answer = x + nthPrime(5);
      return { seq, answer };
    },
  },
  {
    rule: "Increasing jumps: differences grow by 2 each step (+1, +3, +5, +7, +9…)",
    hints: [
      "Look at the differences between consecutive terms.",
      "The gaps are odd numbers in order.",
      "Add 1, then 3, then 5, then 7, then 9…",
    ],
    gen: (rng) => {
      let x = 1 + Math.floor(rng() * 10);
      const seq = [x];
      for (let i = 0; i < 5; i++) { x += 1 + i * 2; seq.push(x); }
      const answer = x + 11; // next odd jump
      return { seq, answer };
    },
  },
  {
    rule: "a(n) = a(n−1) + digit-sum(a(n−1))",
    hints: [
      "Each term depends only on the previous term.",
      "Digit manipulation is involved.",
      "Add the digit-sum of a number to itself to get the next.",
    ],
    gen: (rng) => {
      let x = 11 + Math.floor(rng() * 20);
      const seq = [x];
      for (let i = 1; i < 6; i++) { x = x + sumDigits(x); seq.push(x); }
      const answer = x + sumDigits(x);
      return { seq, answer };
    },
  },
];

// ---- EXPERT ---- (genuinely hard, shown 1-in-3 days instead of 2-in-3)
const EXPERT = [
  {
    rule: "a(n) = reverse digits of (a(n−1) + n), starting n=1",
    hints: [
      "The digits themselves are being manipulated.",
      "Each step both adds something and transforms the result.",
      "Add n (1, 2, 3…) to the previous term, then reverse the digits.",
    ],
    gen: (rng) => {
      let x = 10 + Math.floor(rng() * 40);
      const seq = [x];
      for (let n = 1; n <= 5; n++) { x = reverseDigits(x + n); seq.push(x); }
      const answer = reverseDigits(x + 6);
      return { seq, answer };
    },
  },
  {
    rule: "Three-deep nesting: a(n) = a(n−1) + (a(n−1) − a(n−2)) + 1",
    hints: [
      "Each term depends on more than just the one before it.",
      "Look at the two previous terms to derive the next.",
      "a(n) = a(n−1) + (a(n−1) − a(n−2)) + 1 — accelerating differences.",
    ],
    gen: (rng) => {
      const a = 2 + Math.floor(rng() * 5);
      const b = a + 3 + Math.floor(rng() * 4);
      const seq = [a, b];
      while (seq.length < 6) {
        const n = seq.length;
        seq.push(seq[n - 1] + (seq[n - 1] - seq[n - 2]) + 1);
      }
      const n = seq.length;
      const answer = seq[n - 1] + (seq[n - 1] - seq[n - 2]) + 1;
      return { seq, answer };
    },
  },
  {
    rule: "Prime-indexed terms get ×3, composite-indexed get +2 (index starts at 1)",
    hints: [
      "The operation depends on the term's position, not its value.",
      "Prime numbers matter — specifically, the position's primality.",
      "If the position is a prime (2, 3, 5, 7…), multiply by 3. Otherwise, add 2.",
    ],
    gen: (rng) => {
      let x = 2 + Math.floor(rng() * 4);
      const seq = [x];
      for (let i = 2; i <= 6; i++) { x = isPrime(i) ? x * 3 : x + 2; seq.push(x); }
      const answer = isPrime(7) ? x * 3 : x + 2;
      return { seq, answer };
    },
  },
  {
    rule: "a(n) = product-of-digits(a(n−1)) + a(n−1)",
    hints: [
      "The digits of each term are being used to find the next.",
      "Multiplication of digits is involved.",
      "Multiply all digits of the previous term, then add it back.",
    ],
    gen: (rng) => {
      let x = 12 + Math.floor(rng() * 40);
      const seq = [x];
      for (let i = 1; i < 6; i++) { x = productDigits(x) + x; seq.push(x); }
      const answer = productDigits(x) + x;
      return { seq, answer };
    },
  },
];

// Iteration 21: Hard 2-in-3 days, Expert 1-in-3 (was Expert 2-in-3).
// This reduces the "too hard" feeling while keeping Expert days as a real
// challenge.
function difficultyForDate(date) {
  const epoch = Date.UTC(2025, 0, 1);
  const d = new Date(date);
  const days = Math.floor(
    (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - epoch) / 86400000
  );
  return ((days % 3) + 3) % 3 === 2 ? "expert" : "hard";
}

export const sequenceGame = {
  id: "number-sequence",
  name: "Number Sequence",
  description: "A brutal pattern puzzle. Use clues if you get stuck.",
  difficulty: "hard",
  maxScore: 100,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    const m = typeof seed === "string" ? seed.match(/::(\d{4}-\d{2}-\d{2})/) : null;
    const date = m ? new Date(m[1] + "T00:00:00Z") : new Date();
    const diff = difficultyForDate(date);
    const pool = diff === "expert" ? EXPERT : HARD;
    const t = pool[Math.floor(rng() * pool.length)];
    const { seq, answer } = t.gen(rng);
    // Preserve hints on the puzzle so they travel to the public-puzzle
    // payload and feedback endpoint consistently.
    return { seq, answer, rule: t.rule, hints: t.hints, difficulty: diff };
  },

  // Expose hints so the client can reveal them progressively as clues are
  // spent. The hints never reveal the exact answer — they describe the rule
  // with varying specificity.
  getPublicPuzzle(p) {
    return { seq: p.seq, difficulty: p.difficulty, hints: p.hints };
  },

  validateAnswer(input, p) { return Number(input) === p.answer; },
  getFeedback(input, p) {
    const n = Number(input);
    return { correct: Number.isFinite(n) && n === p.answer };
  },

  scoreAnswer(input, p, ctx) {
    const correct = this.validateAnswer(input, p);
    const guesses = Math.max(1, ctx.guesses || 1);
    const cluesUsed = Math.max(0, Math.min(3, ctx.cluesUsed || 0));

    // Same structure as Anagram's clue scoring:
    //   1st guess:  100 / 80 / 60 / 40   (0 / 1 / 2 / 3 clues)
    //   2nd guess:   70 / 50 / 30 / 10
    //   3rd guess:   40 / 20 / 10 / 10
    //
    // Expert solves get a +20 bonus on the base-guess score to reward
    // solving harder puzzles under the same clue constraints.
    const baseByGuess = p.difficulty === "expert" ? [120, 90, 60] : [100, 70, 40];
    const guessScore = baseByGuess[Math.min(guesses - 1, baseByGuess.length - 1)];
    const cluePenalty = cluesUsed * 20;
    const score = correct ? Math.max(10, guessScore - cluePenalty) : 0;

    return {
      score, correct, accuracy: correct ? 1 / guesses : 0,
      metadata: {
        answer: p.answer, rule: p.rule, guesses, cluesUsed,
        difficulty: p.difficulty, guessScore, cluePenalty,
      },
    };
  },
};
