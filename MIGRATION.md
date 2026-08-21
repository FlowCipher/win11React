# Migration Notes

This document details the modernization work performed on the `fix/migration` branch:
Node 22 tooling, a full JavaScript → TypeScript migration, the Spotify fix, image
resilience, and the accessibility/structure improvements made so far.

## Scope

| Goal | Status |
|------|--------|
| Migrate to Node 22 | ✅ Complete |
| Migrate the code to TypeScript | ✅ Complete (0 `.js`/`.jsx` in active source) |
| Fix the Spotify app | ✅ Complete (official embed) |
| Fix images not loading | ✅ Complete (base-aware URLs + fallback + CI check) |
| Reorganize apps / state / data / animations | 🟡 Partial |
| Fix accessibility | 🟡 Partial |

## Verification

Everything below passes under Node 22:

```bash
npm ci
npm run check   # typecheck + asset validation + production build
npm run start   # dev server (Vite) at http://localhost:5173
```

`npm run check` runs, in order:

1. `tsc --noEmit` — strict type checking (0 errors)
2. `node scripts/check-assets.mjs` — validates every app-registry icon and document asset exists (case-sensitive)
3. `vite build` — production build + PWA generation

---

## 1. Node 22 & toolchain

- Added [`.nvmrc`](.nvmrc) pinned to `22` and `engines` in [`package.json`](package.json)
  (`node >=22.12 <23`, `npm >=10`).
- All six Node-provisioning GitHub workflows now read the version from `.nvmrc`
  via `node-version-file` instead of a hardcoded Node 16.
- Removed the dormant Create React App path (`react-scripts`, `eslint-config-react-app`,
  the `turbuild` script, and the `eslintConfig` block). Vite is the single build system.
- Upgraded the build/runtime tooling to Node-22-compatible releases:
  - `vite` 3 → **8**, `@vitejs/plugin-react` → **6**, `vite-plugin-pwa` → **1.3**
  - `react-redux` 8 → **9**, added `@reduxjs/toolkit` **2**
  - added `typescript` **7**, `@types/node` **22**, `@types/react` / `@types/react-dom` **18**
- Converted `vite.config.js` → [`vite.config.ts`](vite.config.ts) and raised the PWA
  precache limit (`maximumFileSizeToCacheInBytes`) so the app shell keeps working offline
  under the new bundler.

## 2. TypeScript migration

The entire active `src/` tree is now TypeScript. **0** `.js`/`.jsx` files remain
(the only `*.js.bak` files are archived originals, intentionally excluded).

Added strict configuration:

- [`tsconfig.json`](tsconfig.json) — `strict: true`, `allowJs` (transitional), `checkJs: false`,
  `jsx: react-jsx`, `moduleResolution: Bundler`, `resolveJsonModule`, `isolatedModules`.
- [`src/vite-env.d.ts`](src/vite-env.d.ts) — Vite client types.
- [`src/types/shims.d.ts`](src/types/shims.d.ts) — ambient declarations for untyped
  modules (`i18next-xhr-backend`, `translation-check`, `@win11react/react-canvas-draw`,
  `react-lazy-load-image-component`) and runtime globals
  (`Window.pythonRunner/pythonResult/onstart/dycalendar`, `Navigator.getBattery`).

### What was converted

- **State:** all 11 reducers under [`src/reducers/`](src/reducers) → `.ts`, sharing a
  [`LegacyAction`](src/reducers/action.ts) type.
- **Logic:** [`src/actions/index.ts`](src/actions/index.ts), [`src/components/login.ts`](src/components/login.ts).
- **Apps:** every component in [`src/containers/applications/`](src/containers/applications)
  (calculator, camera, discord, edge, explorer, getstarted, notepad, settings, store,
  taskmanager, terminal, whiteboard) plus `draft`, the applications `index`, and
  `containers/background`.
- **Shell:** [`App.tsx`](src/App.tsx), [`index.tsx`](src/index.tsx), context menu, taskbar,
  start menu / panes / widgets, and the shared [`utils/general.tsx`](src/utils/general.tsx)
  (`Icon`, `Image`, `ToolBar`, `SnapScreen`, `LazyComponent`).
- **Data/utilities:** [`utils/apps.ts`](src/utils/apps.ts) (typed `AppDefinition`),
  `utils/bin.ts`, `utils/index.ts`, and a new `utils/string.ts` (replacing the old
  `String.prototype` extensions).

### Conventions used

- **Typed Redux hooks.** react-redux 9 removed `DefaultRootState`, so components import
  `useAppSelector`/`useAppDispatch` from [`src/app/hooks.ts`](src/app/hooks.ts), aliased to
  keep existing call sites unchanged:
  ```ts
  import { useAppSelector as useSelector, useAppDispatch as useDispatch } from "../app/hooks";
  ```
- Shared view-component props (`Icon`, `Image`, etc.) are typed permissively (`any`) to
  avoid a type cascade across hundreds of call sites. These are candidates for tighter
  interfaces later.
- Behavior-preserving fixes applied consistently: `frameborder`→`frameBorder`,
  string `tabIndex`→number, custom `value` div attributes preserved via
  `{...({ value } as any)}`, custom CSS properties (`--prefix`, `--backgrad`, …) via
  `as React.CSSProperties`, and typed handlers using `undefined` instead of `null`.

### Real bugs fixed during migration

- `app.pwa == False` (an undefined identifier / runtime `ReferenceError`) → `false`
  in [`src/actions/index.ts`](src/actions/index.ts).
- Duplicate `var thm` declaration corrected in the same file.
- Deprecated `Date.prototype.setYear` → `setFullYear` in the widgets/actions code.
- Nullable `localStorage` reads are now guarded.

## 3. State store

- [`src/app/store.ts`](src/app/store.ts) replaces the legacy `createStore` with Redux
  Toolkit's `configureStore`, exporting typed `RootState` and `AppDispatch`.
- The existing reducers are wrapped through a `legacyReducer` adapter so **all root state
  keys and action strings are preserved exactly** — no UI behavior changed.
- The immutability/serializability dev checks are currently **off** because some legacy
  reducers mutate nested state and the file explorer stores a class instance. These will be
  re-enabled per-slice as reducers are migrated to real RTK slices (see Follow-ups).

## 4. Spotify fix

The Spotify app previously depended on an unofficial JioSaavn API (`dev.saavn.me`) plus a
custom audio player, which was failing.

- Replaced it with [`src/apps/spotify/SpotifyApp.tsx`](src/apps/spotify/SpotifyApp.tsx),
  which keeps the existing window frame/toolbar but renders Spotify's **official embed**
  iframe (descriptive title, restrictive `allow`, lazy loading, open-in-Spotify fallback).
- The embed URI is configurable via `VITE_SPOTIFY_EMBED_URI` with a public-playlist default.
- Removed the JioSaavn service, the stale song catalog, the custom player state, and the
  now-unused `react-player` dependency — trimming a significant amount of JS/CSS from the bundle.

## 5. Images not loading

- Added a base-aware URL helper, [`src/shared/assets/publicAsset.ts`](src/shared/assets/publicAsset.ts),
  so local `img/…` references resolve correctly regardless of deployment sub-path.
- The shared `Image`/`Icon` components now use a **loop-safe fallback**: a failed image
  swaps to a local placeholder once, then hides rather than retrying forever.
- Made document/static asset URLs in [`index.html`](index.html) base-relative.
- Added [`scripts/check-assets.mjs`](scripts/check-assets.mjs), wired into `npm run check`,
  which fails the build if any app-registry icon or document asset is missing (case-sensitive,
  matching Linux CI).

## 6. Accessibility (partial)

Done:

- Window controls (minimize/maximize/close) have descriptive `aria-label`s.
- Shared interactive `Icon`/`Image` wrappers support keyboard activation (Enter/Space) and
  accessible labels; decorative images stay `alt=""`.
- Taskbar and context menus: keyboard operation, roles, and a `currentTarget` dispatch fix
  (so nested icon clicks dispatch reliably for both mouse and keyboard).
- Global `:focus-visible` styling and a `prefers-reduced-motion: reduce` rule in
  [`src/index.css`](src/index.css).

Not yet done — see Follow-ups.

## 7. Tauri

- Corrected the commands/paths in [`src-tauri/tauri.conf.json`](src-tauri/tauri.conf.json)
  to invoke the real Vite dev/build scripts.
- Kept Tauri 1 (compatibility only). A Tauri 2 upgrade was intentionally **not** bundled
  into this migration.

---

## Follow-ups (not done)

These remain open from the original request and are good next steps:

- **Full Redux Toolkit slices.** Convert the `legacyReducer`-wrapped reducers into real
  `createSlice` feature slices and re-enable the immutable/serializable checks.
- **App/data/animation reorganization.** Only Spotify was relocated under `src/apps/`.
  Moving each built-in app into `src/apps/<app>/` with co-located data/styles, and
  consolidating animation tokens, is still pending.
- **Comprehensive accessibility pass.** Landmarks, arrow-key menu navigation, dialog focus
  traps across every app, and automated `axe`/Testing-Library coverage.
- **Tighten `any` view props** into explicit component interfaces.
- **Optional:** silence the Vite config-loader warning by setting `"type": "module"`
  (note: this also affects `postcss.config.js` / `tailwind.config.js`).
