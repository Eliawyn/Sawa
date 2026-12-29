# Sawa: product spec

24 December 2026

## Goal

Each month, the app tells you how much to have on your account at the start of the month to cover your fixed expenses, alone or as a couple. It also shows what is left to live on. It splits the couple's expenses without creating debts or refunds.

Version 1 is for two people, on iPhone and Android, in French and English. The screens are drawn in [the mockups](https://claude.ai/artifact/URyYgQTQbvDxMi4aaPgaEH), in French.

**In version 1**

- Recurring expenses, savings, contributions and income: week, month, 3 months, 6 months, year
- Month calendar with totals per account
- Account creation, and linking with a partner through a code
- Private or shared expenses, with a percentage split
- The couple's balance over 12 months and suggested contributions
- Large expenses spread out over the year
- Reminder settings, ready for push notifications
- Account balances typed in by hand, with a day-by-day forecast
- Categories with a choice of icon and color
- Review by category, with the trend over a year
- Intro at first launch and a guided start, both skippable
- French and English, following the phone's language, with a choice in the profile

**Not in version 1**: bank connection, actual sending of push notifications, publication on the stores, households of more than two people, day-to-day spending.

## Calculation rules

Every expense has a debited account (yours, your partner's or the joint one) and a "Who is it for?" choice. The debited account is used to forecast the money needed; "Who is it for?" is used to compute the balance between partners.

- **Me** (default): no split. Paid from your personal account, the expense is private and does not count in the balance.
- **Both of us**: the split slider appears.
- **My partner**: 100% for the partner. Rare, counted in the balance.

Until you are linked to someone, "Who is it for?" and the joint account do not appear.

### Dates

- Every occurrence is computed from the first date, never from the previous one. An expense on the 31st therefore falls on 28 February, then 31 March.
- A quarter is 3 months.
- When an amount is edited, the app asks whether it is a correction or a change from a given date. A correction replaces the amount. A change creates a new version (`change_amount`) and keeps the old one, which makes it possible to show the trend.
- Stopping an expense keeps the past months. Deleting it removes it from the past months too.

### Forecast per account

The app answers one question for each account, including the joint one: will there be enough, and when might it run short?

- **Day-by-day balance**: start from the balance typed in, then add income and subtract outgoing amounts on their date. On the same day, outgoing amounts come before income, to be safe.
- **To have at the start of the month**: the amount that avoids going below zero on any day of the month. This is the main figure of the home screen. It only covers fixed expenses, not groceries or going out.
- **Short**: that figure minus the balance typed in, if positive. Otherwise, the app shows "Enough" and what will be left at the end of the month.
- **Left to live on**: the month's income minus the month's outgoing amounts, with savings and the contribution to the joint account counted as outgoing.
- **Income**: salaries and other income. Both partners' contributions are income for the joint account.

| Mockup example, January | Your account | Joint account |
| --- | --- | --- |
| Opening balance | €1,150 | €300 |
| Income | €2,300, on the 27th | €1,300, on the 1st (€650 each) |
| Outgoing | €1,400 | €1,300 |
| To have on 1 January | €1,368 | €0 |
| Lowest balance | −€218, on the 25th | €300, on the 15th |
| Shown | €218 short | Enough, €300 will be left |
| Left to live on | €900 |  |

From the 20th, the home screen shows the coming month, and the current one before that. An arrow switches between the two. For the current month, the figure is what to have today, for what is still to come.

The balance typed in is carried forward with everything planned since: the app then says "Expected balance". On the day it was typed in, the app cannot know what the bank already counted. To be safe, that day's outgoing amounts are still to come and its income is already included.

The month's total is not enough: here income exceeds outgoing amounts, but the salary arrives after the insurance.

### Spreading

- Spread amount = total of the occurrences of the next 12 months ÷ 12.
- "To set aside" only counts expenses that come back less than once a month.
- "Should already be set aside" = amount × share of the cycle already elapsed. For a €480 insurance paid every year, 6 months after the last payment: €240.

### Balance between partners

The balance covers the next 12 months, because a single month can look unbalanced due to a yearly bill.

1. Add up all shared expenses, without income or contributions to the joint account, which would count twice.
2. Compute each person's share: the household target (50/50 by default), unless the expense has its own split.
3. Subtract from that share what each person already pays from their personal account.
4. Divide the rest by 12: this is the suggested monthly contribution to the joint account.

Mockup example, with a 50/50 target:

| Over 12 months | You | Sam |
| --- | --- | --- |
| Target share | €8,652 | €8,652 |
| Already paid from own account | €696 | €1,008 |
| Left to contribute | €7,956 | €7,644 |
| Suggested monthly contribution | €663 | €637 |

If the rest is negative, the suggested contribution is €0. The app then suggests changing the debited account of an expense.

### Review by category

- The review counts the person's share, not the full amount. Contributions to the joint account and income are left out.
- Yearly cost of a category: current amounts, brought to a full year.
- Trend: today's yearly cost compared with 12 months ago. The chart shows the spread cost per month over that period.
- With less than a year of history, the comparison starts at the first known month, and the app says so. In the very first month, it shows no trend.

## Screens

The thirteen screens exist as mockups. There is no general settings page: each setting sits where it is used.

| Screen | What it shows | What you do there |
| --- | --- | --- |
| Intro | Three pages at first launch: how much you need, sharing as a couple, large expenses | Go forward or skip |
| Guided start | After creating the account, by email or with Google: common expenses, amounts and dates, balance and salary | Tick, fill in, invite your partner, or skip at any time |
| Home | Amount to have at the start of the month, any shortfall, left to live on, joint account status, balance between partners, next expenses | Type in your balance, open reminders and profile |
| Calendar | The month's outgoing amounts and income for the chosen account, category icon and color, list | Switch between your account and the joint one, change month, filter on a day |
| Add or edit | Expense or income, name, category, amount, frequency, date, reminder, who it is for, account | Create, edit, stop |
| Categories | List of categories, icons and colors | Create, rename, change icon or color |
| Together, not linked yet | Explanation, creating a code, entering a code received | Invite or join your partner |
| Together, linked | Shared total, each person's share, suggested contributions, who pays what | Apply the suggested contributions |
| Year | 12 months, actual or spread out, income, amounts to set aside, your share by category | Switch between actual and spread out, open the review |
| Review by category | Yearly cost, trend over a year, chart, detail of expenses | Tap a category to see it alone |
| Reminders | Reminder settings | Turn on, choose how early |
| Sign in | Email and password, or Google | Create an account, sign in, reset the password |
| Profile | First name, household, target split, language | Edit first name, set the target, change language, sign out, leave the household, delete the account |

The calendar only shows your account and the joint one. What your partner pays from their account for both of you only appears in "Together".

In the guided start, a ticked expense without an amount is not created: the home screen offers to complete it later. Nothing is ticked in advance. Added expenses are "Me" and can be edited afterwards. Monthly ones start this month, even if the day has passed, so that the totals of the current month are right. The list of expenses to complete stays on the phone.

An expense in the Savings category is saved as savings.

**Style**: pastel, sky blue and peach. Colors go through a theme, never hard-coded in screens. Font: Plus Jakarta Sans. Very rounded cards.

| Role | Color |
| --- | --- |
| Background | `#F5FAFD` |
| Cards | `#FFFFFF` |
| Text, secondary text | `#22303C`, `#566471` |
| Main card, me | `#CBE5F5` |
| Partner, amounts to set aside, notifications | `#FFDCC8` |
| Heavy months in the chart | `#F2AC82` |
| Joint account | `#D6ECD9` |
| Buttons and active choices | `#2B587C` |
| Income, shortfall | `#1C6137`, `#A3344A` |

**Icons**: the [Phosphor](https://www.npmjs.com/package/phosphor-react-native) library, MIT license. Each category stores the name of an icon and a color.

## Languages

- The app starts in the phone's language: French if it is French, English otherwise. The profile offers Automatic, Français or English.
- Each person has their own language, even within the same household.
- Default categories and accounts, and contributions, are shown in each person's language. Names typed by a person are never translated.
- Amounts stay in euros. They are written `1 368 €` in French and `€1,368` in English. Weeks start on Monday in both.
- Notifications will be sent in the recipient's language.
- French says "tu".

Details, vocabulary and error codes are in `docs/i18n.md`.

## Technical

The app is written in TypeScript with Expo (React Native) and Expo Router. Supabase provides user accounts and the database. Code, comments and documentation are in English.

### Sign-in

- Two ways in version 1: email with password, and Google.
- Google requires an OAuth client created in Google Cloud, then registered in Supabase.
- Google goes through the browser (`signInWithOAuth`). Try it in step 1; if returning to the app fails in Expo Go, email is used until the app is installed. Supabase refuses return addresses that contain an IP address, so `npm run phone` starts Expo with the Mac's network name.
- During testing, email confirmation is turned off: without a mail server, Supabase only writes to members of its organization. "Forgot password" has the same limit. The first name comes from Google when provided. It can be edited in the profile.
- Account deletion goes through an Edge Function, because the app is not allowed to delete a user itself.
- Before publishing on the App Store, add Sign in with Apple: an app that offers Google must offer an equivalent privacy-friendly option.

### Data

The full structure is in `supabase/migrations/`.

| Table | Content |
| --- | --- |
| `profiles` | First name, language, time zone, guided start done or not, general reminder settings |
| `households` | The household |
| `household_members` | Two members at most, each person's target share |
| `household_invites` | Single-use invitation codes |
| `accounts` | Personal and joint accounts, balance typed in |
| `movements` | Expenses, savings, contributions and income, with frequency, account, category, split and previous version |
| `movement_reminders` | Reminder for an expense, set by each person |
| `notification_log` | Messages already sent, to avoid duplicates |
| `push_tokens` | Phones to notify, empty in version 1 |
| `categories` | Name or translation key, icon and color; 12 categories created at sign-up |

Amounts are stored in cents, as integers, to avoid rounding errors. The database contains no displayed text: it stores keys and error codes that the app translates.

### Privacy

The rules are enforced by the database, not only by the app:

- A private expense or a salary is only visible to the person concerned.
- The balance of a personal account is never visible to the partner.
- A shared expense, and everything related to the joint account, can be edited by both.
- When someone leaves the household, expenses paid from their account become private again and their contributions stop. The joint account stays with the other person.

### Calculations

Occurrences, forecast, spreading and balance are computed in a TypeScript module separate from the screens and covered by tests. The app and the sending server use this same module, so the same amounts. The worked example in the calculation rules is the first test.

### Reminders

In version 1, each person sets their reminders in the app, but no notification is sent yet. The saved settings will apply once sending from the server is turned on. There are no email reminders.

| Reminder | Default | Setting |
| --- | --- | --- |
| Summary of the coming month | On, the 25th at 9:00 | Day, hour, on or off |
| Expense that comes back every 6 months or more | On, 7 days before | 1 to 7 days, on or off |
| Other expense | Off | Turned on in the expense, 1 to 7 days before |
| Shared expense added by the partner | On | On or off |

- The setting of an expense takes priority over the general setting.
- By default, the reminder goes to the person whose account is debited, and to both for the joint account. The other person can turn it on for themselves on a shared expense.
- An expense added too late for its reminder time triggers the reminder at the next run, unless the date has passed.
- The summary gives the amount to have and what is missing: "On 1 January, you need €1,368 on your account. You are €218 short."
- Changing an amount keeps the reminders already set and does not count as an added expense.

**To prepare in the app from version 1**

- The reminders screen and the setting in each expense, saved in Supabase.
- A "Notifications coming soon" message while sending is off.
- Phone registration (`register_push_token`), behind an `EXPO_PUBLIC_PUSH_ENABLED` switch, off by default. The app only asks for permission to send notifications when it is on.
- Signing out removes the phone from the list.

**Sending, to turn on later**

1. [A Supabase scheduled job](https://supabase.com/docs/guides/functions/schedule-functions) calls an Edge Function every hour.
2. The function finds the reminders to send based on each person's local time, then computes the amounts with the current data.
3. It records the message in the log, then sends the notification with Expo's push service. If that fails, it removes the record so it can try again. It deletes phones where the app was uninstalled.

Turning it on requires the paid Apple developer account, a version installed outside Expo Go, the scheduled job and the switch.

## Steps

Each step gives something to try on both phones.

1. **Foundation**: Expo project, both languages, intro, Supabase connection, account creation by email and with Google. Done when you are both signed in within Expo Go.
2. **Calculations**: module for occurrences, day-by-day forecast, spreading and balance. Done when the tests pass, including the 31st of the month and leap years.
3. **Alone**: guided start, adding an expense or income, categories, home, calendar. Done when your real January is right.
4. **Together**: invitation, joint account, shared expenses, balance. Done when each person sees the shared expenses and none of the other's private ones.
5. **Plan ahead**: Year screen, review by category, amounts to set aside, reminder settings. Done when the year totals are right and each person finds their settings after signing in again.
6. **Install**: app installed without a computer running. On your two iPhones, a Mac allows a free install by cable; sharing the app by link requires the [Apple developer account at $99 a year](https://expo.dev/blog/apple-developer-program-explained-free-vs-paid).
7. **Notifications** (after version 1): Apple account, sending function, scheduled job. Done when each person gets their reminders on the chosen day, only once, with the right amount.

## Later

- Push notifications sent by Supabase, first planned improvement (step 7)
- Balance read from the bank (PSD2), with a provider to choose and conditions to check
- Suggesting which account to debit for each new expense
- Publication on the App Store and Google Play
- Subscription, with a couple plan cheaper than two single ones. First price idea: €2.99 a month alone, €4.49 for a couple. One person pays and the whole household benefits.

### Idea: approximate budgets

Requested by the owner on 2026-12-24. Not planned in a step yet, and not to be built before it is.

Some spending comes back without a fixed amount or date, such as groceries. The person gives a range and a rhythm: "Groceries, between €50 and €150 a week". The forecast then shows a range as well.

- **Low and high**: each forecast figure is computed twice, once with the lowest amounts and once with the highest. For four weeks, the example adds €200 to €600.
- **Fixed expenses stay readable on their own**: the amount to have for them is certain, the budgets are an estimate.

To decide before building:

- Does the main figure of the home screen include budgets, and does it use the high amount to be safe?
- On which days does a weekly budget count in the day-by-day balance, and what happens to a week shared by two months?
- Does the person type what they really spent, so that predictions improve, or is the range enough?
- For a couple, does a shared budget count in the balance between partners?

### Idea: link two phones with a QR code

Requested by the owner on 2026-12-29. It concerns the invitation of step 4 (screen 08). Not planned in that step yet, and not to be built before it is.

Two people sitting together link their accounts in one quick action. Scanning becomes the first choice, and typing the code the second one.

- **Show**: one phone displays a QR code holding the invitation code that already exists, single-use and with an end date.
- **Scan**: the other person opens the app, signed in, and points the camera at it. The server then links the two accounts, as it does for a typed code.
- **Typing the code** stays available: for two people who are apart, or when the camera is refused.

To decide before building:

- Does the person who scans confirm before linking, with the first name of the other person shown?
- How does the phone showing the QR code learn that the link is made, so that both screens move on together?
- What happens when the QR code is scanned with the iPhone camera instead of the app?

## After version 1: landscapes

The home screen will show a landscape shaped by the month. You feel whether the month will be heavy before even reading the figure. None of this is to be built in version 1.

![Preview: busy month, quiet month and cards](after-v1/overview.jpg)

**Home**

- **Relief**: the month's outgoing amounts ÷ spread amount. Around 1 or below, gentle hills. From 1.2, a large mountain with a wide snowy summit, a nod to Kilimanjaro. In the example, January gives 1.38 and February 0.91.
- **Sun**: it starts at the horizon and rises day after day, until the salary date.
- **"Pole pole"** ("slowly" in Swahili): a small message in busy months, as soon as the relief reaches 1.2. Never mocking, never guilt-inducing.
- **Entrance**: the mountain forms gently, once per opening.

**Style**

- Fine grain, soft gradients, warm light on one side and blue shade on the other, simple shapes. The inspiration comes from Whimsical's illustrations; the drawings are original.
- Theme colors only: sky blue, peach, light green. No purple.
- The same style comes back on a few cards: busy month, money to set aside, joint account. Not on all of them, to keep the app calm.

**Readability**

- The month's figure stays the first thing you see.
- Text sits on the sky or on a plain card, never on the relief or the sun. Contrast of at least 4.5:1.
- The drawing never carries information alone: the amount and the shortfall stay written.
- If the iPhone is set to "Reduce Motion", the landscape is still.

**Technical**: [React Native Skia](https://docs.expo.dev/versions/latest/sdk/skia), which works in Expo Go. Check smoothness and battery on a real iPhone. Provide a still image as a fallback.

## Open questions

- [ ] Sawa ("agreed", "equal" in Swahili) is the working name. App Store availability and trademarks still need checking.
- [ ] Does the summary on the 25th at 9:00 work, or should it come earlier?
