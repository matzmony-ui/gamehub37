# Iteration 11 — Dashboard to match the provided React reference

> This prompt arrived as a full React component — a literal reference of how
> the signed-in dashboard should look. Structure: NavBar, badge, hero
> headline, Create + Join cards side-by-side, three-feature row below, on
> top of a light indigo gradient with a castle and floating game icons.

---

(User handed a full `CreateGroupPage` component: indigo gradient background with radial glow, hills, castle emoji, floating game icons; NavBar with logo, 🔊 button, user chip, Sign out; pill badge "⭐ 20 daily games • play with friends"; hero headline "Welcome back, matar." with "matar" in a purple→blue gradient; two glass cards side-by-side — Create with a Group name input and "Pick games →" button, Join with a 6-char code input; three-feature row: Play Together / Every Day / Compete & Climb; float keyframe animation for icons.)

### Direction taken

- Background extracted into the shared `AppBackground` component (reusing the pattern from iteration 10).
- Signed-in `Home.jsx` rebuilt to mirror the reference structure (pill, headline, two cards, feature row).
- The Create card on the dashboard is an **entry point**, not the full flow: it has the name input and "Pick games →" button from the reference, but clicking it navigates to `/create-group` (the dedicated page from iteration 10) with the name preset so step 2 opens immediately.
- Hardcoded "matar" / "MA" in the reference wired to real `useSession()` data.
- Float animation already existed in `tailwind.config.js` — reused it instead of inlining a `<style>` tag.
