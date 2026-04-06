# My Todos — React Native (Expo + TypeScript)

A beginner-friendly **Todo List** app built with **Expo** (managed workflow), **TypeScript**, and **AsyncStorage** for on-device persistence. All UI lives in [`App.tsx`](App.tsx).

## Prerequisites

- **Node.js** (Expo SDK 54 recommends Node **≥ 20.19.4**; upgrade if you see engine warnings)
- **npm** (comes with Node)
- **Expo Go** on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

## Setup (first time)

```bash
# From this folder (project root)
npm install
npx expo install @react-native-async-storage/async-storage   # already in package.json if you cloned this repo
```

## Run the app

```bash
npx expo start
```

- **Phone (Expo Go):** Scan the QR code from the terminal.  
  - **Android:** Camera or Expo Go scanner  
  - **iOS:** Camera app (opens Expo Go)
- **Android emulator:** press `a` in the terminal (with Android Studio / emulator set up)
- **iOS Simulator (macOS only):** press `i`
- **Web:** press `w` (optional)

### Stop / restart dev server

- **Stop:** `Ctrl+C` in the terminal
- **Start again:** `npx expo start`
- **Reload app:** shake device → Reload, or press `r` in the terminal

### Useful commands

| Command | Purpose |
|--------|---------|
| `npx expo start` | Dev server + QR code |
| `npx expo start --clear` | Clear Metro cache if something looks stuck |
| `npm run android` / `ios` / `web` | Start targeting a platform |

## Project structure

| Path | Role |
|------|------|
| [`App.tsx`](App.tsx) | Main screen: state, AsyncStorage, list, styles |
| [`app.json`](app.json) | Expo config (name, icons, splash) |
| [`package.json`](package.json) | Scripts and dependencies |
| [`tsconfig.json`](tsconfig.json) | TypeScript settings |
| [`assets/`](assets/) | App icon, splash, favicon |
| [`index.ts`](index.ts) | Registers the root component |

## What you’re learning (vs React on the web)

- **`View`** instead of `<div>` — layout container
- **`Text`** wraps **all** visible text (you can’t put raw strings in a `View`)
- **`StyleSheet.create`** — styles are objects (camelCase), not CSS files
- **`FlatList`** — efficient list for many rows (virtualized)
- **`TextInput`** + **`Pressable`** — input and tappable controls
- **`SafeAreaView`** — keeps content clear of notches / status bar
- **`AsyncStorage`** — simple key/value persistence on the device (async API)

## Data storage

Todos are saved under the key `@my_todos` as JSON. They load on startup and save automatically after each change (only **after** the first load finishes, so an empty list doesn’t overwrite your data).

## Next steps (keep learning)

1. **Swipe to delete** — e.g. `react-native-gesture-handler` + `Reanimated`
2. **Due dates** — `@react-native-community/datetimepicker`
3. **Dark mode** — `useColorScheme()` from React Native + themed `StyleSheet`s

## License

Private / personal project.
