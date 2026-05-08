# Iteration 08b — Sign-in must match the provided design

> Revised prompt. The first attempt (08a) implemented the general vibe but
> missed the specific hero layout (title with yellow/orange highlighted second
> line, leaderboard preview card, celebration trophy section). This prompt
> asks for near-visual match to the provided reference image.

---

You are continuing an EXISTING Daily Games Hub project.

The app already includes:
- Working game system
- Multiple games
- Authentication and groups
- Existing UI system

DO NOT rebuild anything. Extend and refine.

---

## 🎯 Goals

1. Make the sign-in page look VERY CLOSE to the provided design
2. Ensure it works perfectly on both desktop and mobile
3. Standardize time-based game alert screens
4. Fix and improve Reaction Time visuals

---

## 🎨 Sign-in page (high priority — match design closely)

Recreate the sign-in page to look as close as possible to the provided image.

IMPORTANT:
- This is NOT just inspiration — aim for near visual match
- However, adapt where necessary for responsiveness and code simplicity

---

## 🔵 Background

1. Use a strong purple/blue gradient background:
   - Deep purple on edges
   - Brighter blue/purple toward center
2. Add decorative elements similar to the image:
   - soft glowing shapes
   - floating icons (game-related)
   - subtle gradients and blobs
3. Add depth:
   - light vignette effect
   - layered background feel
4. Keep performance in mind:
   - Prefer CSS gradients + simple shapes over heavy images

---

## 🏆 Hero section (top area)

1. Title:
   - Large, bold text:
     "Play together,"
     "chase the top."
   - Second line highlighted (yellow/orange gradient)
2. Subtitle:
   - Smaller descriptive text under title
3. Top badge:
   - Rounded pill
   - Example: "🏆 20 daily games • play with friends"
4. Optional:
   - Right-side leaderboard preview card (simplified if needed)

---

## 🧾 Sign-in card

1. Position: centered on screen (slightly lower than exact center like in image)
2. Style: white or very light background, rounded corners (2xl), soft shadow, clean modern look
3. Fields: Username input, Display name input
4. Button: gradient (purple → blue), rounded, full width, clear CTA ("Continue")
5. Footer note: small helper text like "No password — this is a demo. Try alice."

---

## 👥 Character / illustration area

The image includes characters and a trophy.

Implementation rules:
1. Do NOT use copyrighted illustrations directly
2. Instead: simple vector-style replacements OR abstract shapes + icons OR emoji-based decorative elements
3. Keep the composition: central "celebration" feel, bottom visual weight

---

## 📱 Responsiveness (critical)

Mobile must feel as good or better than desktop:
1. On mobile: stack everything vertically, reduce hero text size slightly, keep sign-in card prominent, remove or simplify heavy decorations
2. Ensure: no overflow, no horizontal scroll, inputs large and easy to tap
3. Use responsive Tailwind classes and conditional rendering for heavy elements

---

## 🎬 Animations (subtle)

1. Page load: fade + slight upward motion
2. Background: very slow gradient shift OR floating elements
3. Card: slight scale-in animation

Keep animations lightweight.

---

## ⏱️ Time-based game alert screen

1. Reuse Reaction Time pre-game screen
2. Extract reusable component (PreGameModal)
3. Apply to ALL time-based games: Reaction Time, Set, Fake Fact, others
4. Content: title, short explanation, "Faster answers = higher score", Start button
5. Timer starts ONLY after clicking start

---

## 🎮 Reaction Time fix

1. Button must clearly change to GREEN when clickable
2. States: Waiting → neutral; Ready → GREEN; Too early → RED
3. Add smooth color transition and quick feedback animation
4. Fix bug where color sometimes doesn't update

---

## 📁 Code requirements

- Reuse existing components
- Keep everything modular
- Avoid duplication
- Optimize for performance

---

## 🚀 Output

Ensure everything runs with:
`npm run dev`
