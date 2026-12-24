# Build steps

One step per conversation. Each step ends with passing tests, a trial on iPhone and a commit. From step 3 on, every screen is checked in French and in English.

## Step 1: Foundation

To do:

- Check Node (22.13 or later), Git and the Expo sign-in (`npx expo whoami`).
- Create the app in `mobile/` with Expo SDK 58 (`npx create-expo-app@latest mobile --template default@sdk-58`), then remove the sample code. If the template creates a Git repository in `mobile/`, delete it.
- Copy the root `.env` to `mobile/.env`.
- Install the theme, font and icons, then create the shared components: card, button, field, segmented control, category badge.
- Set up both languages as described in `docs/i18n.md`: detection, stored choice, translation files, formatting helpers, and the test that compares the two files.
- Link Supabase with the CLI (`npx supabase@latest login`, `init`, `link`). Check the syntax of the installed version with `--help`. List the migrations already applied online (see below), then apply the migration after approval. Then generate the TypeScript types.
- Screens: intro (01), sign-in and account creation (02), simple profile with language and sign-out (13), and the five tabs, empty.
- Email sign-in, then Google with `signInWithOAuth` and the in-app browser. Give the redirect addresses to add in Supabase.

**If migration `20261224120000` is already applied online**, it is an earlier French draft that this one replaces. Only test data can exist at that point. Explain it to the owner, show the command that resets the linked database (`supabase db reset`, with the flag the installed version documents for the remote database), and wait for their approval. Afterwards, any test user left in Authentication > Users has no profile: ask the owner to delete them and sign up again.

Done when:

- [ ] The intro shows only once and can be skipped.
- [ ] Both iPhones create an account by email and stay signed in after closing the app.
- [ ] A profile, a personal account and 12 categories exist for each person.
- [ ] All existing screens work in French and English, and changing the language in Profile applies at once.
- [ ] Amounts and dates match `formatting` in `docs/calculation-examples.json`, checked on a real iPhone.
- [ ] Google works, or the blocker in Expo Go is explained and written down.

## Step 2: Calculations

To do: the functions in `mobile/src/calculations/`, with tests, without any screen.

Done when:

- [ ] Every result in `docs/calculation-examples.json` is reproduced.
- [ ] Also tested: the 29th, 30th and 31st, leap years, weeks, the end date, `valid_from`, an empty account, a split specific to one expense, a negative suggested contribution, and rounding of shares (the sum stays equal to the total).

## Step 3: Alone

To do: guided start (03), home (04), calendar (05), add, edit and stop (06), categories (07). Editing an amount asks: correction, or change from a given due date?

Done when:

- [ ] The guided start can be skipped on every page and does not come back.
- [ ] The owner's real month gives the right amount to have and the right amount left to live on.
- [ ] Without a household, "Who is it for?" and the joint account do not appear.
- [ ] Default categories follow the language; a renamed category keeps its name.

## Step 4: Together

To do: invitation (08), balance (09), "Who is it for?" (06), joint account in home and calendar, target and leaving the household (13).

Done when:

- [ ] A code links the two accounts, and works only once.
- [ ] A shared expense appears for the other person, who can edit it.
- [ ] A private expense, a salary and the personal balance never appear for the other person, even when querying the database directly.
- [ ] Leaving the household asks for confirmation and follows the spec.
- [ ] With one phone in French and the other in English, each person sees default categories and contributions in their own language.

## Step 5: Plan ahead

To do: year (10), review (11), reminders (12) with the note "Notifications coming soon", phone registration turned off by `EXPO_PUBLIC_PUSH_ENABLED=false`, account deletion through an Edge Function.

Done when:

- [ ] The year and review totals match the examples.
- [ ] Reminder settings are still there after signing in again.
- [ ] No notification permission is requested.
- [ ] Deleting an account does not erase the other person's joint account.

## Step 6: Install

Requires the Apple developer account. To do: icon, app name and identifier, languages declared to iOS, installable build with EAS, upload to TestFlight. An online Expo project named "finance-app" already exists: link it here.

Done when:

- [ ] The app opens on both iPhones with the Mac turned off.
- [ ] Google sign-in works in the installed app.

## Step 7: Notifications

After version 1. To do: sending function, scheduled job every hour, key stored in Supabase Vault, switch turned on. Follow the "Reminders" part of the spec.

Done when:

- [ ] Each person gets their reminders on the chosen day, only once, with the right amount, in their language.
- [ ] Running the function again sends no duplicates.

## Step 8: Landscapes

After version 1. To do: follow "After version 1: landscapes" in the spec and the images in `docs/after-v1/`. Start with the home screen only, then the cards once the home screen is approved.

Done when:

- [ ] January of the example shows the mountain and "Pole pole", February shows hills.
- [ ] The month's figure is read first, with a contrast of at least 4.5:1, on small and large iPhones.
- [ ] The screen stays smooth, and still when "Reduce Motion" is on.
