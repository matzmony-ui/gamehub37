# Iteration 10 — Shared AppBackground, dedicated Create Group page

> The dashboard has an attractive scenery background (hills + castle,
> characters, floating icons on a light gradient). The Create Group flow
> previously lived as an inline form inside the dashboard — on its own it
> would have just appeared on a blank slate panel. This prompt asks for the
> background to be extracted into a reusable component and the Create Group
> flow moved to its own page that shares the same background.

---

You are continuing an EXISTING Daily Games Hub project.

The app already has a well-designed screen (dashboard / home after login) with a specific background style:
- soft light gradient background
- subtle illustrated scenery (mountains/castle style)
- decorative characters on sides
- floating icons and shapes

Your task is to reuse that EXACT background system for the "Create a Group" page.

---

## 🎯 Goals

1. Make the "Create a Group" page use the EXACT SAME background as the current main/dashboard screen
2. Ensure visual consistency across the app
3. Do NOT redesign or simplify — reuse

---

## 🎨 Background (critical — must match exactly)

The background must be IDENTICAL in colors, gradients, layout, decorative elements, and spacing.

DO NOT create a new gradient, simplify the design, remove elements, or approximate the look.

INSTEAD: extract the existing background into a reusable component.

---

## 🧩 Implementation

1. Locate the current page that already uses this background (dashboard / home screen)
2. Extract background into a reusable component: `<AppBackground />` or `<HeroBackground />`
3. This component must include: gradient layers, background illustrations, floating icons, positioning logic
4. Wrap BOTH pages with it: dashboard page (existing), create group page (new)

---

## 📄 Create Group page content

Keep the existing create-group functionality, but:
1. Place content inside the SAME layout system: centered content container, consistent max-width, proper spacing
2. Cards (like "Create group") use the same style as dashboard cards: rounded corners, soft shadow, light background
3. Maintain visual hierarchy: title at top, form centered, actions clear

---

## 📱 Responsiveness

1. Background scales correctly on mobile
2. Decorative elements do NOT overlap form inputs
3. Performance remains smooth
4. If needed, hide or reduce some background elements on small screens — but keep the overall look identical

---

## ✨ Consistency rules

Everything must feel like ONE system: same spacing scale, same card styles, same font usage, same color tokens.

---

## 🐞 Bug prevention

- Background does not block clicks
- Z-index layering is correct
- No overflow or scroll issues
- No duplicated background rendering

---

## 🚀 Output

Provide the reusable background component, updated create group page, and any small layout adjustments. Ensure everything runs with `npm run dev`.
