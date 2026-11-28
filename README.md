# 🎙 NewsPodcast

**Your morning news, as a radio show.**

NewsPodcast is an AI-powered personalised news briefing app built for India. It turns the day's top stories into a short audio podcast, voiced as a conversation between an anchor and a correspondent, in your language, on your topics, ready at 5 AM.

It ships as a **Progressive Web App**: installable on Android from the browser, with no Play Store listing needed.

> **Status:** V2, active development. Authentication, onboarding, the generation pipeline, and the scheduled Free catalogue are implemented. The product is not production-ready yet.

---

## Why

Existing options force a trade-off: great personalisation with robotic audio, or good narration with shallow personalisation and weak language support. NewsPodcast aims to combine both, with native Indian context: English, Hindi and Hinglish, Indian news sources, and a UI designed for low-light commutes.

## Features

- **Two-voice dialogue briefings.** Anchor plus correspondent, so it sounds like radio rather than a text-to-speech readout.
- **7 topics:** India, Business & Markets, Technology, Cricket & Sports, World, Bollywood & Entertainment, Science.
- **Free daily catalogue:** 5-minute English editions generated for every topic each morning.
- **Future paid formats:** 10-minute, 30-minute, and Hinglish editions remain on the roadmap.
- **Curation and personalisation.** Mark headlines as interested or not interested; signals build a taste profile over time.
- **WhatsApp clip sharing.** 30-second audio clips of any story (Paid tier).
- **Offline fallback.** The most recently played briefing is saved once its full audio downloads. Open Offline listening to play it, seek, or resume after losing your connection. Signing out clears the saved audio.
- **Briefing-ready notifications.** Paid listeners get an in-app alert when a daily briefing or regional news edition is ready.
- **Installable PWA.** Rozcast offers installation after the first completed listen, with Add to Home Screen instructions on iPhone and iPad.

### Tiers

| Feature | Free | Standard (₹299/mo) | Paid (₹999/mo) |
| --- | --- | --- | --- |
| Lengths | 5 min | 5 + 10 min | 5 + 10 + 30 min |
| Languages | English | English | English + Hindi for on-demand briefings |
| Voice | Multilingual v2 | Multilingual v2 | ElevenLabs v3 Dialogue |
| Curation | None | Passive (post-listen) | Active (from 7 PM prior evening) |
| Briefing | Pre-cached | Pre-cached | Custom, generated on demand |
| Ads | Loading-screen ad + sponsor | Sponsor only | None |
| WhatsApp clips | No | No | Yes |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), Tailwind CSS, SWR |
| PWA | Service worker + web manifest |
| Backend | Next.js API Routes (serverless) on Vercel Pro |
| Background jobs | Inngest |
| Database + Auth | Supabase (PostgreSQL, Row Level Security, Supabase Auth) |
| News data | GNews API |
| Script generation | OpenAI GPT-4.1-mini |
| Text-to-speech | ElevenLabs (v3 Dialogue + Multilingual v2) |
| Audio storage | Supabase Storage (R2 migration planned) |
| Analytics | PostHog |

## Architecture

### Audio pipeline

Each briefing runs as a multi-step Inngest job with automatic retries:

1. **Fetch.** Query GNews for the topic, keep the top 8–10 articles, deduplicate.
2. **Script.** GPT-4o-mini writes a two-voice dialogue script for the requested length and language.
3. **Sponsor insert.** Prepend a 20-second sponsor read if a slot is active.
4. **Voice.** ElevenLabs synthesises the script with speaker labels.
5. **Upload.** Store the MP3 at a deterministic `/{date}/{language}/{length}/{topic}.mp3` path.
6. **Record.** Write the URL and metadata to the Supabase `briefings` table.
7. **Cache key.** Write the cache key so later requests skip steps 1–6.

### Scheduled daily catalogue

At 5:00 AM IST, an Inngest cron function creates the bounded Free catalogue and fans out one generation event for each topic. The current catalogue contains seven five-minute English editions. Users play completed catalogue audio immediately rather than triggering TTS and waiting. If today’s edition is unavailable, the dashboard can serve the previous day’s completed edition.

### Paid custom briefings

Paid users request personalized daily briefings and regional news on demand from For You. Regional news uses the account’s saved region.

### Personalisation data

Every curation interaction is stored as a row in `curation_events`:

```
user_id, article_id, topic, source, action, timestamp
```

`action` is one of `interested`, `not_interested`, `listened`, `skipped`. Derived scores (topic affinity, source preference, story-type preference) feed future briefing selection. Taste profiles and feature flags live in JSONB columns. Meaningful signal appears at about 30 sessions, a strong profile at about 90.

Core tables: `profiles`, `briefings`, `articles`, `briefing_requests`, and `curation_events`. User data and shared catalogue access are protected with Row Level Security.

## Design

The UI follows a **Dark Editorial** direction: audio-first, warm dark surfaces, and newspaper-style typography.

| Role | Hex |
| --- | --- |
| App background | `#0D0F14` |
| Surface | `#161922` |
| Card | `#1E222D` |
| Amber (primary action, Free/Standard) | `#F5A623` |
| Teal (Paid-only features) | `#2DD4BF` |
| Text primary | `#F0EDE6` |

- **Typefaces:** DM Serif Display (headlines) and Sora (all UI text).
- **Colour rule:** amber for Free and Standard features, teal exclusively for Paid.
- **Signature element:** an animated waveform on the player.
- **Mobile target:** 390px viewport, 44×44pt minimum touch targets, WCAG AA contrast.

Full details are in the [UI Design Specification](docs/NewsPodcast_V2_UI_Design_Spec.docx).

## Getting Started

> The codebase is not scaffolded yet. The steps below describe the intended setup and will be updated as the project takes shape.

### Prerequisites

- Node.js 20+
- Accounts and API keys for Supabase, OpenAI, ElevenLabs, GNews, Cloudflare R2 and Inngest

### Setup

```bash
git clone https://github.com/<your-username>/newspodcast.git
cd newspodcast
npm install
cp .env.example .env.local
npm run dev
```

### Environment variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AI + voice
OPENAI_API_KEY=
ELEVENLABS_API_KEY=

# News
GNEWS_API_KEY=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
R2_PUBLIC_URL=

# Inngest
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=

# Analytics
NEXT_PUBLIC_POSTHOG_KEY=
```

### Local background jobs

```bash
npx inngest-cli@latest dev
```

### Production scheduling

1. Apply the repository's Supabase migrations to the production database. Set `INNGEST_SIGNING_KEY` and `INNGEST_EVENT_KEY` for the Inngest **Production** environment in the production deployment and leave `INNGEST_DEV` unset. Deploy with the provider credentials listed in `.env.example`.
2. Run `pnpm inngest:check-production https://<production-domain>` against the stable production domain. This read-only preflight checks endpoint reachability, cloud mode, key presence, and the advertised function count. It verifies key presence only.
3. In Inngest **Production → Apps**, confirm that `rozcast` synced successfully to `https://<production-domain>/api/inngest`. The [Vercel integration](https://www.inngest.com/docs/durable-execution/deploying-functions/platforms/vercel) can sync on deploy. For a manual setup or a failed sync, [sync or resync the app](https://www.inngest.com/docs/platform-and-operations/apps-and-syncs) after the deployment is live.
4. In the app's function list, confirm `generate-daily-catalogue` advertises `TZ=Asia/Kolkata 0 5 * * *`, `generate-briefing` is registered, and the former `generate-personalized-briefings` scheduler has been removed from the active functions after sync. After 5:00 AM IST (23:30 UTC on the preceding date), confirm the catalogue run started from cron and completed. Follow the emitted events to their generation runs. The scheduler can dispatch zero events when the editions already exist.
5. Verify all seven English editions for the India edition date in `/admin/catalogue` and play one. For an eligible paid account, request a personalized briefing and, if it has a saved region, a regional briefing from For You and verify playback. If a run failed, inspect its failed step in Inngest and match it to the edition's status before retrying.

## Project Structure (planned)

```
.
├── app/                # Next.js App Router: pages and API routes
├── components/         # UI components (player, topic grid, curation list)
├── inngest/            # Pipeline and scheduled job definitions
├── lib/                # Supabase, GNews, OpenAI, ElevenLabs, R2 clients
├── public/             # PWA icons, service worker, offline player
├── supabase/           # Migrations and RLS policies
└── docs/               # Product and design specifications
```

## Roadmap

**V1 (done as a spec).** Proof of concept: pick topics, AI summary, audio in the browser.

**V2 (current).** Accounts, English scheduled catalogue, shared daily caching, and audio playback. Tiered plans, curation, and WhatsApp clips are still in progress.

**V3 candidates** (to be validated with user feedback):

- Payment gateway for INR billing (Razorpay or Cashfree)
- Podcast RSS feed for Apple Podcasts / Spotify
- PWA push notifications ("your briefing is ready")
- Transcript drawer on the player
- Regional languages: Tamil, Telugu, Marathi
- Advertiser self-serve portal
- Referral programme

## Documentation

| Document | Description |
| --- | --- |
| [Product Specification (V2)](docs/NewsPodcast_V2_ProductSpec.pdf) | Stack, architecture, tiers, monetisation |
| [UI Design Specification (V2)](docs/NewsPodcast_V2_UI_Design_Spec.docx) | Screens, palette, typography, interaction rules |
| [Product Requirements (V1)](docs/NewsPodcast_v1.pdf) | Original PRD, superseded by V2 |

## Contributing

The project is in an early, internal phase. Issues and suggestions are welcome; please open an issue before starting work on a pull request.

## License

TBD. Add a `LICENSE` file before making the repository public.
# Catalogue operations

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
suggestions. This preference does not yet alter the shared news catalogue.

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
