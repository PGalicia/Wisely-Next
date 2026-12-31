# Wisely-Next

## UI changes

`DESIGN.md` is the design source of truth. If the **app-ui-builder** skill is available, use it for UI work. If not, follow `DESIGN.md` and the checklist below.

How much checking a change needs:
- **New screen, feature or dialog, or a change to a shared component:** full check. With the skill, a scored round (pass bar 80, no failed tasks). Without it, the whole checklist at every width.
- **Small UI change** (one component's style, a layout tweak, a new field): follow `DESIGN.md` and the checklist, then run the task tests only (below) or check the affected screen by hand.
- **Copy-only change:** no check needed.

Checklist:
- Every field has a visible label; errors sit next to the field, say how to fix it, and focus moves to the first invalid field.
- Real buttons and links only; visible focus ring; 44px tap targets on phones; text contrast 4.5:1, placeholders included.
- Every screen handles empty, loading, error and worst-case data. Preview them at http://127.0.0.1:3104/?uiState=empty|loading|error|worst, and the sign-in screens at ?uiState=signedOut|signedIn|sessionExpired|forbidden|unsaved. Previews stay in memory: they never write to localStorage, the API or Auth0.
- Check 1440, 1366, 768 and 390 wide: no sideways scroll, nothing clipped.
- Destructive actions ask for confirmation or offer Undo.
- A new pattern goes into `DESIGN.md` (tagged "not yet confirmed"); a departure from `DESIGN.md` needs the owner's approval and goes under `## Exceptions`.
- A new main job gets a task in `score.config.mjs`.

Running checks:
- Start with `npm run dev` and open http://127.0.0.1:3104/. Score against `http://127.0.0.1:3104/?uiState=signedIn`, the signed-in app with sample data.
- Task tests, if the app-ui-builder skill is installed: `node ~/.claude/skills/app-ui-builder/scripts/score.mjs "http://127.0.0.1:3104/?uiState=signedIn" --config score.config.mjs --only tasks`. Results go to `.ui-score/` (gitignored).
