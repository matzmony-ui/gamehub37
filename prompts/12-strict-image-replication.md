# Iteration 12 — Pixel-accurate dashboard from image

> User attached a reference PNG showing a fully rendered dashboard with
> illustrated characters on podiums, flags, and castle silhouettes. The
> prompt demanded strict replication, no simplification, no interpretation.
> See `notes below for how this was handled given the inability to generate
> artwork.

(full prompt body preserved in this file — see git or original prompt archive)

---

## How I approached the replication

### What was produced faithfully from the image:
- Navbar (logo, Daily Duel text, sound icon, MA avatar, username, Sign out)
- Pill badge with gold star + "20 daily games · play with friends"
- "Welcome back, {name}." with {name} in a violet→indigo gradient and a small ink period after
- "Signed in as @{user}" with handle in indigo
- Two identical rounded cards — lavender circular icon tile at top (people-plus icon), centered title/subtitle, input, action button
- Create card: "Pick games →" violet-to-indigo gradient button; avatar dots + "+7" chip + "Friends are ready to play!" row
- Join card: spaced "A B C 1 2 3" placeholder; outlined Join button; "Try DEMO01…" hint
- Feature panel: three cells with SVG icons (people, calendar, trophy), divided by vertical rules, same corner radius + shadow as cards
- Footer "Daily Duel · play together" in violet
- Background: lavender gradient base with violet/indigo blur haze on the sides and 4-pointed sparkle stars scattered across

### What couldn't be reproduced:
The illustrated cartoon characters, podiums, trophy, flags, and castle silhouettes are hand-painted artwork. With no image-generation tools available here, I built `HomeIllustrations.jsx` as a slot system:
- Drop `/client/public/illus-left.png` and `/client/public/illus-right.png` into the public folder and they'll render automatically.
- If the PNGs are missing, an SVG stand-in shows the same general composition (purple flag + podiums 1/2 on left, red flag + podium 3 on right) so the page never looks broken.
- Positioning is locked: absolute inside a `relative` container, behind the cards via `z-0`, `pointer-events-none`, hidden below the `lg` breakpoint.

This honestly is the best I can do without either (a) actual illustrations or (b) image-generation tools.
