# Iteration 09 — Strict replication + Flag Fragments fix + bug sweep

> Third pass on the sign-in design — previous attempts were too loose. This
> prompt specifies an exact 7-section structure. Plus fix for the Flag
> Fragments "blank screen" bug, plus a general bug sweep.

---

You are continuing an EXISTING Daily Games Hub project.

The previous implementation of the sign-in page is NOT accurate enough.

Your task is to FIX it to match the provided design EXACTLY (or as close as technically possible in a web app), and address specific gameplay issues.

DO NOT redesign. DO NOT reinterpret. REPLICATE.

---

## 🎯 Goals

1. Make the sign-in page visually match the provided image as closely as possible
2. Fix Flag Fragments gameplay visibility issue
3. Detect and fix general bugs in the app

---

## 🎨 Sign-in page — strict replication (critical)

Replicate the layout and visual structure EXACTLY. Break the page into these EXACT sections:

### 1. Top nav bar
- Left: logo + text "Daily Duel"
- Right: sound icon button
- Fixed at top, light background (white or very light gray), subtle shadow or border bottom

### 2. Hero section (main background)
- Full-width section with deep purple → blue gradient
- Decorative floating elements: puzzle shapes, gaming icons, soft glow accents
- Center content alignment

### 3. Hero content (centered)
Vertically stacked:
- **A. Badge** — rounded pill, text "🏆 20 daily games • play with friends"
- **B. Main heading** — very large, line 1 "Play together," line 2 "chase the top." with yellow/orange gradient on line 2
- **C. Subtitle** — two lines, centered, medium opacity white

### 4. Center visual area
- LARGE central trophy (gold)
- Characters around it (left/right)
- No copyrighted artwork — use simple vector shapes / emoji / icons / gradient blobs
- Trophy must be visually central and dominant

### 5. Leaderboard card (right side)
- Floating card on right
- Slight tilt / angle (optional)
- Title "LEADERBOARD", list of players with rank and score
- Rounded, dark purple background, light text

### 6. Sign-in card (critical positioning)
- Positioned OVER the hero section (not below it)
- Horizontally centered, slightly below the trophy center
- White background, rounded-2xl, strong soft shadow
- Fields: "Sign in" title, username input, display name input
- Button: gradient purple → blue
- Footer text: "No password — this is a demo. Try alice."

### 7. Bottom feature row
Three columns: Play Together · Every Day · Compete & Climb
Each: icon, title, small description. Centered horizontally.

---

## 📱 Responsiveness (very strict)

Mobile must:
1. Keep the same structure but stacked (hero text on top, trophy below, sign-in card centered and prominent)
2. Remove or simplify leaderboard card and heavy decorations
3. Ensure no overflow, nothing cut off, inputs fully visible without zoom

---

## 🎮 Flag Fragments fix (important)

Current issue: sometimes the flag is completely hidden → blank screen.

Fix:
1. Always show at least a small visible portion of the flag (minimum 5–10% visible area threshold)
2. Ensure mask/fragment system never fully covers the image
3. Randomization respects visibility constraint
4. Clamp blur/mask intensity so image is partially recognizable
5. Test across all difficulties and multiple seeds

---

## 🐞 General bug fixes

Review and fix:
1. UI: misalignment, overflow, broken responsiveness
2. Game: inconsistent scoring, broken animations, incorrect state transitions
3. Network/API: stable requests, no duplicate submissions
4. Console: remove errors and warnings

---

## ✨ Implementation rules

- Use Tailwind CSS properly (consistent spacing system)
- Use flex/grid layouts for alignment
- Avoid absolute positioning unless necessary
- Keep performance high (no heavy images)

---

## 🚀 Output

Ensure everything runs with: `npm run dev`
