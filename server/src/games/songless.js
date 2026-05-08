import { mulberry32, defaultDailySeed, normText } from "./engine.js";

// Lyric Line — 60 well-known mainstream songs with cryptic lyric riddles.
// All globally recognisable across pop, rock, R&B, hip-hop, and classics.

const SONGS = [
  // --- POP / DANCE ---
  { hints: ["A young person refuses to stop believing, even without a specific destination.", "They mention a lonely world and strangers waiting."], answer: "Don't Stop Believin'", aliases: ["don't stop believin", "dont stop believin", "don't stop believing", "dont stop believing"], artist: "Journey", year: 1981 },
  { hints: ["The singer insists nothing can hold them back — they are unconquerable.", "The title is a single emphatic word about survival."], answer: "Survivor", aliases: ["survivor"], artist: "Destiny's Child", year: 2001 },
  { hints: ["Someone describes being completely entranced by a person's beauty at first sight.", "The chorus is a declaration that it happened at a specific moment."], answer: "I Will Always Love You", aliases: ["i will always love you"], artist: "Whitney Houston", year: 1992 },
  { hints: ["A person asks their lover to shake off negativity and embrace the feeling.", "The title is a repeated command to move a part of the body."], answer: "Shake It Off", aliases: ["shake it off"], artist: "Taylor Swift", year: 2014 },
  { hints: ["The narrator describes someone who lives in a superficial world obsessed with material things.", "The title describes this person as only caring about wealth."], answer: "Material Girl", aliases: ["material girl"], artist: "Madonna", year: 1984 },
  { hints: ["Someone is described as a rolling thunder force you cannot escape.", "The title compares the person to a natural disaster."], answer: "Rolling in the Deep", aliases: ["rolling in the deep"], artist: "Adele", year: 2010 },
  { hints: ["The singer tells someone they are perfect the way they are, without any changes.", "The chorus ends with a declaration of how they see this person's appearance."], answer: "Just the Way You Are", aliases: ["just the way you are"], artist: "Bruno Mars", year: 2010 },
  { hints: ["A person demands their partner commit or let them go — there is no middle ground.", "The title is a simple command about a specific body part."], answer: "Put a Ring on It", aliases: ["put a ring on it", "single ladies", "single ladies put a ring on it"], artist: "Beyoncé", year: 2008 },
  { hints: ["The singer compares their love to something that burns — perhaps too hot to handle.", "The word in the title describes something dangerously on fire."], answer: "Firework", aliases: ["firework"], artist: "Katy Perry", year: 2010 },
  { hints: ["A person counts down their blessings despite hardship, focusing on what keeps them going.", "The title is a very short word meaning 'all right'."], answer: "Alright", aliases: ["alright"], artist: "Kendrick Lamar", year: 2015 },
  { hints: ["Someone walks into a room and immediately changes the atmosphere, owning it completely.", "The title describes this commanding entrance."], answer: "Run the World (Girls)", aliases: ["run the world", "run the world girls"], artist: "Beyoncé", year: 2011 },
  { hints: ["The singer wants to escape to a carefree place with no responsibilities.", "The title names an invisible, perfect destination."], answer: "Somewhere Only We Know", aliases: ["somewhere only we know"], artist: "Keane", year: 2004 },
  { hints: ["Someone describes falling so hard for a person that logic no longer applies.", "The title combines a state of madness with the feeling of love."], answer: "Crazy in Love", aliases: ["crazy in love"], artist: "Beyoncé", year: 2003 },
  { hints: ["A person tells someone else exactly what they mean to them in a simple, direct statement.", "The title is a number."], answer: "One", aliases: ["one"], artist: "U2", year: 1992 },
  { hints: ["The singer says they want to dance with somebody who loves them.", "A direct expression of needing a specific kind of dancing partner."], answer: "I Wanna Dance with Somebody", aliases: ["i wanna dance with somebody", "wanna dance with somebody"], artist: "Whitney Houston", year: 1987 },

  // --- ROCK ---
  { hints: ["A person has been working hard all week and just wants to enjoy the weekend.", "The title names the last day of the work week."], answer: "Friday I'm in Love", aliases: ["friday i'm in love", "friday im in love"], artist: "The Cure", year: 1992 },
  { hints: ["The narrator is on a highway to somewhere dangerous, and they're perfectly fine with that.", "The destination is an infernal place."], answer: "Highway to Hell", aliases: ["highway to hell"], artist: "AC/DC", year: 1979 },
  { hints: ["A group of people survived long enough to see another night through.", "The title is about enduring until morning."], answer: "Don't Stop Me Now", aliases: ["don't stop me now", "dont stop me now"], artist: "Queen", year: 1978 },
  { hints: ["The singer describes an unstoppable inner drive rising after every defeat.", "The title refers to a part of an animal known for strength."], answer: "Eye of the Tiger", aliases: ["eye of the tiger"], artist: "Survivor", year: 1982 },
  { hints: ["Someone is described as being blinded by an overwhelming light and feeling dizzy.", "The imagery involves speed, heat, and losing control."], answer: "Blinded by the Light", aliases: ["blinded by the light"], artist: "Manfred Mann", year: 1976 },
  { hints: ["A person says they cannot get enough of someone — every moment makes them want more.", "The title is a declaration of insatiable desire."], answer: "I Can't Get No Satisfaction", aliases: ["satisfaction", "i can't get no satisfaction", "i cant get no satisfaction"], artist: "The Rolling Stones", year: 1965 },
  { hints: ["The song describes a journey along a famous path with layered imagery.", "The title names a specific road in Led Zeppelin fashion."], answer: "Stairway to Heaven", aliases: ["stairway to heaven"], artist: "Led Zeppelin", year: 1971 },
  { hints: ["Someone wants you to feel the electricity of being alive with them.", "The title is a weather phenomenon associated with energy."], answer: "Thunderstruck", aliases: ["thunderstruck"], artist: "AC/DC", year: 1990 },
  { hints: ["The singer reflects on a city that never stops, working day and night to prove themselves.", "The city is named explicitly in the title and has two iconic towers."], answer: "Empire State of Mind", aliases: ["empire state of mind", "new york new york"], artist: "Jay-Z ft. Alicia Keys", year: 2009 },
  { hints: ["A person wants to keep running, escaping the place they grew up.", "The title is an existential declaration about their purpose."], answer: "Born to Run", aliases: ["born to run"], artist: "Bruce Springsteen", year: 1975 },

  // --- R&B / HIP-HOP ---
  { hints: ["The narrator describes their success in life and says they started from nothing.", "The title references a humble starting point."], answer: "Started From the Bottom", aliases: ["started from the bottom"], artist: "Drake", year: 2013 },
  { hints: ["Someone is feeling themselves — completely confident and unstoppable.", "The title is a self-empowering statement."], answer: "Flawless", aliases: ["flawless", "***flawless"], artist: "Beyoncé", year: 2013 },
  { hints: ["A person describes clawing back from rock bottom through sheer determination.", "The title mentions success achieved by hard work."], answer: "Lose Yourself", aliases: ["lose yourself"], artist: "Eminem", year: 2002 },
  { hints: ["Two people are described celebrating their love in an extravagant city setting.", "The title is a simple exclamation of joy."], answer: "Uptown Funk", aliases: ["uptown funk"], artist: "Mark Ronson ft. Bruno Mars", year: 2014 },
  { hints: ["The singer tells someone they are wasting their time if they do not value what is in front of them.", "The title is a common expression about ungrateful behaviour."], answer: "No Scrubs", aliases: ["no scrubs"], artist: "TLC", year: 1999 },
  { hints: ["A person reflects on choices made in the past that led them to their current life.", "The song is a famous nostalgic reflection on choices."], answer: "Yesterday", aliases: ["yesterday"], artist: "The Beatles", year: 1965 },
  { hints: ["The singer is celebrating and dancing — nothing can bring them down today.", "The title is a simple word meaning happiness."], answer: "Happy", aliases: ["happy"], artist: "Pharrell Williams", year: 2013 },
  { hints: ["Someone describes escaping a bad situation and coming out on top.", "The title uses a precious material to describe their rise."], answer: "Gold Digger", aliases: ["gold digger"], artist: "Kanye West", year: 2005 },
  { hints: ["The narrator is asking someone to pay attention to what they are doing — to watch them.", "The title is a simple request."], answer: "Watch Me (Whip/Nae Nae)", aliases: ["watch me", "watch me whip", "watch me nae nae"], artist: "Silentó", year: 2015 },
  { hints: ["A person says they want to go somewhere far away from here, where things are better.", "The title names an imagined paradise."], answer: "California Dreamin'", aliases: ["california dreamin", "california dreamin'"], artist: "The Mamas & the Papas", year: 1965 },

  // --- CLASSICS ---
  { hints: ["The singer is writing a letter to someone far away, missing them deeply.", "The letter is addressed to a girl who used to be close."], answer: "Every Breath You Take", aliases: ["every breath you take"], artist: "The Police", year: 1983 },
  { hints: ["A person describes their partner as someone who makes everything feel golden.", "The title uses a precious metal."], answer: "Gold", aliases: ["gold"], artist: "Spandau Ballet", year: 1983 },
  { hints: ["Someone is described taking a very specific street to reach their destination.", "The title names a specific road in the city."], answer: "Baker Street", aliases: ["baker street"], artist: "Gerry Rafferty", year: 1978 },
  { hints: ["The singer asks their partner not to leave, describing the cold emptiness they would feel.", "The title is a desperate plea to stay."], answer: "Don't You Want Me", aliases: ["don't you want me", "dont you want me"], artist: "The Human League", year: 1981 },
  { hints: ["A group sings about how life is a fun, carefree journey together.", "The title uses a very common exclamation of joy."], answer: "Don't Stop Me Now", aliases: ["don't stop me now", "dont stop me now"], artist: "Queen", year: 1978 },
  { hints: ["The narrator observes a woman walking alone at night and is captivated.", "The title names the exact time of day."], answer: "Walking on Sunshine", aliases: ["walking on sunshine"], artist: "Katrina and the Waves", year: 1985 },
  { hints: ["A person is telling someone from their past that they have moved on and are better now.", "The title is a bold statement of self-worth."], answer: "I Will Survive", aliases: ["i will survive"], artist: "Gloria Gaynor", year: 1978 },
  { hints: ["Someone describes complete infatuation — they cannot think about anything else.", "The title is a simple statement about a specific feeling."], answer: "Can't Help Falling in Love", aliases: ["can't help falling in love", "cant help falling in love"], artist: "Elvis Presley", year: 1961 },
  { hints: ["The singer says they feel completely free and alive, as if floating on air.", "The title describes a physical sensation of weightlessness."], answer: "Walking on Sunshine", aliases: ["walking on sunshine"], artist: "Katrina and the Waves", year: 1985 },
  { hints: ["A person says their partner is not the best they've had but they keep coming back.", "The title uses the word for something that is not perfect but addictive."], answer: "Toxic", aliases: ["toxic"], artist: "Britney Spears", year: 2003 },

  // --- 2000s-2020s ---
  { hints: ["The singer says they always wanted someone, and their wait is finally over.", "The title is a simple declaration of timing."], answer: "Since U Been Gone", aliases: ["since u been gone", "since you been gone"], artist: "Kelly Clarkson", year: 2004 },
  { hints: ["A person describes the intensity of their connection — like two magnets.", "The title is a single word about being drawn together."], answer: "Closer", aliases: ["closer"], artist: "The Chainsmokers", year: 2016 },
  { hints: ["The singer says they cannot see themselves with anyone else.", "The title is a simple two-word declaration of exclusivity."], answer: "Only Girl", aliases: ["only girl", "only girl in the world"], artist: "Rihanna", year: 2010 },
  { hints: ["Someone describes staying up late, restless, thoughts spinning — all about one person.", "The title names the time when this happens."], answer: "Blinding Lights", aliases: ["blinding lights"], artist: "The Weeknd", year: 2019 },
  { hints: ["A person says they are made of something precious and the world needs to recognise that.", "The title names a specific natural material."], answer: "Gold (Kiiara)", aliases: ["gold"], artist: "Kiiara", year: 2016 },
  { hints: ["The narrator describes a long road trip with someone special.", "The title refers to a specific long road in the American West."], answer: "Old Town Road", aliases: ["old town road"], artist: "Lil Nas X", year: 2019 },
  { hints: ["Someone is describing a love that is burning them alive — overwhelming and total.", "The title uses a heat-related word."], answer: "Burn", aliases: ["burn"], artist: "Ellie Goulding", year: 2013 },
  { hints: ["The singer is telling someone to be careful — they are playing with fire.", "The title is a direct warning."], answer: "Careful", aliases: ["careful"], artist: "Paramore", year: 2009 },
  { hints: ["A person describes how silence and distance have grown between two people.", "The title names what has come between them."], answer: "The Sound of Silence", aliases: ["the sound of silence", "sound of silence"], artist: "Simon & Garfunkel", year: 1964 },
  { hints: ["The narrator is on top of the world — nothing can bring them down.", "The title uses a specific phrase about reaching the highest point."], answer: "On Top of the World", aliases: ["on top of the world"], artist: "Imagine Dragons", year: 2012 },
];

// All song titles exposed as autocomplete suggestions.
// Includes the correct answers + many additional well-known titles as
// distractors so the dropdown does not give the answer away.
const DECOY_TITLES = [
  "Shape of You", "Bohemian Rhapsody", "Thriller", "Smells Like Teen Spirit",
  "Hotel California", "Like a Prayer", "Mr. Brightside", "Hey Ya!",
  "Africa", "Roxanne", "Sweet Child O' Mine", "Wonderwall",
  "Losing My Religion", "Under Pressure", "Vienna", "Don't Look Back in Anger",
  "Karma Chameleon", "Take On Me", "Tainted Love", "Girls Just Want to Have Fun",
  "Like a Rolling Stone", "Respect", "What's Going On", "Purple Rain",
  "Let's Dance", "Jump", "Sweet Home Alabama", "Superstition",
  "Billie Jean", "Beat It", "Let It Be", "Hey Jude", "Come Together",
  "Imagine", "Waterloo", "Fernando", "Mamma Mia", "Dancing Queen",
  "Baby One More Time", "Oops I Did It Again", "Toxic", "Poker Face",
  "Bad Romance", "Born This Way", "Roar", "Dark Horse", "Royals",
  "Locked Out of Heaven", "Grenade", "The Lazy Song", "Treasure",
  "Thinking Out Loud", "Perfect", "Castle on the Hill", "Galway Girl",
  "Levitating", "Don't Start Now", "Physical", "New Rules", "Electricity",
  "God is a Woman", "7 Rings", "thank u next", "positions", "drivers license",
  "good 4 u", "Olivia", "Vampire", "Flowers", "Cruel Summer",
  "Lover", "Anti-Hero", "Bejeweled", "Lavender Haze", "Karma",
  "Midnight Rain", "Snow on the Beach", "Marjorie", "Cowboy Like Me",
  "Watermelon Sugar", "Adore You", "Golden", "Falling", "Cherry",
  "As It Was", "Late Night Talking", "Matilda", "Music for a Sushi Restaurant",
  "Easy On Me", "Hello", "Someone Like You", "Skyfall", "Set Fire to the Rain",
  "Chasing Pavements", "Make You Feel My Love", "Water Under the Bridge",
];

export const SUGGESTION_POOL = Array.from(
  new Set([...SONGS.map(s => s.answer), ...DECOY_TITLES])
).sort((a, b) => a.localeCompare(b));

export const songlessGame = {
  id: "songless",
  name: "Lyric Line",
  description: "Guess the song from a cryptic description of its lyrics.",
  difficulty: "medium",
  maxScore: 100,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    return { ...SONGS[Math.floor(rng() * SONGS.length)] };
  },

  getPublicPuzzle(p) {
    return {
      hint1: p.hints[0],
      hint2: null,
      artist: p.artist,
      year: p.year,
      suggestions: SUGGESTION_POOL,
    };
  },

  validateAnswer(input, p) {
    const n = normText(input);
    return (p.aliases || [normText(p.answer)]).some(a => normText(a) === n);
  },

  getFeedback(input, p) {
    const correct = this.validateAnswer(input, p);
    return { correct, hint2: correct ? null : p.hints[1] };
  },

  scoreAnswer(input, p, ctx) {
    const correct = this.validateAnswer(input, p);
    const hintsUsed = ctx.hintsUsed || 0;
    const score = correct ? Math.max(30, 100 - hintsUsed * 30) : 0;
    return {
      score, correct, accuracy: correct ? 1 : 0,
      metadata: { answer: p.answer, artist: p.artist, hintsUsed },
    };
  },
};
