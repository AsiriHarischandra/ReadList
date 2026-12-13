# AI Usage Declaration — ReadList (IN3210)

> **Course:** IN3210 Mobile Applications Development — University of Moratuwa  
> **Student Name:** `TODO: [Write your full name here]`  
> **Index Number:** `TODO: [Write your index number here]`  
> **Date:** `TODO: [Insert submission date]`

---

## 1. AI Tools Used

- **Assistant:** Antigravity AI coding assistant (Google DeepMind)
- **Role:** Pair-programming & architectural guidance across initial React Native development and the step-by-step migration to Expo SDK 58 (project scaffolding, Expo Go–compatible storage & icon swaps, path aliases, infinite scroll verification, `jest-expo` test porting, ESLint 9 flat config, and accessibility/type audits).

> **TODO (Write in your own words):** Mention any other tools or documentation you consulted (e.g., Expo docs, React Navigation docs, Open Library API explorer, Stack Overflow).

---

## 2. How AI Was Used (Step-by-Step Summary)

| Step | Area | AI Assistance Provided | How I Verified & Adapted It |
| --- | --- | --- | --- |
| 1 | Initial Architecture & Features | Helped structure feature-based folders (`auth`, `books`, `favourites`), single-file theme tokens, typed React Navigation v7, DummyJSON auth, Open Library RTK Query infinite scroll, and dark mode bonus. | `TODO: [Describe reviewing the architecture, screens, and API behavior]` |
| 2 | Expo SDK 58 Migration Scaffolding | Scaffolded the Expo Go–compatible TypeScript strict project (`create-expo-app --template blank-typescript`) and ported all 47 source files preserving the exact feature layout. | `TODO: [Describe checking the ported folder structure and app.json setup]` |
| 3 | Native Library Swaps for Expo Go | Replaced `react-native-keychain` → `expo-secure-store`, `react-native-mmkv` → `@react-native-async-storage/async-storage` (adding async startup hydration for favourites and theme), and `react-native-vector-icons` → `@expo/vector-icons/Feather`. | `TODO: [Describe verifying auth token isolation in SecureStore and testing persistence after force-closing Expo Go]` |
| 4 | SDK-Matched Installs & Entry Setup | Installed all Expo/navigation/state packages via `npx expo install`, configured `GestureHandlerRootView`, `enableScreens(true)`, `SafeAreaProvider`, `expo-status-bar`, and `tsconfig.json` path aliases. | `TODO: [Describe running npx expo start and testing live on iPhone in Expo Go]` |
| 5 | Testing (`jest-expo`) & Quality Gates | Configured `jest-expo`, rewrote `jest.setup.ts` mocks for Expo Go libraries, ported all 7 test suites (25 tests), set up ESLint 9 (`eslint-config-expo/flat`), and audited `>= 44pt` touch targets, theme tokens, and zero `any`. | `TODO: [Describe running npm run typecheck, npm run lint, and npm test locally]` |

---

## 3. Corrected AI Output & Real Issues Caught During Migration

Rather than accepting generated configuration or code blindly, every migration step was verified with `npx expo export --platform ios`, `npm run typecheck`, `npm run lint`, and `npm test`, surfacing real compatibility issues that required correcting the initial AI output:

1. **Corrected AI Output — Redundant `babel.config.js` Broke Metro Bundling in Expo SDK 58:**
   - **What the AI initially generated:** A custom `babel.config.js` referencing `presets: ['babel-preset-expo']` to support TypeScript path aliases (`@components/*`, `@features/*`, etc.), based on older Expo conventions.
   - **How it failed during verification:** Running `npx expo export --platform ios` crashed immediately with `Error: Cannot find module 'babel-preset-expo'` because Expo SDK 58 keeps `babel-preset-expo` nested inside `node_modules/expo/node_modules/` rather than hoisting it to the project root.
   - **How we fixed it:** Removed the custom `babel.config.js` so Expo SDK 58's built-in Metro/Babel pipeline reads `tsconfig.json` `paths` natively. Re-running `npx expo export --platform ios` bundled all 1,244 modules cleanly with zero extra Babel dependencies.

2. **Corrected AI Output — Barrel Import From `@expo/vector-icons` Bundled All 19 Icon Font Packs:**
   - **What the AI initially generated:** `import { Feather } from '@expo/vector-icons';` in `src/components/Icon.tsx`.
   - **How we caught it:** Inspecting the `npx expo export` asset list showed Metro bundling ~3 MB of unused font files (`MaterialCommunityIcons.ttf`, `FontAwesome6_Solid.ttf`, `Ionicons.ttf`, etc.) instead of Feather only.
   - **How we fixed it:** Narrowed the import in `src/components/Icon.tsx` to `import Feather from '@expo/vector-icons/Feather';` so Metro bundles strictly `Feather.ttf` (56 KB).

3. **ESLint 9 Flat Config Scoping & React 19 `react-hooks/set-state-in-effect` (`BookCover.tsx`):**
   - **Issue caught by `npm run lint`:** Two issues surfaced immediately: (a) `eslint-config-expo/flat` scopes `@typescript-eslint` rules only to `*.ts`/`*.tsx` files, so top-level `@typescript-eslint/no-explicit-any` failed when linting `.js` config files; and (b) React 19's `react-hooks/set-state-in-effect` flagged `useEffect(() => { setFailed(false); }, [uri])` in `BookCover.tsx` as a cascading render.
   - **Fix:** Scoped TypeScript ESLint rules to `files: ['**/*.ts', '**/*.tsx']` in `eslint.config.js`, and refactored `BookCover.tsx` to store `failedUri` (`useState<string | null>(null)`) and derive `const failed = Boolean(uri && failedUri === uri)` with no `useEffect`.

4. **TypeScript 6.0 Strict Defaults (`types: ["jest"]` & Automatic `react-jsx` Runtime):**
   - **Issue caught by `npm run typecheck`:** Under Expo's `tsconfig.base` (`"jsx": "react-jsx"`) and TypeScript 6.0, unused default `import React` lines triggered `TS6133` across 24 `.tsx` files, and Jest globals (`describe`, `it`, `expect`) required explicitly adding `"types": ["jest"]` in `tsconfig.json`.
   - **Fix:** Removed unused default `React` imports and added `"types": ["jest"]`, bringing `npm run typecheck` to 0 errors across app and test files.

> **TODO (Write in your own words):** Add 1–2 real testing or device issues you personally encountered and resolved on your iPhone / Windows PC (for example, switching to `npx expo start --tunnel` on campus Wi-Fi, verifying Airplane Mode offline retry, or testing cold-start session persistence after force-closing Expo Go).

---

## 4. Personal Reflection & Understanding

> **TODO (Write in your own words):** Write a short paragraph (4–6 sentences) explaining:
> - Why migrating from React Native CLI to Expo Go was the right engineering tradeoff for your environment (no Android SDK, limited disk/internet, testing directly on iPhone).
> - What parts of React Native architecture (RTK Query infinite scroll, `expo-secure-store` vs. `AsyncStorage`, typed navigation, or `jest-expo` testing) you learned the most from.
> - Which parts of the codebase you can confidently walk through and modify live during your viva/demo.

---

## 5. Academic Integrity Statement

> **TODO (Review and confirm in your own words):**  
> I confirm that I guided the design and migration decisions, reviewed every file in this repository, ran and verified the application on my iPhone via Expo Go as well as the TypeScript, ESLint, and Jest suites myself, and understand all architectural choices, data flows, and code submitted for IN3210.
