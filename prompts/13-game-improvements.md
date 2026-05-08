# Iteration 13 — Per-game improvements (emoji autocomplete, clues, harder sequences, etc.)

> Big prompt covering 10 game-specific changes plus global UX improvements.
> User chose to skip audio games this round (would require real licensed
> audio clips or public-domain workarounds).

---

You are continuing development of the existing Daily Duel web app.
Do NOT rewrite the project. Extend and improve the current implementation cleanly.

## Goals per game

1. **Emoji Phrase** — autocomplete dropdown while typing
2. **Flag Fragments** — never show a blank screen (already fixed in iter 09)
3. **Melody Riddle / Sound Guess** — real songs (skipped this round)
4. **Anagram Hunt** — clue system (reveal-letter, score penalty)
5. **Guess the Capital** — show correct answer after submit
6. **Odd One Out** — show explanation after answer
7. **Number Sequence** — tiered difficulty (easy / medium / hard) with real patterns
8. **Category Blitz** — instructions no longer spoil the category
9. **Pixel Guess** — autocomplete dropdown while typing

## Global improvements
- Instant feedback (already implemented via `FeedbackFlash` in iter 10)
- Result screen consistency (all games now show correct answer via `ResultDetails`)
- Reusable components: `SuggestionInput`, `ClueButton`, `ResultPanel`

## What was skipped
- Melody Riddle / Sound Guess: user chose to defer these. Requires licensed audio or a public-domain workaround. Next iteration will wire up a manifest-based audio loader with play / loading / replay / overlap-prevention UX.
