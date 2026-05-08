# Iteration 16 — Navigation bug fix, Capital autocomplete, Group Dashboard background

## Goals

1. **Critical bug — game selection navigation:** clicking Play on any game card on the Group Dashboard always opened the first game instead of the selected one
2. **Guess the Capital** — add autocomplete dropdown with all world capitals
3. **Group Dashboard background** — replace plain background with themed atmosphere

(Full prompt text preserved in iteration history.)

## Root cause of the navigation bug

`GroupDashboard.jsx` line 172 had every game card linking to the same URL:

```jsx
<Link to={`/group/${group.id}/games`}>...
```

No gameId in the URL meant `DailyGames.jsx` just fell through to "firstUnplayed", which is always the same game. Fix: put the gameId in a `?game=<id>` query param and read it back.
