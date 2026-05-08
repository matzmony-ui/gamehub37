// Dev-only utility: wipe today's puzzle cache + user submissions so the
// next request regenerates fresh puzzles with a new seed nonce. Enabled
// by setting `DEV_FRESH_PUZZLES=1` in the environment.
//
// How it works:
//   1. On server startup, if DEV_FRESH_PUZZLES is truthy, we generate a
//      per-startup random nonce and expose it via `devSeedNonce()`.
//   2. `dailySeed()` in each game uses `defaultDailySeed(gameId, date)`,
//      which produces "<gameId>::<date>". When the nonce is active, we
//      override the engine helper to append "::<nonce>" — changing the
//      seed string means a brand-new puzzle per startup.
//   3. We also delete today's DailyPuzzle rows + today's Submission rows
//      so any stale cached data is cleared and the user can replay games
//      that they already submitted under the previous seed.
//
// Safety:
//   - Only activates when DEV_FRESH_PUZZLES is set (never in production).
//   - Only touches rows dated "today" (UTC). Yesterday's data is preserved
//     for leaderboard/history purposes.
//   - All other users' sessions for today get wiped too, which is the
//     correct behavior for a dev-only flag. Don't use this in prod.

import { prisma } from "./db.js";
import { todayUTC } from "./games/engine.js";

let nonce = null;

export function isDevFreshMode() {
  return !!process.env.DEV_FRESH_PUZZLES && process.env.DEV_FRESH_PUZZLES !== "0";
}

export function devSeedNonce() {
  return nonce;
}

// Monkey-patches `defaultDailySeed` behavior via a wrapper. Games call
// `defaultDailySeed()` directly, so we instead export a new helper they
// *could* opt in to — but easier: in dev mode, we post-process the seed
// after the game returns it. See `saltSeed` below.
export function saltSeed(seed) {
  if (!isDevFreshMode() || !nonce) return seed;
  return `${seed}::${nonce}`;
}

export async function initDevFreshMode() {
  if (!isDevFreshMode()) return;

  // New nonce per startup. Short + readable for logs.
  nonce = Math.random().toString(36).slice(2, 8);

  const today = todayUTC();

  try {
    const deletedPuzzles = await prisma.dailyPuzzle.deleteMany({
      where: { date: today },
    });
    const deletedSubs = await prisma.submission.deleteMany({
      where: { date: today },
    });
    console.log(
      `🧪 DEV_FRESH_PUZZLES=1 — wiped ${deletedPuzzles.count} puzzles + ${deletedSubs.count} submissions for ${today}. Seed nonce: ${nonce}`
    );
  } catch (e) {
    console.warn("⚠️  DEV_FRESH_PUZZLES couldn't wipe today's rows:", e.message);
  }
}
