# Sawa

Mobile app that tells you how much to have on your account at the start of the month to pay your fixed expenses, alone or as a couple. Built with Expo and Supabase.

## Start

```bash
npm install
cp .env.example .env # then fill it in
npm run phone
```

Scan the QR code with an iPhone that has Expo Go. `npm run phone` uses the Mac's network name, which Google sign-in needs.

## Commands

| Command | What it does |
| --- | --- |
| `npm run check` | TypeScript check and tests |
| `npm run types` | Regenerate the database types from the linked Supabase project |

## Folders

| Folder | Content |
| --- | --- |
| `src/app` | Routes, and nothing else |
| `src/screens` | Content of the screens |
| `src/components` | Shared components |
| `src/calculations` | Dates, forecast, spreading, balance and review, as pure functions |
| `src/data` | What the app reads from Supabase and writes to it |
| `src/auth`, `src/i18n`, `src/lib` | Sign-in, languages, Supabase client and errors |
| `supabase` | Database migrations and local configuration |
| `docs` | Spec, build steps and design |
