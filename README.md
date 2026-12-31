# Wisely

A personal savings wishlist. Set how much spending money you have, list what you want to buy, and Wisely splits the money across your items, highest priority first. Within the same priority, the more expensive item is funded first.

[Try the demo](https://wisely-next.vercel.app/demo)

## How it works

- **Your list** lives at `/`. By default it is saved in this browser (localStorage): there is no account, nobody else can see your list, and it doesn't sync between devices. Use **Backup → Export list** to save a copy, and **Import list** to restore it or move it to another browser.
- **With a server:** when `VITE_API_URL` is set, your list is stored with the [Wisely-Express](https://github.com/PGalicia/Wisely-Express) API instead (`GET /data` and `PUT /data`), and you sign in with Auth0 first. Only the account set as the server's owner can see the list.
  - Every request carries your access token. Sign-in uses rotating refresh tokens, so it lasts across reloads without asking again.
  - Saves go one at a time, always with the newest list, so a slow save can't overwrite a newer one. If a save fails, the header shows **Changes not saved** with **Retry**, and your changes stay on the page until a save succeeds.
  - **If your sign-in expires,** your changes stay on the page and are also kept in this browser. **Sign in again** opens a sign-in window over the page and then saves them. If the browser blocks the window, you sign in on Auth0's page instead, and when you come back Wisely offers to **Restore changes**. The same offer appears after a reload or a closed tab with unsaved changes.
  - Signed in, **Export list** and **Import list** are in the account menu, next to **Sign out**.
- **The demo** lives at `/demo`: sample items held in memory. Anyone can open it without signing in. Changes reset when you reload, and the demo never touches your saved list.
- All storage goes through `src/lib/repository.ts`: `localRepository`, `apiRepository` and `memoryRepository`.

This version replaces the earlier Next.js app, which used a GraphQL backend.

## Development

Vite, React, TypeScript, Tailwind v4 and shadcn/ui (Radix). The look is defined in `DESIGN.md`.

```sh
npm install
npm run dev      # http://127.0.0.1:3104/
npm run build    # type-checks, then builds to dist/
```

To use the API, copy `.env.example` to `.env.local` and restart `npm run dev`. It sets `VITE_API_URL` (for example `http://127.0.0.1:5001`) and the Auth0 settings `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID` and `VITE_AUTH0_AUDIENCE`. If any Auth0 setting is missing, the app says which one instead of showing the list. The API's `CORS_ORIGIN` must include `http://127.0.0.1:3104`.

Auth0 setup (Single Page Application, in the Auth0 dashboard):
- **Allowed Callback URLs**, **Allowed Logout URLs** and **Allowed Web Origins:** `http://127.0.0.1:3104` (plus your deployed URL, if any).
- **Refresh Token Rotation:** on. The API (`https://wisely-api`) needs **Allow Offline Access** on, so Auth0 issues refresh tokens.
- Wisely-Express's README covers the API side, including `OWNER_SUB`.

In development only, `?uiState=` shows each screen with sample data, without touching your saved list or Auth0:
- `empty`, `loading`, `error`, `worst`: the list's states.
- `signedOut`: the sign-in screen.
- `signedIn`: the signed-in app with its account menu.
- `sessionExpired`: saves fail as if the sign-in ended, until **Sign in again**.
- `forbidden`: signed in with an account that isn't the owner.
- `unsaved`: changes kept from an earlier visit, offered for restoring.

UI score (needs the app-ui-builder skill): `node ~/.claude/skills/app-ui-builder/scripts/score.mjs "http://127.0.0.1:3104/?uiState=signedIn" --config score.config.mjs --out .ui-score/round-1`
