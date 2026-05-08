# Iteration 08 — Sign-in polish, pre-game alerts, Reaction Time fix

> Original prompt from the user for this iteration.
> Kept alongside the code so future iterations have context on what was asked
> vs. what was shipped. See `PATCH_NOTES.md` (or the matching iteration's
> changelog) for what actually landed.

---

You are continuing an EXISTING Daily Games Hub project.

The app already includes:
- Working game system
- Multiple games (including Reaction Time)
- Authentication and group system
- Improved UI and animations

DO NOT rebuild anything. Extend and refine.

---

## 🎯 GOALS

1. Upgrade the sign-in page background (major visual improvement)
2. Standardize pre-game alert screens for time-based games
3. Fix and improve Reaction Time visuals

---

## 🎨 Sign-in page background (important)

Replace the current sign-in page background with a design inspired by the provided image:

Design requirements:

1. Background:
   - Use a vibrant gradient (purple → blue)
   - Add subtle decorative elements:
     - floating shapes (circles, game icons, puzzle pieces)
     - soft glow effects
   - Avoid clutter — keep focus on center card

2. Layout:
   - Center the sign-in card vertically and horizontally
   - Maintain strong contrast between background and card

3. Card styling:
   - White or slightly translucent background
   - Rounded corners (2xl)
   - Soft shadow
   - Clean input fields

4. Typography:
   - Large bold title
   - Clear hierarchy

5. Mobile optimization (VERY IMPORTANT):
   - Ensure everything scales perfectly
   - Reduce background noise on small screens
   - Keep inputs large and easy to tap
   - Avoid overflow / scrolling issues

6. Optional enhancements:
   - Slight animated background (slow gradient shift or floating shapes)
   - Subtle entrance animation for card

IMPORTANT:
Do NOT copy the image literally — recreate a similar style in a clean, modern, production-ready way.

---

## ⏱️ Time-based game alert screen (important)

Currently, Reaction Time already has a pre-game alert screen.

Extend this behavior to ALL time-based games.

1. Identify all time-based games (e.g.):
   - Reaction Time
   - Set
   - Fake Fact (if timed)
   - any other time-based games

2. Before the game starts, show a modal/screen:

Content:
   - Game title
   - Short explanation
   - Warning about time pressure
   - Scoring explanation:
     "Faster answers = higher score"

3. Add:
   - "Start Game" button
   - Timer ONLY starts after click

4. Reuse:
   - Existing Reaction Time alert component
   - Make it reusable across games

5. UX:
   - Smooth fade/scale animation
   - Mobile-friendly

---

## 🎮 Reaction Time game improvement

Fix and improve the main interaction:

1. The clickable button MUST:
   - Turn GREEN when it's time to click
   - Be visually obvious and satisfying

2. States:
   - Waiting → neutral color
   - Ready → GREEN (clear visual change)
   - Too early → RED feedback

3. Add:
   - subtle animation when turning green
   - quick feedback flash on click

4. Ensure:
   - No bug where color doesn't change
   - Works consistently across devices

---

## ✨ Extra polish (optional but recommended)

1. Add small sound effects:
   - start
   - success
   - failure

2. Add micro-animations:
   - button press
   - transitions

3. Keep everything performant on mobile

---

## 📁 Code requirements

- Reuse existing components
- Extract reusable "PreGameModal" component
- Do NOT duplicate logic
- Keep code modular and clean

---

## 🚀 Output

Provide:

1. Updated/added files only
2. Explanation of:
   - new background system
   - reusable alert screen
   - Reaction Time fix
3. Any components created

Ensure everything runs with:
`npm run dev`
