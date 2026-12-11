# Wisely

A personal savings wishlist. Set how much spending money you have, list what you want to buy, and Wisely splits the money across your items, highest priority first. Within the same priority, the more expensive item is funded first.

[Try the demo](https://wisely-next.vercel.app/demo)

## How it works

- **Your list** lives at `/` and is saved in this browser (localStorage). There is no account and no server: nobody else can see your list, and it doesn't sync between devices. Use **Backup → Export list** to save a copy, and **Import list** to restore it or move it to another browser.
- **The demo** lives at `/demo`: sample items held in memory. Changes reset when you reload, and the demo never touches your saved list.
- All storage goes through `src/lib/repository.ts`, so a real API can replace localStorage in one place.

This version replaces the earlier Next.js app, which used Auth0 and a GraphQL backend ([Wisely-Express](https://github.com/PGalicia/Wisely-Express)).

## Development

Vite, React, TypeScript, Tailwind v4 and shadcn/ui (Radix). The look is defined in `DESIGN.md`.

```sh
npm install
npm run dev      # http://localhost:5173/
npm run build    # type-checks, then builds to dist/
```

In development only, `?uiState=empty|loading|error|worst` shows each screen state with sample data, without touching your saved list.

UI score (needs the app-ui-builder skill): `node ~/.claude/skills/app-ui-builder/scripts/score.mjs http://localhost:5173/ --config score.config.mjs --out .ui-score/round-1`
