# Sawa

Mobile app (iPhone first, Android later) that tells you how much to have on your account at the start of the month to pay your fixed expenses, alone or as a couple. The app is in French and English.

The owner knows React well and speaks French: **talk to them in French, write everything in the repository in English** (code, comments, file names, docs, tests, database, commit messages). The only French text in the code lives in `src/i18n/locales/fr.json`.

## Where to find things

- `docs/spec.md`: calculation rules, screens, privacy. Authoritative on behavior.
- `docs/steps.md`: build steps and success criteria.
- `docs/i18n.md`: how the two languages work, vocabulary to use, database error codes.
- `docs/calculation-examples.json`: data and expected results, to reuse in tests.
- `docs/design/screens/*.png`: picture of each screen and its states. Authoritative on appearance. They show the French version.
- `docs/design/mockups/*.dc.html`: mockup source (sizes, spacing, French wording). Read it as a reference, do not copy it: it is HTML, not React Native. `docs/design/theme.ts` wins for colors.
- `docs/design/theme.ts`: theme to copy into the app.
- `docs/after-v1/`: landscape idea for after version 1 (images and the Python script that draws them). **Build none of it before step 8**, even if it looks easy.
- `docs/setup.md`: what the owner had to set up. Already done.
- `supabase/migrations/`: database structure. The first migration was tested on Postgres 16.

If these documents contradict each other, ask before choosing.

## Technical

- The Expo app is at the root of the repository: routes in `src/app/` (routes only), screen bodies in `src/screens/`, shared UI in `src/components/`. Tests sit next to the file they test. Strict TypeScript, Expo Router, supabase-js.
- **Expo SDK 58**, because Expo Go on the App Store only opens the latest version. Check the documentation for that version before using an API: https://docs.expo.dev/llms.txt
- Install app packages with `npx expo install`, never a random version.
- Until step 6, add no native library that is missing from Expo Go.
- Icons: `phosphor-react-native`. The name stored in `categories.icon` is the Phosphor name (`piggy-bank`).
- Font: Plus Jakarta Sans.
- Calculations (occurrences, forecast, spreading, balance, review) are pure functions in `src/calculations/`, without React or Supabase, with tests. They return numbers, dates and keys, never sentences.

## Rules not to break

- One step at a time. At the end, run the tests and the TypeScript check, then explain how to test on iPhone.
- Amounts in cents, as integers.
- Due dates are dates without a time (`2027-01-31`). Never shift them through a time zone.
- Every occurrence is computed from `first_date`. With `valid_from`, ignore earlier occurrences without changing the starting point.
- An amount that changes from a given date goes through `change_amount`; a correction edits the row.
- No user-facing text in components, calculations or the database: everything goes through the translation files, in French and in English, in the same change. This includes accessibility labels, error messages, and default categories and accounts.
- Format every amount and date with the shared helpers in `src/i18n/format.ts`: `1 368 €` in French, `€1,368` in English. Never build them by hand.
- Never disable Row Level Security and never work around a refusal from the database. Every new table has its own policies and explicit `grant`s.
- Never use the Supabase secret key in the app. Never commit `.env`.
- Every database change is a new migration. Never edit a migration that has already been applied.
- Before any command that changes the online database, show it and wait for approval.
- No hard-coded colors in screens: everything goes through the theme.
- Keep the main card of the home screen in its own component: the landscape will replace it after version 1.
- French copy says "tu". Short sentences in both languages. Buttons at least 44 points high, with a name VoiceOver can read. Layouts must hold in both languages and with larger text.
- "Sam" and the amounts in the mockups are examples: show the real first name and data.
- The app name is Sawa for now. Read it from one place (`src/config.ts`), never write it in screens or translation files.
- Handle empty states, loading and no network.
