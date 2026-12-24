# Set up to develop and test the app

24 December 2026

To do once, in order. Everything is free until the final install on your iPhones, apart from your Claude subscription.

## What you need

| What | What for | Price |
| --- | --- | --- |
| A Mac and both iPhones, on the same Wi-Fi | Develop and test |  |
| Claude Pro account | Claude Code, which writes the app | Already paid |
| [Expo account](https://expo.dev/signup) | Open the test app on the iPhones | Free |
| [Supabase account](https://supabase.com/dashboard) | User accounts and database | Free to start |
| [GitHub account](https://github.com) | Back up the code | Free |
| [Google Cloud](https://console.cloud.google.com) | Google sign-in | Free for this use |
| Apple developer account | TestFlight and notifications, later | $99 a year |

The Apple account is not needed for steps 1 to 5.

## 1. Prepare the Mac

Open the Terminal app and check what is already installed:

```bash
node --version
git --version
claude --version
```

- [x] **Node.js 22.13 or later.** Otherwise, install the LTS version from [nodejs.org](https://nodejs.org).
- [x] **Git.** If it is missing, macOS offers to install it when you run the command.
- [x] **Claude Code.** If it is missing, run the command below, then open a new Terminal.

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Then unzip the starter folder where you keep your projects and set up the code backup:

```bash
cd path/to/sawa
git init
git add .
git commit -m "Add starter documents"
```

- [x] The folder is unzipped and the first commit is done.
- [x] Optional: create a **private** repository on GitHub and push the code there. Claude Code can help.

## 2. Prepare Supabase

- [x] Create a project in [Supabase](https://supabase.com/dashboard). Choose a region in Europe and keep the database password in your password manager.
- [x] In **Authentication > Sign In / Providers**, turn off **Confirm email** during testing. Otherwise your partner cannot create an account: without a mail server, [Supabase only writes to members of your organization](https://supabase.com/docs/guides/auth/auth-smtp).
- [x] Copy `.env.example` as `.env` with the commands below (these files are hidden in Finder). Fill in both values: the project URL and the **publishable** key, shown by the project's **Connect** button.

```bash
cp .env.example .env
open -e .env
```

Never copy the **secret** key into the app or a conversation. Do not paste the SQL file into Supabase yourself either: Claude Code will install it with the right commands.

Turn **Confirm email** back on before opening the app to other people.

## 3. Prepare Google sign-in

You can do this part after the first trial by email.

- [x] In [Google Cloud](https://console.cloud.google.com), create a project, then configure the OAuth consent screen in test mode. Add both your Gmail addresses as test users.
- [x] Create an OAuth client of type **Web application**.
- [x] In the authorized redirect URIs, add the callback address shown by Supabase in **Authentication > Sign In / Providers > Google**. It ends with `/auth/v1/callback`.
- [x] On that same Supabase screen, turn on Google and paste the client ID and its secret.

## 4. Prepare both iPhones

- [x] Install **Expo Go** from the App Store on both iPhones. The app is free.
- [x] On the Mac, sign in to Expo:

```bash
npx expo login
```

- [x] In Expo Go, tap the account icon at the top right and sign in with **that same Expo account**. Do it on your partner's iPhone too: [on iPhone, Expo Go and the Mac must use the same account](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required.md).

This Expo account is only for testing. In the app itself, each person creates their own account.

## 5. Start Claude Code

In the project folder, run `claude`, sign in with your Claude account, then send:

> Read CLAUDE.md and docs/steps.md. Check that my Mac is ready, then do step 1 only.

You can write to it in French: it answers in French and writes the code in English. Claude Code will ask you to sign in to Supabase in the browser. Before changing the online database, it must show you what it is about to do.

## 6. Test on the iPhones

```bash
cd mobile
npm run phone
```

1. Open the iPhone's Camera and scan the QR code shown in the Terminal.
2. The app opens in Expo Go. Do the same on the second iPhone.
3. Keep the Terminal open: the app stops if you close it.

When the step is approved, ask Claude Code to commit. Then open a new conversation and send:

> Read CLAUDE.md and docs/steps.md, then do step 2 only.

## If something blocks

| Problem | Solution |
| --- | --- |
| "Project is incompatible with this version of Expo Go" | Expo Go only accepts the [latest Expo version](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/), 58 as of 24 December 2026. Update Expo Go, then ask Claude Code to upgrade the project. |
| Expo Go asks you to sign in | Check that the Mac (`npx expo whoami`) and the iPhone use the same Expo account. |
| The app does not load after scanning | Check that the Mac and the iPhone are on the same Wi-Fi, without a VPN. Otherwise, try `npx expo start --tunnel` in `mobile`. |
| "Email address not authorized" | **Confirm email** is still on in Supabase. |
| Google sign-in does not return to the app | Check that the app was started with `npm run phone` and that the three addresses listed under `additional_redirect_urls` in `supabase/config.jsonc` are in Supabase, under **Authentication > URL Configuration > Redirect URLs**. Otherwise, continue with email. |

For any other error, copy the full message into Claude Code.

## Later

To use the app without the Mac running, you will need the [Apple developer account](https://developer.apple.com/programs/) at $99 a year. It is used for TestFlight in step 6, then for notifications in step 7.
