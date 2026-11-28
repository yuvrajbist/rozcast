# Rozcast

Rozcast turns news into short, two-voice audio briefings for listeners in India. An anchor and a correspondent cover headlines and short summaries. Listeners can read the transcript and open the source articles from the player.

## Plans

| Feature | Free | Paid |
| --- | --- | --- |
| Shared topic catalogue | Five-minute English editions | Included |
| Personalized daily briefing | — | On demand, based on selected topics |
| Regional News | — | On demand, based on a saved Indian state or union territory |
| On-demand settings | — | English or Hindi, with separate 5-, 10-, or 30-minute settings for daily and regional briefings |
| Topic feedback | — | Mark topics as interested or not interested in personalized daily briefings |
| Generation status and notifications | — | Generation progress and an in-app notification when an on-demand edition is ready |

The marketing page displays ₹999/month for Paid. Paid features are gated by the account's plan. Checkout and recurring billing are pending.

## Listening

- **Topic catalogue.** Browse India, Business & Markets, Technology, Cricket & Sports, World, Bollywood & Entertainment, and Science. A completed edition from yesterday can play while today's is unavailable.
- **Playback.** Read transcripts, browse previous editions, change speed (0.75×, 1×, 1.25×, or 1.5×), and resume from a saved position. The topic queue supports continuous playback and lets listeners jump to an edition.
- **PWA and offline listening.** Rozcast offers installation after the first completed listen on supported browsers and shows Add to Home Screen instructions on iPhone and iPad. Once the full audio file has downloaded, the most recently played briefing is available from Offline listening. Signing out clears the saved audio.
- **Accounts.** Sign up with email verification, recover a password, edit account details and preferences, or delete the account.

## Generation

### Scheduled catalogue

Inngest starts the shared catalogue job daily at **5:00 AM IST**. It queues missing editions for the seven topics at five minutes each in English. Each edition becomes playable when its audio is ready.

### Paid editions

Paid listeners request Daily Briefings and Regional News from **For You**. GNews supplies English source articles for both narration languages. Five-minute editions use up to 12 deduplicated articles. Ten- and thirty-minute paid editions use up to 24 and 36, respectively. The number available depends on the news results.

For personalized daily briefings, the latest feedback for each selected topic affects how many of its articles are prioritized in future editions. Feedback is stored in `curation_events`.

### Audio pipeline

1. Claim or reuse an edition using its cache key.
2. Fetch, rank, and deduplicate GNews articles.
3. Generate and validate a two-speaker script with GPT-4.1-mini.
4. Synthesize the script with ElevenLabs v3 Dialogue. Longer scripts are split into chunks and assembled into one MP3.
5. Store the audio in the Supabase Storage `briefings` bucket and mark the edition ready. Paid on-demand editions also generate an in-app notification.

## Tech stack

| Layer | Technology |
| --- | --- |
| App | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, shadcn/ui |
| Client state | Zustand for playback and SWR for notifications |
| Background jobs | Inngest |
| Database, auth, and audio storage | Supabase PostgreSQL with Row Level Security, Supabase Auth, and Supabase Storage |
| News, script, and voice | GNews, OpenAI GPT-4.1-mini, ElevenLabs v3 Dialogue |
| PWA | Next.js web manifest and a service worker |

## Local setup

Requires Node.js 20.9 or later, pnpm, a Supabase project, and API keys for GNews, OpenAI, and ElevenLabs.

```bash
git clone https://github.com/yuvrajbist/rozcast.git
cd rozcast
pnpm install
cp .env.example .env.local
```

Fill in `.env.local` using the variables listed in [.env.example](.env.example). Apply the migrations in `supabase/migrations/` to the Supabase project you use for development and confirm it has a `briefings` storage bucket.

Start the app and the local Inngest Dev Server in separate terminals.

```bash
pnpm dev
pnpm inngest:dev
```

The app runs at `http://localhost:3000`. If the Dev Server needs a manual app URL, use `http://localhost:3000/api/inngest`.

## Project structure

| Path | Contents |
| --- | --- |
| `src/app/` | App Router pages, route handlers, and the PWA manifest |
| `src/components/` | Player, topic cards, account forms, and other UI |
| `src/features/` | Server actions for accounts, onboarding, and briefings |
| `src/inngest/` | Scheduled jobs, generation jobs, and events |
| `src/lib/` | Briefing logic and provider integrations |
| `public/` | Service worker, PWA icons, and offline player |
| `supabase/migrations/` | Database schema and access policies |
| `scripts/` | Production Inngest preflight |

## Region preferences

Onboarding and the Account tab (`/account`) offer an optional Indian state/union-territory
selection. On Vercel (`VERCEL=1`), the request's `x-vercel-ip-country` and
`x-vercel-ip-country-region` headers suggest a state. No external IP lookup or
GPS request is made. Local development, other hosts, unsupported countries, and
missing headers fall back to manual selection. See [Vercel request headers](https://vercel.com/docs/headers/request-headers).

The confirmed selection is stored in Supabase Auth user metadata as
`preferred_region: { country: "IN", state: "MH" }` (or `null` for no preference),
with `region_confirmed: true`. Only the chosen state is persisted; raw IPs and
coordinates are not stored by this feature. Saved choices override future
suggestions. The saved region affects only Regional News.

## Production scheduling

The schedule is configured in code. Use the following steps to verify the deployed schedule and playback.

1. Apply the repository's Supabase migrations to the production database. Set `INNGEST_SIGNING_KEY` and `INNGEST_EVENT_KEY` for the Inngest **Production** environment in the production deployment and leave `INNGEST_DEV` unset. Deploy with the provider credentials listed in `.env.example`.
2. Run `pnpm inngest:check-production https://<production-domain>` against the stable production domain. This read-only preflight checks endpoint reachability, cloud mode, key presence, and the advertised function count. It verifies key presence only.
3. In Inngest **Production → Apps**, confirm that `rozcast` synced successfully to `https://<production-domain>/api/inngest`. The [Vercel integration](https://www.inngest.com/docs/durable-execution/deploying-functions/platforms/vercel) can sync on deploy. For a manual setup or a failed sync, [sync or resync the app](https://www.inngest.com/docs/platform-and-operations/apps-and-syncs) after the deployment is live.
4. In the app's function list, confirm `generate-daily-catalogue` advertises `TZ=Asia/Kolkata 0 5 * * *`, `generate-briefing` is registered, and the former `generate-personalized-briefings` scheduler has been removed from the active functions after sync. After 5:00 AM IST (23:30 UTC on the preceding date), confirm the catalogue run started from cron and completed. Follow the emitted events to their generation runs. The scheduler can dispatch zero events when the editions already exist.
5. Verify all seven English editions for the India edition date in `/admin/catalogue` and play one. For an eligible paid account, request a personalized briefing and, if it has a saved region, a regional briefing from For You and verify playback. If a run failed, inspect its failed step in Inngest and match it to the edition's status before retrying.

## Catalogue operations

Topic cards show today's generation state and retain a playable previous-day
edition when available. Refresh the dashboard to retrieve updated status.

Administrators have a **Manage catalogue** link in the signed-in header. The
`/admin/catalogue` page lists all seven scheduled English editions, including
missing editions. It shows statuses, timestamps, generation errors, and playback
links for ready editions. Generate a single missing edition or retry a single
failed edition using its own button; these actions consume provider credits.
Access requires `role: "admin"` in the Supabase user's **app_metadata**, assigned
through a trusted backend or Supabase administration. User-editable user_metadata
does not grant access. No users are granted this role automatically.

Missing-edition generation validates today's canonical cache key and uses an
insert-only claim: existing rows are never reset or overwritten. A concurrent
request that loses the insert claim cannot dispatch another event. Requests from
an old page after midnight must refresh rather than generate a different date.

Retries are limited to today's failed shared catalogue editions. Ready, queued,
and generating editions cannot be retried here. Concurrent requests claim the
failed row atomically; Inngest receives a retry-specific event ID. A failed event
dispatch restores the failed state if the edition is still queued. Generation
errors are visible only to administrators, not on public topic cards.

## Password recovery setup

In Supabase **Authentication → URL Configuration**, set the production Site URL and add
`https://<your-app-domain>/auth/recovery` to Redirect URLs. For local development, also add
`http://localhost:3000/auth/recovery`. Keep the Reset Password email template linked to
`{{ .ConfirmationURL }}` so Supabase verifies the recovery token before redirecting to the app.
Use a production SMTP provider for reliable email delivery.

Users select **Forgot password?** on `/login`, submit their email, and open the emailed link
in the same browser (the SSR PKCE flow uses a browser cookie). The callback exchanges the
one-time code, then `/reset-password` accepts and confirms a new password. Invalid or expired
links offer a new request. Successful resets keep the recovered session signed in.

Manual verification: request a link for a test account, open it in the same browser, check
mismatched/short passwords, save a valid new password, sign out, and verify that only the new
password signs in. Reusing an already consumed link and opening an expired link should offer
a new reset request. Unknown emails should show the same neutral email-sent confirmation.

## Sign-up email verification

In Supabase Authentication, enable **Confirm email** for the Email provider and set the
**Site URL** to the origin of the running app. In the **Confirm signup** email template,
set the confirmation link to:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}">Confirm your email</a>
```

Before release, create a test account, check that sign-in is blocked before confirmation,
and verify that the email link opens onboarding. A used or expired link should return to
sign-up with guidance. Use a test Supabase project with its Site URL set to the local app
origin when testing locally.
