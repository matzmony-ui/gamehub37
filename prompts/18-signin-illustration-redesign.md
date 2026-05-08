# Iteration 18 — Sign-in page illustration redesign

> Replace the generic emoji-icon decorations with a competitive podium scene
> that instantly communicates the app's core themes: competition, friends,
> leaderboards, and puzzle games.

## Goals

1. Replace floating emoji icons (🎮 🧩 🎯 🟩 🔤) with thematic puzzle SVGs
2. Replace the emoji trophy + character blob visual with a proper podium scene SVG
3. Keep all text, layout, inputs, buttons, and functionality unchanged

## What the new scene includes

**Competition:** Three players facing forward on ranked podium blocks with rank number badges. Score bubbles show "450 pts / 380 pts / 340 pts" above each player.

**Friends:** Three distinct colored avatar circles (purple #1, green #2, orange #3) with simple animated faces — smile, determined, happy. Side by side, each with their own personality color.

**Leaderboard:** Podium blocks in height order (center tallest for #1, left middle for #2, right shortest for #3) with gold/silver/bronze gradients and rank numbers.

**Puzzle games:** Background floating elements: a 5-tile Wordle-style row (colored green/purple/grey), a 2×2 Connections grid (purple/green/orange/pink), an "A" letter tile, question mark "?" characters, and sparkle star shapes.

All implemented as a single SVG (`PodiumScene`) with inline `animate-float` classes at staggered delays. No external images or assets.
