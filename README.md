# ReadList 📚

**Author:** Asiri Harischandra · **Index:** 234076A · **Module:** IN3210 Mobile Applications Development, University of Moratuwa

**Demo video:** TODO_LINK

## About

ReadList is a book discovery app built with React Native and Expo. Users register and sign in, browse books from the Open Library API with infinite scroll, open a book's details and save favourites to build a personal reading list. Favourites and the theme choice are remembered after the app restarts.

**Assignment mapping:** index 234076 gives the **Books & Reading** domain (last digit 6) and the **Infinite scroll** twist (second-last digit 7).

## Features

- **Authentication:** register and login with react-hook-form + Zod validation, using DummyJSON. The token is stored in `expo-secure-store` (never AsyncStorage), and logout clears the session.
- **Navigation:** React Navigation with a separate auth stack, bottom tabs (Home, Favourites) and a Home → Details stack, all with typed route params.
- **Home:** book cards (cover, title, author, year) with loading, error (retry) and empty states.
- **Details:** receives only the book ID, loads its own data and has a favourite toggle.
- **Favourites:** add or remove from the list and Details, with a Favourites tab. They persist across restarts via AsyncStorage.
- **Twist, infinite scroll:** pages of 20 books load as you scroll, with a "loading more" footer, pull-to-refresh, no duplicate books and a retry for page 2+ errors that keeps the loaded list.
- **Bonus, dark mode:** a toggle that is remembered after restart.
- **UI:** theme tokens in one place, Feather icons, 44pt touch targets.
- **Quality:** TypeScript strict mode, ESLint, and Jest tests.

## Screenshots

| Login | Home | Book Details |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Home](docs/screenshots/home.png) | ![Details](docs/screenshots/details.png) |

| Favourites | Infinite scroll (loading more) | Dark mode |
|---|---|---|
| ![Favourites](docs/screenshots/favourites.png) | ![Infinite scroll](docs/screenshots/infinite-scroll.png) | ![Dark mode](docs/screenshots/dark-mode.png) |

## Architecture overview

### 1. Layers

UI never calls the API or storage directly. Screens use hooks, hooks use the store and services, and services talk to the outside world.

```mermaid
flowchart TB
    subgraph UI["UI layer"]
        Screens["Screens<br/>Login, Register, Home, Details, Favourites"]
        Components["Shared components<br/>Button, Card, TextInput, Loading, Error, Empty"]
        Theme["Theme tokens<br/>colours, spacing, typography"]
    end

    subgraph Nav["Navigation"]
        Root["Root switch (auth or main)"]
        AuthStack["Auth stack"]
        Tabs["Bottom tabs"]
        HomeStack["Home stack: list to details"]
    end

    subgraph Logic["State and logic layer"]
        Hooks["Custom hooks<br/>useBooksInfiniteList"]
        Store["Redux Toolkit store"]
        RTKQ["RTK Query<br/>books API"]
        AuthSlice["authSlice"]
        FavSlice["favouritesSlice"]
        ThemeSlice["theme state"]
    end

    subgraph Data["Data and services layer"]
        OL["Open Library API"]
        DJ["DummyJSON auth API"]
        Secure["expo-secure-store<br/>auth token"]
        Async["AsyncStorage<br/>favourites and theme"]
    end

    Screens --> Components
    Components --> Theme
    Screens --> Nav
    Root --> AuthStack
    Root --> Tabs
    Tabs --> HomeStack
    Screens --> Hooks
    Hooks --> Store
    Store --> RTKQ
    Store --> AuthSlice
    Store --> FavSlice
    Store --> ThemeSlice
    RTKQ --> OL
    AuthSlice --> DJ
    AuthSlice --> Secure
    FavSlice --> Async
    ThemeSlice --> Async
```

### 2. Navigation structure

```mermaid
flowchart LR
    Start([App start]) --> Restore{Token in secure-store?}
    Restore -- No --> Auth[Auth stack]
    Restore -- Yes --> Main[Bottom tabs]
    Auth --> Login[Login]
    Auth --> Register[Register]
    Login -- success --> Main
    Register -- simulated signup --> Login
    Main --> HomeTab[Home tab]
    Main --> FavTab[Favourites tab]
    HomeTab --> List[HomeList]
    List -- "bookId only" --> Details[Details]
    FavTab -- "bookId only" --> Details
```

### 3. Infinite scroll flow (twist)

```mermaid
sequenceDiagram
    participant U as User
    participant L as FlatList
    participant H as useBooksInfiniteList
    participant Q as RTK Query
    participant API as Open Library

    U->>L: Scrolls near the end
    L->>H: onEndReached
    H->>H: Guard: not loading and loaded count below numFound
    H->>Q: Fetch page n+1
    Q->>API: search.json?page=n+1&limit=20
    API-->>Q: 20 books
    Q->>Q: merge pages and dedupe by book id
    Q-->>L: Updated list
    L-->>U: New books and footer hides

    U->>L: Pull to refresh
    L->>H: refresh
    H->>Q: Reset to page 1
```

### 4. State management choice

- **RTK Query** handles the Open Library data (caching, loading and error states, and pagination with `serializeQueryArgs`, `merge` and `forceRefetch`).
- **Redux Toolkit slices with thunks** handle auth, favourites and theme, because they involve device storage rather than a plain HTTP cache.

## Key decisions

### 1. Why I used RTK Query for the books and thunks for auth and favourites
The books come from a public HTTP API, and RTK Query already gives me caching, loading and error states, and refetching. That meant I didn't have to write that code by hand. Auth and favourites are different: they work with device storage (secure-store and AsyncStorage) and not just a plain request, so I used slices with thunks there. This keeps each tool in the place where it fits best.

### 2. How my infinite scroll works
The Home list loads 20 books per page from Open Library. I used RTK Query with `serializeQueryArgs`, `merge` and `forceRefetch`, so every page is stored in one cache entry and new pages are added to the end of the list. When the user nears the bottom, `onEndReached` asks for the next page, but only if no request is already running and the loaded count is below `numFound`. The `merge` step removes duplicates by book id. Pull-to-refresh resets back to page 1, and if page 2 or later fails, the books already loaded stay on screen and a retry button appears in the footer.

### 3. Why Details receives only the book id
I pass just the id (for example `OL45883W`) through the typed route params and not the whole book object. The Details screen then loads its own data. This keeps navigation params small and serializable, avoids showing stale data, and means the screen could open from a link or from the Favourites tab in the same way.

### 4. Why I moved from React Native CLI to Expo
I started with the React Native CLI, but my laptop didn't have enough disk space or a fast enough connection to install Android Studio, and I only had an iPhone to test on. Expo Go let me run the app on the iPhone straight away. I replaced the native libraries with Expo-compatible ones: `react-native-keychain` became `expo-secure-store`, MMKV became AsyncStorage, and `react-native-vector-icons` became `@expo/vector-icons`. The token is still stored only in secure-store, and never in AsyncStorage.

### 5. Why I used a feature-based folder structure
I grouped the code by feature (`auth`, `books`, `favourites`) and not by file type. Each feature has its own screens, API or slice, and hooks, so API calls, state and UI stay separate and are easy to test. Shared parts like the theme, components and utils live in their own folders.