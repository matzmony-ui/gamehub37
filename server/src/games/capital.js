import { mulberry32, defaultDailySeed, normText } from "./engine.js";

// World capitals — used for both the daily puzzle pool AND as the
// autocomplete suggestion list shown to the client. Iteration 16 expanded
// the set from 20 → 100+ so the autocomplete feels comprehensive and the
// daily puzzle rotates through a wider range of countries.
//
// Schema: { country, flag, capital, aliases[] }
//   aliases  — accepted text variants (lowercased, diacritic-friendly)
const CAPITALS = [
  { country: "France", flag: "🇫🇷", capital: "Paris", aliases: ["paris"] },
  { country: "Japan", flag: "🇯🇵", capital: "Tokyo", aliases: ["tokyo"] },
  { country: "Egypt", flag: "🇪🇬", capital: "Cairo", aliases: ["cairo"] },
  { country: "Australia", flag: "🇦🇺", capital: "Canberra", aliases: ["canberra"] },
  { country: "Canada", flag: "🇨🇦", capital: "Ottawa", aliases: ["ottawa"] },
  { country: "Brazil", flag: "🇧🇷", capital: "Brasília", aliases: ["brasilia", "brasília"] },
  { country: "India", flag: "🇮🇳", capital: "New Delhi", aliases: ["new delhi", "delhi"] },
  { country: "Kenya", flag: "🇰🇪", capital: "Nairobi", aliases: ["nairobi"] },
  { country: "Norway", flag: "🇳🇴", capital: "Oslo", aliases: ["oslo"] },
  { country: "Thailand", flag: "🇹🇭", capital: "Bangkok", aliases: ["bangkok"] },
  { country: "Turkey", flag: "🇹🇷", capital: "Ankara", aliases: ["ankara"] },
  { country: "South Korea", flag: "🇰🇷", capital: "Seoul", aliases: ["seoul"] },
  { country: "Portugal", flag: "🇵🇹", capital: "Lisbon", aliases: ["lisbon", "lisboa"] },
  { country: "Greece", flag: "🇬🇷", capital: "Athens", aliases: ["athens"] },
  { country: "Argentina", flag: "🇦🇷", capital: "Buenos Aires", aliases: ["buenos aires"] },
  { country: "Netherlands", flag: "🇳🇱", capital: "Amsterdam", aliases: ["amsterdam"] },
  { country: "Sweden", flag: "🇸🇪", capital: "Stockholm", aliases: ["stockholm"] },
  { country: "Morocco", flag: "🇲🇦", capital: "Rabat", aliases: ["rabat"] },
  { country: "Vietnam", flag: "🇻🇳", capital: "Hanoi", aliases: ["hanoi"] },
  { country: "Poland", flag: "🇵🇱", capital: "Warsaw", aliases: ["warsaw", "warszawa"] },
  // Europe
  { country: "Germany", flag: "🇩🇪", capital: "Berlin", aliases: ["berlin"] },
  { country: "Italy", flag: "🇮🇹", capital: "Rome", aliases: ["rome", "roma"] },
  { country: "Spain", flag: "🇪🇸", capital: "Madrid", aliases: ["madrid"] },
  { country: "United Kingdom", flag: "🇬🇧", capital: "London", aliases: ["london"] },
  { country: "Ireland", flag: "🇮🇪", capital: "Dublin", aliases: ["dublin"] },
  { country: "Belgium", flag: "🇧🇪", capital: "Brussels", aliases: ["brussels", "bruxelles"] },
  { country: "Austria", flag: "🇦🇹", capital: "Vienna", aliases: ["vienna", "wien"] },
  { country: "Switzerland", flag: "🇨🇭", capital: "Bern", aliases: ["bern", "berne"] },
  { country: "Denmark", flag: "🇩🇰", capital: "Copenhagen", aliases: ["copenhagen", "københavn", "kobenhavn"] },
  { country: "Finland", flag: "🇫🇮", capital: "Helsinki", aliases: ["helsinki"] },
  { country: "Iceland", flag: "🇮🇸", capital: "Reykjavík", aliases: ["reykjavik", "reykjavík"] },
  { country: "Czech Republic", flag: "🇨🇿", capital: "Prague", aliases: ["prague", "praha"] },
  { country: "Hungary", flag: "🇭🇺", capital: "Budapest", aliases: ["budapest"] },
  { country: "Romania", flag: "🇷🇴", capital: "Bucharest", aliases: ["bucharest", "bucurești"] },
  { country: "Bulgaria", flag: "🇧🇬", capital: "Sofia", aliases: ["sofia"] },
  { country: "Serbia", flag: "🇷🇸", capital: "Belgrade", aliases: ["belgrade", "beograd"] },
  { country: "Croatia", flag: "🇭🇷", capital: "Zagreb", aliases: ["zagreb"] },
  { country: "Slovenia", flag: "🇸🇮", capital: "Ljubljana", aliases: ["ljubljana"] },
  { country: "Slovakia", flag: "🇸🇰", capital: "Bratislava", aliases: ["bratislava"] },
  { country: "Ukraine", flag: "🇺🇦", capital: "Kyiv", aliases: ["kyiv", "kiev"] },
  { country: "Russia", flag: "🇷🇺", capital: "Moscow", aliases: ["moscow", "moskva"] },
  { country: "Belarus", flag: "🇧🇾", capital: "Minsk", aliases: ["minsk"] },
  { country: "Estonia", flag: "🇪🇪", capital: "Tallinn", aliases: ["tallinn"] },
  { country: "Latvia", flag: "🇱🇻", capital: "Riga", aliases: ["riga"] },
  { country: "Lithuania", flag: "🇱🇹", capital: "Vilnius", aliases: ["vilnius"] },
  { country: "Luxembourg", flag: "🇱🇺", capital: "Luxembourg", aliases: ["luxembourg"] },
  { country: "Albania", flag: "🇦🇱", capital: "Tirana", aliases: ["tirana"] },
  { country: "Malta", flag: "🇲🇹", capital: "Valletta", aliases: ["valletta"] },

  // Americas
  { country: "United States", flag: "🇺🇸", capital: "Washington, D.C.", aliases: ["washington", "washington dc", "washington d.c.", "washington, d.c."] },
  { country: "Mexico", flag: "🇲🇽", capital: "Mexico City", aliases: ["mexico city", "ciudad de mexico", "ciudad de méxico"] },
  { country: "Chile", flag: "🇨🇱", capital: "Santiago", aliases: ["santiago"] },
  { country: "Colombia", flag: "🇨🇴", capital: "Bogotá", aliases: ["bogota", "bogotá"] },
  { country: "Peru", flag: "🇵🇪", capital: "Lima", aliases: ["lima"] },
  { country: "Venezuela", flag: "🇻🇪", capital: "Caracas", aliases: ["caracas"] },
  { country: "Uruguay", flag: "🇺🇾", capital: "Montevideo", aliases: ["montevideo"] },
  { country: "Ecuador", flag: "🇪🇨", capital: "Quito", aliases: ["quito"] },
  { country: "Bolivia", flag: "🇧🇴", capital: "Sucre", aliases: ["sucre", "la paz"] },
  { country: "Paraguay", flag: "🇵🇾", capital: "Asunción", aliases: ["asuncion", "asunción"] },
  { country: "Cuba", flag: "🇨🇺", capital: "Havana", aliases: ["havana", "la habana"] },
  { country: "Jamaica", flag: "🇯🇲", capital: "Kingston", aliases: ["kingston"] },

  // Africa
  { country: "South Africa", flag: "🇿🇦", capital: "Pretoria", aliases: ["pretoria"] },
  { country: "Nigeria", flag: "🇳🇬", capital: "Abuja", aliases: ["abuja"] },
  { country: "Ethiopia", flag: "🇪🇹", capital: "Addis Ababa", aliases: ["addis ababa"] },
  { country: "Ghana", flag: "🇬🇭", capital: "Accra", aliases: ["accra"] },
  { country: "Algeria", flag: "🇩🇿", capital: "Algiers", aliases: ["algiers"] },
  { country: "Tunisia", flag: "🇹🇳", capital: "Tunis", aliases: ["tunis"] },
  { country: "Senegal", flag: "🇸🇳", capital: "Dakar", aliases: ["dakar"] },
  { country: "Tanzania", flag: "🇹🇿", capital: "Dodoma", aliases: ["dodoma"] },
  { country: "Uganda", flag: "🇺🇬", capital: "Kampala", aliases: ["kampala"] },
  { country: "Zimbabwe", flag: "🇿🇼", capital: "Harare", aliases: ["harare"] },
  { country: "Angola", flag: "🇦🇴", capital: "Luanda", aliases: ["luanda"] },
  { country: "Sudan", flag: "🇸🇩", capital: "Khartoum", aliases: ["khartoum"] },

  // Middle East
  { country: "Israel", flag: "🇮🇱", capital: "Jerusalem", aliases: ["jerusalem"] },
  { country: "Saudi Arabia", flag: "🇸🇦", capital: "Riyadh", aliases: ["riyadh"] },
  { country: "United Arab Emirates", flag: "🇦🇪", capital: "Abu Dhabi", aliases: ["abu dhabi"] },
  { country: "Qatar", flag: "🇶🇦", capital: "Doha", aliases: ["doha"] },
  { country: "Iran", flag: "🇮🇷", capital: "Tehran", aliases: ["tehran"] },
  { country: "Iraq", flag: "🇮🇶", capital: "Baghdad", aliases: ["baghdad"] },
  { country: "Jordan", flag: "🇯🇴", capital: "Amman", aliases: ["amman"] },
  { country: "Lebanon", flag: "🇱🇧", capital: "Beirut", aliases: ["beirut"] },
  { country: "Syria", flag: "🇸🇾", capital: "Damascus", aliases: ["damascus"] },
  { country: "Yemen", flag: "🇾🇪", capital: "Sanaa", aliases: ["sanaa", "sana'a"] },
  { country: "Oman", flag: "🇴🇲", capital: "Muscat", aliases: ["muscat"] },
  { country: "Kuwait", flag: "🇰🇼", capital: "Kuwait City", aliases: ["kuwait city", "kuwait"] },

  // Asia
  { country: "China", flag: "🇨🇳", capital: "Beijing", aliases: ["beijing", "peking"] },
  { country: "Indonesia", flag: "🇮🇩", capital: "Jakarta", aliases: ["jakarta"] },
  { country: "Philippines", flag: "🇵🇭", capital: "Manila", aliases: ["manila"] },
  { country: "Malaysia", flag: "🇲🇾", capital: "Kuala Lumpur", aliases: ["kuala lumpur"] },
  { country: "Singapore", flag: "🇸🇬", capital: "Singapore", aliases: ["singapore"] },
  { country: "Pakistan", flag: "🇵🇰", capital: "Islamabad", aliases: ["islamabad"] },
  { country: "Bangladesh", flag: "🇧🇩", capital: "Dhaka", aliases: ["dhaka"] },
  { country: "Sri Lanka", flag: "🇱🇰", capital: "Colombo", aliases: ["colombo", "sri jayawardenepura kotte"] },
  { country: "Nepal", flag: "🇳🇵", capital: "Kathmandu", aliases: ["kathmandu"] },
  { country: "Mongolia", flag: "🇲🇳", capital: "Ulaanbaatar", aliases: ["ulaanbaatar"] },
  { country: "Kazakhstan", flag: "🇰🇿", capital: "Astana", aliases: ["astana", "nur-sultan"] },
  { country: "Uzbekistan", flag: "🇺🇿", capital: "Tashkent", aliases: ["tashkent"] },
  { country: "Afghanistan", flag: "🇦🇫", capital: "Kabul", aliases: ["kabul"] },
  { country: "Myanmar", flag: "🇲🇲", capital: "Naypyidaw", aliases: ["naypyidaw", "naypyitaw"] },
  { country: "Cambodia", flag: "🇰🇭", capital: "Phnom Penh", aliases: ["phnom penh"] },
  { country: "Laos", flag: "🇱🇦", capital: "Vientiane", aliases: ["vientiane"] },
  { country: "North Korea", flag: "🇰🇵", capital: "Pyongyang", aliases: ["pyongyang"] },
  { country: "Taiwan", flag: "🇹🇼", capital: "Taipei", aliases: ["taipei"] },

  // Oceania
  { country: "New Zealand", flag: "🇳🇿", capital: "Wellington", aliases: ["wellington"] },
  { country: "Fiji", flag: "🇫🇯", capital: "Suva", aliases: ["suva"] },
  { country: "Papua New Guinea", flag: "🇵🇬", capital: "Port Moresby", aliases: ["port moresby"] },
];

// Flat suggestion pool for the autocomplete dropdown. Every capital name
// and each country name so users can recognize either when scrolling.
// The server exposes this via `getPublicPuzzle` and the client filters
// locally for instant feedback.
const SUGGESTION_POOL = Array.from(
  new Set(CAPITALS.map((c) => c.capital))
).sort((a, b) => a.localeCompare(b));

export const capitalGame = {
  id: "capital",
  name: "Guess the Capital",
  description: "Name the capital city of the given country.",
  difficulty: "easy",
  maxScore: 100,

  dailySeed(date) { return defaultDailySeed(this.id, date); },

  generatePuzzle(seed) {
    const rng = mulberry32(seed);
    const pick = CAPITALS[Math.floor(rng() * CAPITALS.length)];
    return { ...pick };
  },

  getPublicPuzzle(p) {
    return {
      country: p.country,
      flag: p.flag,
      // Full world-capitals list fed to the client's SuggestionInput.
      // Client filters client-side so the dropdown updates instantly.
      suggestions: SUGGESTION_POOL,
    };
  },

  validateAnswer(input, p) {
    const n = normText(input);
    return p.aliases.some((a) => normText(a) === n);
  },
  getFeedback(input, p) { return { correct: this.validateAnswer(input, p) }; },

  scoreAnswer(input, p, ctx) {
    const correct = this.validateAnswer(input, p);
    const guesses = Math.max(1, ctx.guesses || 1);
    const score = correct ? Math.max(30, 100 - (guesses - 1) * 25) : 0;
    return {
      score, correct,
      accuracy: correct ? 1 / guesses : 0,
      metadata: { answer: p.capital, guesses },
    };
  },
};
