// Per-game in-progress state persistence (iteration 32).
//
// Saves a JSON blob to localStorage keyed by user+group+game+date so that
// leaving and returning to a game resumes from where the player left off.
//
// Cleared automatically when:
//   - The game is submitted (game-over)
//   - The day rolls over (old keys are not loaded — a date prefix mismatch
//     means the lookup just returns null and a fresh state starts)
//
// All games that want persistence should:
//   1. On mount, call `loadGameState(...)` and seed their state if non-null
//   2. Whenever local state changes, call `saveGameState(...)` to persist
//   3. On final submission, call `clearGameState(...)` from the player —
//      OR rely on DailyGames.jsx's centralized clear-on-submit hook

const PREFIX = "dgh.gamestate";

function key(userId, groupId, gameId, date) {
  return `${PREFIX}:${userId}:${groupId}:${gameId}:${date}`;
}

export function loadGameState(userId, groupId, gameId, date) {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key(userId, groupId, gameId, date));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveGameState(userId, groupId, gameId, date, state) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key(userId, groupId, gameId, date), JSON.stringify(state));
  } catch {
    // Storage full / blocked — silently no-op
  }
}

export function clearGameState(userId, groupId, gameId, date) {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(key(userId, groupId, gameId, date));
  } catch {}
}

// Garbage-collect old saved states (different dates) on app startup so
// localStorage doesn't grow unbounded over weeks of play.
export function cleanupOldGameStates(currentDate) {
  if (typeof window === "undefined") return;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX + ":") && !k.endsWith(":" + currentDate)) {
        keys.push(k);
      }
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {}
}
