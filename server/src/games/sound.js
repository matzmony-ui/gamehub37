import { mulberry32, defaultDailySeed } from "./engine.js";

// Decade Guesser — 80 globally recognisable songs spanning every decade.
// Balanced representation across 1960s–2020s, variety of genres.

const SONGS = [
  // 1960s
  { title: "Like a Rolling Stone", artist: "Bob Dylan", decade: "1960s" },
  { title: "Good Vibrations", artist: "The Beach Boys", decade: "1960s" },
  { title: "Whole Lotta Love", artist: "Led Zeppelin", decade: "1960s" },
  { title: "Hey Jude", artist: "The Beatles", decade: "1960s" },
  { title: "Respect", artist: "Aretha Franklin", decade: "1960s" },
  { title: "Purple Haze", artist: "Jimi Hendrix", decade: "1960s" },
  { title: "California Dreamin'", artist: "The Mamas & the Papas", decade: "1960s" },
  { title: "Gimme Shelter", artist: "The Rolling Stones", decade: "1960s" },
  // 1970s
  { title: "Bohemian Rhapsody", artist: "Queen", decade: "1970s" },
  { title: "Hotel California", artist: "Eagles", decade: "1970s" },
  { title: "Waterloo", artist: "ABBA", decade: "1970s" },
  { title: "Superstition", artist: "Stevie Wonder", decade: "1970s" },
  { title: "Stairway to Heaven", artist: "Led Zeppelin", decade: "1970s" },
  { title: "Dreams", artist: "Fleetwood Mac", decade: "1970s" },
  { title: "Dancing Queen", artist: "ABBA", decade: "1970s" },
  { title: "I Will Survive", artist: "Gloria Gaynor", decade: "1970s" },
  { title: "Born to Run", artist: "Bruce Springsteen", decade: "1970s" },
  { title: "Stayin' Alive", artist: "Bee Gees", decade: "1970s" },
  // 1980s
  { title: "Thriller", artist: "Michael Jackson", decade: "1980s" },
  { title: "Like a Prayer", artist: "Madonna", decade: "1980s" },
  { title: "Every Breath You Take", artist: "The Police", decade: "1980s" },
  { title: "Africa", artist: "Toto", decade: "1980s" },
  { title: "Under Pressure", artist: "Queen & David Bowie", decade: "1980s" },
  { title: "Don't You Want Me", artist: "The Human League", decade: "1980s" },
  { title: "Take On Me", artist: "a-ha", decade: "1980s" },
  { title: "Girls Just Want to Have Fun", artist: "Cyndi Lauper", decade: "1980s" },
  { title: "Sweet Child O' Mine", artist: "Guns N' Roses", decade: "1980s" },
  { title: "Eye of the Tiger", artist: "Survivor", decade: "1980s" },
  { title: "Don't Stop Believin'", artist: "Journey", decade: "1980s" },
  { title: "Tainted Love", artist: "Soft Cell", decade: "1980s" },
  { title: "Walking on Sunshine", artist: "Katrina and the Waves", decade: "1980s" },
  { title: "Come On Eileen", artist: "Dexys Midnight Runners", decade: "1980s" },
  // 1990s
  { title: "Smells Like Teen Spirit", artist: "Nirvana", decade: "1990s" },
  { title: "Baby One More Time", artist: "Britney Spears", decade: "1990s" },
  { title: "No Scrubs", artist: "TLC", decade: "1990s" },
  { title: "Wannabe", artist: "Spice Girls", decade: "1990s" },
  { title: "I Will Always Love You", artist: "Whitney Houston", decade: "1990s" },
  { title: "Lose Yourself (prerelease)", artist: "Eminem", decade: "1990s" },
  { title: "Creep", artist: "Radiohead", decade: "1990s" },
  { title: "One", artist: "U2", decade: "1990s" },
  { title: "...Baby One More Time", artist: "Britney Spears", decade: "1990s" },
  { title: "Mr. Jones", artist: "Counting Crows", decade: "1990s" },
  { title: "Killing Me Softly", artist: "Fugees", decade: "1990s" },
  { title: "Common People", artist: "Pulp", decade: "1990s" },
  // 2000s
  { title: "Mr. Brightside", artist: "The Killers", decade: "2000s" },
  { title: "Hey There Delilah", artist: "Plain White T's", decade: "2000s" },
  { title: "Lose Yourself", artist: "Eminem", decade: "2000s" },
  { title: "Since U Been Gone", artist: "Kelly Clarkson", decade: "2000s" },
  { title: "Hey Ya!", artist: "OutKast", decade: "2000s" },
  { title: "Crazy in Love", artist: "Beyoncé", decade: "2000s" },
  { title: "Just Lose It", artist: "Eminem", decade: "2000s" },
  { title: "Beautiful Day", artist: "U2", decade: "2000s" },
  { title: "In the End", artist: "Linkin Park", decade: "2000s" },
  { title: "Somewhere Only We Know", artist: "Keane", decade: "2000s" },
  { title: "Seven Nation Army", artist: "The White Stripes", decade: "2000s" },
  // 2010s
  { title: "Rolling in the Deep", artist: "Adele", decade: "2010s" },
  { title: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars", decade: "2010s" },
  { title: "Shape of You", artist: "Ed Sheeran", decade: "2010s" },
  { title: "Shake It Off", artist: "Taylor Swift", decade: "2010s" },
  { title: "Happy", artist: "Pharrell Williams", decade: "2010s" },
  { title: "Old Town Road", artist: "Lil Nas X", decade: "2010s" },
  { title: "Thinking Out Loud", artist: "Ed Sheeran", decade: "2010s" },
  { title: "Stay With Me", artist: "Sam Smith", decade: "2010s" },
  { title: "Empire State of Mind", artist: "Jay-Z ft. Alicia Keys", decade: "2010s" },
  { title: "Royals", artist: "Lorde", decade: "2010s" },
  { title: "Get Lucky", artist: "Daft Punk", decade: "2010s" },
  { title: "Chandelier", artist: "Sia", decade: "2010s" },
  { title: "Closer", artist: "The Chainsmokers", decade: "2010s" },
  { title: "Despacito", artist: "Luis Fonsi", decade: "2010s" },
  // 2020s
  { title: "Blinding Lights", artist: "The Weeknd", decade: "2020s" },
  { title: "drivers license", artist: "Olivia Rodrigo", decade: "2020s" },
  { title: "Levitating", artist: "Dua Lipa", decade: "2020s" },
  { title: "As It Was", artist: "Harry Styles", decade: "2020s" },
  { title: "Anti-Hero", artist: "Taylor Swift", decade: "2020s" },
  { title: "Flowers", artist: "Miley Cyrus", decade: "2020s" },
  { title: "Easy On Me", artist: "Adele", decade: "2020s" },
  { title: "good 4 u", artist: "Olivia Rodrigo", decade: "2020s" },
];

const DECADES = ["1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"];

export const soundGame = {
  id: "sound-guess",
  name: "Decade Guesser",
  description: "Which decade is this famous song from? Title and artist are given.",
  difficulty: "easy",
  maxScore: 100,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    return { ...SONGS[Math.floor(rng() * SONGS.length)], decades: DECADES };
  },

  getPublicPuzzle(p) {
    return { title: p.title, artist: p.artist, decades: p.decades };
  },

  validateAnswer(input, p) {
    return input.trim().toLowerCase() === p.decade.toLowerCase();
  },

  getFeedback(input, p) {
    return { correct: this.validateAnswer(input, p), correct_decade: p.decade };
  },

  scoreAnswer(input, p, ctx) {
    const correct = this.validateAnswer(input, p);
    const score = correct ? 100 : 0;
    return {
      score, correct, accuracy: correct ? 1 : 0,
      metadata: { answer: p.decade, title: p.title, artist: p.artist },
    };
  },
};
