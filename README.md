# Wisely

A personal savings wishlist. Set how much spending money you have, list what you want to buy, and Wisely splits the money across your items, highest priority first. Within the same priority, the more expensive item is funded first.

[Try the demo](https://wisely-next.vercel.app/demo)

## How it works

- **Your list** lives at `/`. By default it is saved in this browser (localStorage): there is no account, nobody else can see your list, and it doesn't sync between devices. Use **Backup → Export list** to save a copy, and **Import list** to restore it or move it to another browser.
- **With a server:** when `VITE_API_URL` is set, your list is stored with the [Wisely-Express](https://github.com/PGalicia/Wisely-Express) API instead (`GET /data` and `PUT /data`). Saves go one at a time, always with the newest list, so a slow save can't overwrite a newer one. If a save fails, the header shows **Changes not saved** with **Retry**, and your changes stay on the page until a save succeeds.
- **The demo** lives at `/demo`: sample items held in memory. Changes reset when you reload, and the demo never touches your saved list.
- All storage goes through `src/lib/repository.ts`: `localRepository`, `apiRepository` and `memoryRepository`.

This version replaces the earlier Next.js app, which used Auth0 and a GraphQL backend.

## Development

Vite, React, TypeScript, Tailwind v4 and shadcn/ui (Radix). The look is defined in `DESIGN.md`.

```sh
npm install
npm run dev      # http://127.0.0.1:3104/
npm run build    # type-checks, then builds to dist/
```

To use the API, copy `.env.example` to `.env.local` and set `VITE_API_URL` (for example `http://127.0.0.1:5001`). The API's `CORS_ORIGIN` must include `http://127.0.0.1:3104`. Restart `npm run dev` after changing it.

In development only, `?uiState=empty|loading|error|worst` shows each screen state with sample data, without touching your saved list.

UI score (needs the app-ui-builder skill): `node ~/.claude/skills/app-ui-builder/scripts/score.mjs http://127.0.0.1:3104/ --config score.config.mjs --out .ui-score/round-1`
