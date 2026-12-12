# Bubsy — Grid Planner

Instagram-style feed planner. Plan a grid of posts (including carousels), pin up to three posts to the top, preview how a post will look, and save captions — all locally on device.

## Quick start

```bash
npm install
npx expo start
```

Then open in iOS Simulator, Android emulator, or Expo Go.

```bash
npm run test:ci          # full test suite (CI-friendly)
npm run test:regression  # regression suite only
npm test                 # watch mode
```

## App map

| Path | Purpose |
| --- | --- |
| `app/index.tsx` | Home feed grid + floating add button |
| `app/image/[key].tsx` | Post detail / Instagram-style preview |
| `app/settings.tsx` | Handle, avatar, aspect ratio, developer mode |
| `components/` | Grid, carousel, profile header, reorder UI |
| `theme/` | Shared light/dark colors (`useTheme()`, `palette`) |
| `types/` | `ImageData`, `Profile`, aspect-ratio helpers |
| `utils/` | Storage, image files, caption/pin/avatar edits |
| `constants/storage.ts` | AsyncStorage key names |
| `__tests__/regression/` | Guards for bugs we’ve already hit |

## Data model

Posts are stored as `ImageData[]`:

- `photos[]` — one or more images (carousel when length > 1)
- `caption` — editable from post detail
- `pinned` — max 3; pinned posts stay at the top and can’t be dragged
- `disabledDrag` / `disabledReSorted` — kept in sync with `pinned`

Profile (`handle`, avatar, aspect ratio, developer mode) is separate.

### Persistence

| Key | Contents |
| --- | --- |
| `imageData` | Feed posts (`STORAGE_KEYS.feed`) |
| `profile` | Settings / profile (`STORAGE_KEYS.profile`) |

Native builds copy picked images into `documentDirectory/images/`. Web keeps picker `uri`s on each photo because there is no documents directory.

Load/save the feed through `utils/feedStorage.ts` so migration stays in one place.

## Important behaviors

- **Aspect ratio** — set in Settings; grid tiles and detail media both use `resolvePostAspectRatio`.
- **New posts** — inserted just below any pinned posts (`insertPostAfterPinned`).
- **Captions** — tap caption on detail → edit screen → header Save. Logic lives in `utils/captionEdits.ts` (don’t mutate posts in place).
- **Theme** — change colors in `theme/colors.ts` only.
- **Developer mode** — Settings toggle; shows debug borders + clear/log tools on the home screen.

## Shared helpers worth knowing

- `utils/pickImages.ts` — image library → stored `PostPhoto[]`
- `utils/postEdits.ts` — create / pin / reorder / append / remove posts
- `utils/captionEdits.ts` — caption display + immutable updates
- `utils/avatarEdits.ts` — draft avatar session (save vs discard file deletes)
- `utils/gridBadges.ts` — when to show the carousel badge on a grid tile

## Project notes

- Expo Router file-based navigation (`app/`)
- Deep link scheme: `bubsy`
- Bundle id: `com.jakegrella.gridplanner`
- EAS project id is in `app.json` → `extra.eas.projectId`
