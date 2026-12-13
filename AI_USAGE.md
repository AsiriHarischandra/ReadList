# AI Usage Declaration — ReadList (IN3210)

**Course:** IN3210 Mobile Applications Development — University of Moratuwa  
**Student Name:** Asiri Harischandra (Harischandra APRA)  
**Index Number:** 234076A  

---

## 1. AI Tools Used

- **AI Assistant:** Antigravity AI coding assistant (Google DeepMind)
- **How I used it:** I used it as a coding partner to help plan the folder structure, build the main features step by step, migrate the project from React Native CLI to Expo, and set up Jest and ESLint.
- **Other docs and tools I checked:** I also used the official Expo documentation, React Navigation docs, Redux Toolkit / RTK Query docs, and the Open Library and DummyJSON API docs to check endpoints and verify how libraries work on Expo SDK 58.

---

## 2. How AI Was Used (Step-by-Step Summary)

| Step | Area | AI Assistance Provided | How I Verified & Adapted It |
| --- | --- | --- | --- |
| 1 | Initial Architecture & Features | Helped organize feature folders (`auth`, `books`, `favourites`), theme tokens, typed React Navigation, DummyJSON auth, Open Library infinite scroll, and dark mode. | I went through each screen and flow, tested the Open Library and DummyJSON responses myself, and made sure the UI stayed simple and clean. |
| 2 | Expo SDK 58 Migration | Created the blank TypeScript Expo project and moved the 47 source files into the new folder with the same structure. | I checked the ported folders, updated `app.json` for ReadList, and made sure no old Android/iOS CLI files were mixed in. |
| 3 | Native Library Swaps for Expo Go | Swapped `react-native-keychain` to `expo-secure-store`, `react-native-mmkv` to AsyncStorage (with startup hydration), and `react-native-vector-icons` to `@expo/vector-icons/Feather`. | I checked `tokenStorage.ts` to make sure auth tokens never use AsyncStorage, then tested login, favourites, and dark mode on my iPhone after force-closing Expo Go. |
| 4 | Packages & Entry Setup | Installed SDK-matched packages using `npx expo install` and set up `GestureHandlerRootView`, `enableScreens`, `SafeAreaProvider`, `expo-status-bar`, and `tsconfig.json` path aliases. | I ran `npx expo start` and opened the app in Expo Go on my iPhone to test navigation, back gestures, search, infinite scroll, and details loading by ID. |
| 5 | Testing (`jest-expo`) & Quality Checks | Set up `jest-expo`, updated mocks in `jest.setup.ts`, ported all 7 test suites (25 tests), added ESLint (`eslint-config-expo`), and checked touch targets and types. | I ran `npm run typecheck`, `npm run lint`, and `npm test` myself to make sure everything passed with zero errors and zero warnings. |

---

## 3. Real Issues Caught & Fixed During Development

I did not copy generated code blindly. After each step, I ran `npx expo export`, `npm run typecheck`, `npm run lint`, and `npm test`, and also tested on my iPhone. That helped catch several real problems:

1. **Broken `babel.config.js` in Expo SDK 58:**
   - **What happened:** At first, the AI created a custom `babel.config.js` using `babel-preset-expo` for path aliases. When we ran `npx expo export --platform ios`, Metro crashed with `Cannot find module 'babel-preset-expo'` because SDK 58 keeps that preset inside `node_modules/expo/node_modules/`.
   - **How we fixed it:** We removed the custom `babel.config.js` and let Expo's default Metro setup read `tsconfig.json` `paths` directly. After that, the iOS bundle built cleanly (1,244 modules).

2. **Extra icon fonts bundled from `@expo/vector-icons`:**
   - **What happened:** Importing `{ Feather }` from `@expo/vector-icons` caused Metro to bundle all 19 icon font packs (around 3 MB of unused fonts).
   - **How we fixed it:** I changed `src/components/Icon.tsx` to `import Feather from '@expo/vector-icons/Feather'` so only `Feather.ttf` (56 KB) is bundled.

3. **ESLint 9 config error and React 19 hook error in `BookCover.tsx`:**
   - **What happened:** Running `npm run lint` failed at first because `@typescript-eslint` rules were applied to `.js` files, and React 19's `react-hooks/set-state-in-effect` flagged `setFailed(false)` inside `useEffect` in `BookCover.tsx`.
   - **How we fixed it:** We scoped the TypeScript lint rules to `*.ts` and `*.tsx` files in `eslint.config.js`, and changed `BookCover.tsx` to track `failedUri` in state instead of resetting state inside `useEffect`.

4. **TypeScript 6.0 strict errors with Jest and React imports:**
   - **What happened:** Under Expo's TypeScript config (`react-jsx`), unused `import React` lines failed `tsc --noEmit`, and Jest globals (`describe`, `it`, `expect`) were not recognized.
   - **How we fixed it:** We removed the unused default `React` imports and added `"types": ["jest"]` to `tsconfig.json`.

5. **Testing on my iPhone with Expo Go:**
   - On my Windows laptop, my phone sometimes could not connect over local Wi-Fi, so I used `npx expo start --tunnel` to test reliably on my iPhone. I also tested Airplane Mode while scrolling on Home to confirm the page 2+ retry button appears without clearing the books already on screen, and force-closed Expo Go to verify that my session, favourites, and dark mode all stayed saved.

---

## 4. Personal Reflection & Understanding

Moving from React Native CLI to Expo Go was the best decision for my setup. My laptop did not have enough disk space or fast internet to install Android Studio and the Android SDK, and I only had an iPhone to test on. Expo Go let me run the real app on my phone right away while keeping the exact same code structure.

Through this project, I learned a lot about how RTK Query handles pagination with `serializeQueryArgs`, `merge`, and `forceRefetch`, and why auth tokens should stay in `expo-secure-store` instead of `AsyncStorage`. I also got comfortable with typed React Navigation params and writing unit tests with `jest-expo`. During my demo and viva, I can walk through the navigation setup, the infinite scroll hook and merge logic, the favourites Redux slice with AsyncStorage persistence, and the login/token restore flow, and make live changes to any of them if needed.

---

## 5. Academic Integrity Statement

I confirm that I guided the design and migration choices for ReadList, reviewed every file in this repository, tested the app on my iPhone using Expo Go, and ran the TypeScript, ESLint, and Jest checks myself. I understand how the code, state management, storage, and navigation work in this submission for IN3210.

