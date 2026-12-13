# ReadList — Book Discovery & Personal Reading List App

> **Course:** IN3210 Mobile Applications Development — University of Moratuwa  
> **Student Name:** `TODO: [Write your full name here]`  
> **Index Number:** `TODO: [Write your index number here]`  
> **Demo Video Link:** `TODO: [Add your unlisted YouTube / Drive demo video link here]`

---

## Project Description

**ReadList** is a cross-platform Expo + React Native (TypeScript strict mode) mobile application for discovering books from the [Open Library Public API](https://openlibrary.org) and curating a persistent personal reading list. Users authenticate against [DummyJSON](https://dummyjson.com), browse and search books with infinite scroll, inspect rich work details fetched by ID, save favourites across restarts, and switch between light and dark themes — all running directly inside **Expo Go** on iPhone or Android with zero custom native builds.

> **TODO (Write in your own words):** Add 2–3 sentences describing what inspired your UI/UX choices or any personal touches you added during development.

### Core Features
- **Authentication & Secure Session Persistence:** Login (`POST /auth/login`), simulated registration (`POST /users/add`), `react-hook-form` + `Zod` schema validation, hardware-backed token persistence in `expo-secure-store` (iOS Keychain / Android Keystore, never AsyncStorage), cold-start session validation (`GET /auth/me`), and logout cache clearing.
- **Book Discovery & Search:** Paginated browsing against Open Library (`GET /search.json`) with default `"subject:fiction"` feed, search bar, and clean Feather `"book"` fallback covers.
- **Infinite Scroll Twist:** 20-item pages via RTK Query (`serializeQueryArgs` + `merge` + `forceRefetch`), `FlatList` `onEndReached` with synchronous ref guard against double-firing, `ActivityIndicator` footer loader, pull-to-refresh reset to page 1, ID-based deduplication, and page 2+ inline error retry without wiping loaded books.
- **Book Details:** Receives **only** `{ id: string }` via typed route params, fetches `/works/<id>.json` plus parallel author lookups (`/authors/<authorId>.json`), and syncs favourite toggling with the Home list.
- **Persistent Favourites:** Redux Toolkit slice hydrated on startup (`hydrateFavourites`) and persisted to **AsyncStorage** via `createListenerMiddleware`, accessible from Home cards and Details, with a dedicated Favourites tab, badge count, remove action, and empty state.
- **Bonus — Dark Mode:** Light and dark WCAG AA palettes in a single token file (`src/theme/tokens.ts`), toggleable from Login, Home, and Favourites headers, and persisted across restarts via **AsyncStorage**.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework & Language | Expo SDK 58 (`~58.1.3`), React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3` (`strict: true`) |
| Navigation | React Navigation v7 (Root Stack, Auth Stack, Bottom Tabs, Home Stack) + `react-native-gesture-handler`, `react-native-screens`, `react-native-safe-area-context` |
| Server & Client State | Redux Toolkit (`@reduxjs/toolkit`) + RTK Query + `react-redux` |
| Forms & Validation | `react-hook-form` + `Zod` v4 + `@hookform/resolvers` |
| Auth Token Storage | `expo-secure-store` (iOS Keychain / Android Keystore with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`) |
| Local Persistence | `@react-native-async-storage/async-storage` (Favourites & Theme behind isolated storage services) |
| Icons & Styling | Feather icons only (`@expo/vector-icons/Feather`), `expo-status-bar`, single-file theme tokens, `>= 44pt` touch targets |
| Code Quality & Tests | ESLint 9 (`eslint-config-expo/flat`, `expo lint`, 0 errors, `no-explicit-any`), Jest 30 + `jest-expo` + `@testing-library/react-native` |

---

## Setup & Running Locally (Expo Go)

### Prerequisites
- Node.js `>= 22.11.0` and `npm`
- **Expo Go** installed on your iPhone (iOS App Store) or Android phone (Google Play), updated to match Expo SDK 58
- No Mac, Xcode, or Android Studio / Android SDK required

### Installation & Run Steps

```powershell
# 1. Clone the repository and enter the app directory
git clone <TODO: your-repo-url>
cd mobile

# 2. Install dependencies
npm install

# 3. Start the Expo development server (same Wi-Fi)
npx expo start

# Alternative: use tunnel mode if on university Wi-Fi / different networks / strict firewall
npx expo start --tunnel
```

4. **Open on your phone:**
   - **iPhone:** Point the native **Camera** app at the QR code in the terminal and tap the banner to open **ReadList** in Expo Go.
   - **Android:** Open **Expo Go** and tap **Scan QR code**.

### Demo Credentials (DummyJSON)
Use the one-tap **"Fill DummyJSON Demo Credentials"** button on the Login screen, or enter:
- **Username:** `emilys`
- **Password:** `emilyspass`

*(Note: DummyJSON's `POST /users/add` simulates user registration without persisting new accounts on its server; after registering, the app redirects to Login with a clear notice so you can sign in with a DummyJSON demo account.)*

### Quality & Test Commands

```powershell
# Strict TypeScript check (0 errors)
npm run typecheck

# ESLint check via Expo CLI (0 errors, 0 warnings)
npm run lint

# Run Jest unit & component test suite (7 suites, 25 tests)
npm test
```

---

## Screenshots

> **TODO:** Capture screenshots from your iPhone in Expo Go, save them inside `docs/screenshots/`, and replace the placeholders below.

| Screen | Screenshot | Notes |
| --- | --- | --- |
| **Login & Register** | `![Login Screen](docs/screenshots/login.png)` | Zod validation errors + SecureStore login + dark mode toggle |
| **Home (Light Mode)** | `![Home Light](docs/screenshots/home-light.png)` | Open Library feed (`subject:fiction`), search bar, user greeting in header |
| **Home (Dark Mode)** | `![Home Dark](docs/screenshots/home-dark.png)` | AsyncStorage-persisted dark palette toggle |
| **Book Details** | `![Book Details](docs/screenshots/details.png)` | Loaded by `{ id }` only, resolved author names, description, favourite toggle |
| **Favourites Tab** | `![Favourites](docs/screenshots/favourites.png)` | AsyncStorage-persisted reading list with remove button & tab badge |
| **Infinite Scroll Twist** | `![Infinite Scroll](docs/screenshots/infinite-scroll.png)` | Page 2+ footer `ActivityIndicator`, pull-to-refresh, and offline retry footer |

---

## Architecture Overview

ReadList enforces strict separation of **API**, **Services**, **State**, and **UI** using a feature-based directory structure:

```text
mobile/
├── index.ts                            # Gesture handler + enableScreens + Expo registerRootComponent
├── App.tsx                             # GestureHandlerRootView, Redux Provider, ThemeProvider, SafeAreaProvider
├── app.json                            # Expo config (ReadList metadata, automatic UI style, expo-secure-store plugin)
├── eslint.config.js                    # ESLint 9 flat config (eslint-config-expo/flat + no-explicit-any)
├── jest.config.js                      # jest-expo preset + TypeScript path alias moduleNameMapper
├── jest.setup.ts                       # In-memory mocks for SecureStore, AsyncStorage, Feather icons, GestureHandler
├── __tests__/App.test.tsx              # Root app smoke test via RNTL
└── src/
    ├── components/                     # Reusable 44pt+ accessible UI primitives (Button, TextInput, Card,
    │                                   # Icon, LoadingView, ErrorView, EmptyView, ThemeToggleButton)
    ├── theme/
    │   ├── tokens.ts                   # Single source of truth: light/dark colors, spacing, typography, radii, layout
    │   ├── themeStorage.ts             # AsyncStorage persistence for dark/light mode
    │   └── ThemeProvider.tsx           # ThemeContext, useTheme(), memoized useThemedStyles()
    ├── navigation/
    │   ├── types.ts                    # RootStackParamList, AuthStackParamList, TabParamList, HomeStackParamList
    │   ├── hooks.ts                    # useAppNavigation(), useAuthNavigation(), useTypedRoute()
    │   ├── RootNavigator.tsx           # Cold-start session + favourites hydration & Auth vs. Main conditional switch
    │   ├── AuthNavigator.tsx           # Login -> Register stack
    │   ├── TabNavigator.tsx            # HomeTab & FavouritesTab (with live badge count)
    │   └── HomeNavigator.tsx           # HomeList -> Details ({ id: string } only)
    ├── store/
    │   ├── index.ts                    # configureStore (slices, RTK Query APIs, listener middleware)
    │   └── hooks.ts                    # Typed useAppDispatch & useAppSelector
    ├── utils/
    │   └── apiError.ts                 # Normalized RTK Query error message extractor
    └── features/
        ├── auth/                       # DummyJSON authApi, SecureStore tokenStorage, authSlice, Zod schemas, screens
        ├── books/                      # Open Library booksApi, pure mappers, mergeBooksPages, useBooksInfiniteList, screens
        └── favourites/                 # AsyncStorage favouritesStorage, favouritesSlice, listener middleware, screens & cards
```

### Data Flow

```text
[Auth Flow]
  LoginScreen (react-hook-form + Zod)
    ──▶ authApi.login (POST /auth/login)
    ──▶ completeLogin thunk ──▶ tokenStorage (expo-secure-store)
    ──▶ authSlice (isAuthenticated = true) ──▶ RootNavigator swaps Auth -> Main

[Infinite Scroll Flow]
  HomeScreen ──▶ useBooksInfiniteList() (page state + synchronous ref guard)
    ──▶ booksApi.searchBooks (GET /search.json?q=...&page=n&limit=20)
    ──▶ bookMappers (strips "/works/" prefix) ──▶ mergeBooksPages (dedupe by id)
    ──▶ Single RTK Query cache entry per query ──▶ FlatList + BooksListFooter

[Details Flow (ID-only)]
  BookCard / FavouriteBookCard ──▶ navigate('Details', { id: 'OL45883W' })
    ──▶ BookDetailsScreen ──▶ booksApi.getBookDetails(id)
    ──▶ GET /works/<id>.json + parallel GET /authors/<authorId>.json

[Favourites & Theme Persistence Flow]
  Toggle Button (Home / Details / Favourites)
    ──▶ favouritesSlice (pure reducer)
    ──▶ favouritesListenerMiddleware ──▶ favouritesStorage (AsyncStorage)
  App Restart ──▶ RootNavigator dispatches hydrateFavourites() & ThemeProvider hydrates themeStorage
```

---

## State Management Choice: Why RTK Query vs. Manual Thunks

We intentionally use **both** RTK Query and Redux Toolkit slices/thunks — each where it fits best:

- **RTK Query for Server State (`authApi` & `booksApi`):**
  - Eliminates boilerplate loading/error/data reducers and provides automatic request deduplication, response caching, and `refetch()` out of the box.
  - For the **Infinite Scroll twist**, RTK Query's **`serializeQueryArgs` + `merge` + `forceRefetch`** lets all pages (`page = 1, 2, 3...`) accumulate inside a single cache entry keyed by normalized query string (omitting `page`).
  - Crucially, when page 2+ fails due to a network drop, RTK Query preserves the already-loaded `data` in cache while setting `isError = true`, enabling an inline footer **Retry** button without wiping existing books — something that requires substantial manual state choreography with raw `createAsyncThunk`.
- **Redux Toolkit Slices + Thunks/Listeners for Client & Device State (`authSlice` & `favouritesSlice`):**
  - `authSlice` uses `createAsyncThunk` (`completeLogin`, `restoreSession`, `logout`) because session lifecycle coordinates async `expo-secure-store` I/O with API validation (`GET /auth/me`) and RTK Query cache resets.
  - `favouritesSlice` keeps all UI mutations 100% pure while `hydrateFavourites` loads persisted books on startup and `createListenerMiddleware` mirrors every mutation to AsyncStorage.

> **TODO (Write in your own words):** Briefly note how you experienced working with RTK Query's cache & pagination compared to manual thunks during your testing.

---

## Key Design Decisions

1. **Why I Migrated From React Native CLI to Expo:**  
   The initial version of ReadList was built with bare React Native CLI (`android/` + `ios/` native projects), which required installing Android Studio, the full Android SDK/NDK/CMake toolchain (several GB of disk space and heavy downloads), or a Mac with Xcode for iOS builds. With no Android SDK installed, limited disk space and internet bandwidth, and an iPhone as my primary physical test device, migrating to **Expo Managed Workflow (SDK 58)** allowed me to run and test the entire app live on my iPhone via **Expo Go** in seconds without prebuilds or custom dev clients. Because all native integrations were already isolated behind service/component wrappers, only 3 libraries had to be swapped:
   - `react-native-keychain` → `expo-secure-store` (still hardware-backed Keychain/Keystore, bundled in Expo Go)
   - `react-native-mmkv` → `@react-native-async-storage/async-storage` (no C++/Nitro compilation needed, identical storage service interface)
   - `react-native-vector-icons` → `@expo/vector-icons/Feather` (zero native font-linking steps, Feather-only bundle)
2. **Strict Security Boundary — `expo-secure-store` vs. `AsyncStorage`:**  
   Sensitive auth tokens are stored exclusively via `tokenStorage` in OS hardware-encrypted storage (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), never in AsyncStorage. Non-sensitive reading-list favourites and dark-mode preference use `@react-native-async-storage/async-storage` behind isolated services (`favouritesStorage`, `themeStorage`).
3. **ID-Only Navigation Parameters (`Details: { id: string }`):**  
   Passing only the stripped Open Library work ID (`"OL45883W"`) keeps navigation state serializable and deep-link ready, avoids stale snapshot data, and lets `BookDetailsScreen` fetch complete metadata (description, subjects, resolved author names) independently.
4. **Pure Mappers & Dedupe Utilities (`bookMappers.ts`, `mergeBooksPages.ts`):**  
   Open Library returns inconsistent wire formats (`"/works/..."` prefixes, polymorphic `description: string | { value }`, and invalid `-1` cover IDs). Isolating normalization and deduplication in pure TypeScript functions shields UI components from API quirks and makes core business logic fast and deterministic to unit-test.
5. **Synchronous `useRef` Guard on `FlatList.onEndReached`:**  
   React Native's `FlatList` can emit duplicate `onEndReached` events within the same scroll frame before React commits `isFetching = true`. Combining a synchronous `isAdvancingPageRef` guard with `isFetching`, `isLoadMoreError`, and `books.length < totalFound` prevents duplicate page fetches and stops cleanly at the end of Open Library's `numFound`.
6. **Single-File Theme Tokens + Memoized `useThemedStyles`:**  
   Centralizing both `lightColors` and `darkColors` plus spacing, typography, radii, and `minTouchTarget: 44` in `src/theme/tokens.ts` guarantees WCAG AA contrast, zero hardcoded colors outside `src/theme/`, zero inline styles, and accessible `>= 44pt` touch targets across every interactive control.

> **TODO (Write in your own words):** Add at least one personal takeaway or tradeoff you would refine next if you had another sprint (e.g., offline cover caching, pagination hook tests for `useBooksInfiniteList`, or EAS development build comparison).

---

## Automated Tests

| Suite | File | What It Verifies |
| --- | --- | --- |
| Auth Zod Validation | `src/features/auth/validation/__tests__/authSchemas.test.ts` | Login trimming/min-length rules, registration email/username regex, confirm-password mismatch path |
| Favourites Reducer | `src/features/favourites/store/__tests__/favouritesSlice.test.ts` | Add, duplicate prevention, remove, toggle, clear, AsyncStorage `hydrateFavourites`, and memoized selectors |
| Book Mappers | `src/features/books/api/__tests__/bookMappers.test.ts` | `/works/` prefix stripping, `-1` cover guard, polymorphic descriptions, author keys, fallbacks |
| Infinite Scroll Merge | `src/features/books/utils/__tests__/mergeBooksPages.test.ts` | Cross-page deduplication, page-1 refresh replacement, `numFound` & empty-page stop conditions |
| BookCard Component | `src/features/books/components/__tests__/BookCard.test.tsx` | RNTL rendering, Feather `"book"` placeholder, ID-only press callback, favourite toggle state |
| Theme Persistence | `src/theme/__tests__/themeProvider.test.tsx` | Light/dark toggle and async persistence across simulated app restart via AsyncStorage |
| App Smoke Test | `__tests__/App.test.tsx` | Root tree mounts cleanly with GestureHandlerRootView, Redux, ThemeProvider, SafeAreaProvider, and NavigationContainer |
