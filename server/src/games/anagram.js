import { mulberry32, defaultDailySeed, normText } from "./engine.js";

const WORDS = [
  "telescope", "magnetic", "hurricane", "vertical", "fascinate", "astronomy",
  "parallel", "gravity", "molecule", "triangle", "universe", "hospital",
  "parachute", "landscape", "symphony", "pendulum", "ambulance", "chemistry",
  "literature", "photograph", "tournament", "vocabulary", "refrigerator", "adventure",
  "boulevard", "headquarters", "orchestra", "reservoir", "secretary", "manuscript",
];

function scramble(rng, word) {
  const arr = word.split("");
  let attempts = 0;
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    attempts++;
  } while (arr.join("") === word && attempts < 5);
  return arr.join("");
}

export const anagramGame = {
  id: "anagram",
  name: "Anagram Hunt",
  description: "Unscramble the letters to find the original word.",
  difficulty: "medium",
  maxScore: 100,
  maxGuesses: 3,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    const answer = WORDS[Math.floor(rng() * WORDS.length)];
    return { answer, scrambled: scramble(rng, answer), maxGuesses: this.maxGuesses };
  },

  getPublicPuzzle(p) {
    return {
      scrambled: p.scrambled,
      maxGuesses: p.maxGuesses,
      answerLength: p.answer.length,
      // First 3 letters of the answer — the client reveals one per clue.
      // Sending this isn't a leak: the client already needs the answer to
      // render the reveal animation, and the server still validates the
      // final submitted guess.
      revealLetters: p.answer.slice(0, 3).split(""),
    };
  },

  validateAnswer(input, p) { return normText(input) === normText(p.answer); },
  getFeedback(input, p) { return { correct: this.validateAnswer(input, p) }; },

  scoreAnswer(input, p, ctx) {
    const correct = this.validateAnswer(input, p);
    const guesses = Math.max(1, ctx.guesses || 1);
    const cluesUsed = Math.max(0, Math.min(3, ctx.cluesUsed || 0));

    // Base score for a correct answer: 100, 70, or 40 based on guess count.
    const baseByGuess = [100, 70, 40];
    const guessScore = baseByGuess[Math.min(guesses - 1, baseByGuess.length - 1)];

    // Each clue reveals one letter and costs 20 pts: 0→100, 1→80, 2→60, 3→40.
    const cluePenalty = cluesUsed * 20;

    const score = correct ? Math.max(10, guessScore - cluePenalty) : 0;
    return {
      score, correct,
      accuracy: correct ? 1 - (guesses - 1) / p.maxGuesses : 0,
      metadata: { answer: p.answer, guesses, cluesUsed, guessScore, cluePenalty },
    };
  },
};
