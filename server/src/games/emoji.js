import { mulberry32, defaultDailySeed, fuzzyEqual } from "./engine.js";

// 50 movie phrases. This is the daily-puzzle pool AND the autocomplete
// dictionary shown in the client's SuggestionInput. Because the client sees
// every title, the suggestions include lots of plausible (wrong) options —
// not just the correct answer.
const PHRASES = [
  { emojis: "🦁👑", answer: "The Lion King" },
  { emojis: "🕷️👨", answer: "Spider Man" },
  { emojis: "🌟⚔️", answer: "Star Wars" },
  { emojis: "❄️👸", answer: "Frozen" },
  { emojis: "🐟🔍", answer: "Finding Nemo" },
  { emojis: "🧙‍♂️💍", answer: "Lord of the Rings" },
  { emojis: "🦇🦸", answer: "Batman" },
  { emojis: "🏰🐭", answer: "Disney World" },
  { emojis: "🚢🧊💔", answer: "Titanic" },
  { emojis: "👽📞🏠", answer: "E.T." },
  { emojis: "🐒🍌🏝️", answer: "Planet of the Apes" },
  { emojis: "🐠🐠", answer: "Finding Dory" },
  { emojis: "🧛🌙", answer: "Twilight" },
  { emojis: "🎩🐰", answer: "Alice in Wonderland" },
  { emojis: "🦖🏞️", answer: "Jurassic Park" },
  { emojis: "🤖🚗", answer: "Transformers" },
  { emojis: "👻👻👻", answer: "Ghostbusters" },
  { emojis: "🍫🏭", answer: "Charlie and the Chocolate Factory" },
  { emojis: "🦈🌊", answer: "Jaws" },
  { emojis: "🔴💊🔵💊", answer: "The Matrix" },
  { emojis: "🐷🕸️", answer: "Charlotte's Web" },
  { emojis: "🎸🎤🌟", answer: "A Star is Born" },
  { emojis: "🏃‍♂️🍫", answer: "Forrest Gump" },
  { emojis: "🍕🐢", answer: "Teenage Mutant Ninja Turtles" },
  { emojis: "👨‍🍳🐀", answer: "Ratatouille" },
  { emojis: "🧑‍🎓🧙‍♂️⚡", answer: "Harry Potter" },
  { emojis: "👑💃", answer: "The Princess Diaries" },
  { emojis: "🐾🦁🧒", answer: "The Chronicles of Narnia" },
  { emojis: "🏫🎓🧪", answer: "Back to School" },
  { emojis: "🎅🎁", answer: "The Santa Clause" },
  { emojis: "💤👑", answer: "Sleeping Beauty" },
  { emojis: "🐶🦖", answer: "The Good Dinosaur" },
  { emojis: "🎂🧁", answer: "The Great British Bake Off" },
  { emojis: "🦸‍♂️⚡", answer: "The Flash" },
  { emojis: "🕵️‍♂️🕶️", answer: "Men in Black" },
  { emojis: "👨‍🚀🌕", answer: "First Man" },
  { emojis: "👨‍🚀🚀", answer: "Interstellar" },
  { emojis: "🦁🐗🐒", answer: "The Jungle Book" },
  { emojis: "🐝🌻", answer: "Bee Movie" },
  { emojis: "🎮🏁", answer: "Wreck-It Ralph" },
  { emojis: "🧸🎄", answer: "Ted" },
  { emojis: "⚾️📽️", answer: "Moneyball" },
  { emojis: "🏀🐀", answer: "Space Jam" },
  { emojis: "🎩🎪🧙", answer: "The Greatest Showman" },
  { emojis: "🧟‍♂️🏙️", answer: "World War Z" },
  { emojis: "🕺🏻🌙", answer: "Saturday Night Fever" },
  { emojis: "👨‍🚀🔴", answer: "The Martian" },
  { emojis: "🐠🐟💙", answer: "The Little Mermaid" },
  { emojis: "🐘🪶", answer: "Dumbo" },
  { emojis: "👸🍎", answer: "Snow White" },
];

// Extra "decoy" titles that show up as suggestions but are NEVER the answer.
// Makes the dropdown feel like a real movie autocomplete rather than a
// giveaway list. Kept deliberately popular and period-mixed.
const DECOY_TITLES = [
  "Avatar", "Inception", "The Avengers", "Shrek", "Toy Story",
  "The Godfather", "Pulp Fiction", "Gladiator", "Braveheart", "Rocky",
  "Rambo", "The Terminator", "Aliens", "Predator", "Die Hard",
  "Home Alone", "Big", "Elf", "Scrooged", "Love Actually",
  "The Notebook", "La La Land", "Grease", "Dirty Dancing", "Footloose",
  "Mulan", "Moana", "Tangled", "Brave", "Encanto",
  "Up", "Cars", "Coco", "Soul", "Inside Out",
  "Shrek 2", "Monsters Inc", "Despicable Me", "Minions", "Sing",
  "The Hunger Games", "Divergent", "The Maze Runner", "Catching Fire",
  "Mission Impossible", "Top Gun", "Goose", "Speed", "Heat",
  "The Dark Knight", "Iron Man", "Thor", "Captain America", "Black Panther",
  "Dune", "Tenet", "Memento", "Oppenheimer", "Barbie",
  "Notting Hill", "Bridget Jones", "Four Weddings and a Funeral",
  "Shrek the Third", "The Princess Bride",
];

// Build the suggestion pool the client uses for autocomplete: every answer
// + all decoys. One flat array of unique strings.
const SUGGESTION_POOL = Array.from(
  new Set([...PHRASES.map((p) => p.answer), ...DECOY_TITLES])
).sort((a, b) => a.localeCompare(b));

export const emojiGame = {
  id: "emoji",
  name: "Emoji Phrase",
  description: "Guess the movie from emojis. Fewer guesses = more points.",
  difficulty: "easy",
  maxScore: 100,
  maxGuesses: 5,

  dailySeed(date) {
    return defaultDailySeed(this.id, date);
  },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    const pick = PHRASES[Math.floor(rng() * PHRASES.length)];
    return { emojis: pick.emojis, answer: pick.answer, maxGuesses: this.maxGuesses };
  },

  getPublicPuzzle(puzzle) {
    // Ship the full suggestion pool to the client so the autocomplete
    // dropdown has variety, not just the correct answer.
    return {
      emojis: puzzle.emojis,
      maxGuesses: puzzle.maxGuesses,
      suggestions: SUGGESTION_POOL,
    };
  },

  validateAnswer(input, puzzle) {
    return fuzzyEqual(input, puzzle.answer);
  },

  getFeedback(input, puzzle) {
    return { correct: this.validateAnswer(input, puzzle) };
  },

  scoreAnswer(input, puzzle, ctx) {
    const correct = this.validateAnswer(input, puzzle);
    const guesses = Math.max(1, ctx.guesses || 1);
    let score = 0;
    if (correct) {
      const step = (this.maxScore - 20) / (puzzle.maxGuesses - 1);
      score = Math.round(this.maxScore - (guesses - 1) * step);
    }
    return {
      score,
      correct,
      accuracy: correct ? 1 - (guesses - 1) / puzzle.maxGuesses : 0,
      metadata: { guesses, answer: puzzle.answer },
    };
  },
};
