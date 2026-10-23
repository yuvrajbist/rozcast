# 🎙 NewsPodcast

**Your morning news, as a radio show.**

NewsPodcast is an AI-powered personalised news briefing app built for India. It turns the day's top stories into a short audio podcast, voiced as a conversation between an anchor and a correspondent, in your language, on your topics, ready at 5 AM.

It ships as a **Progressive Web App**: installable on Android from the browser, with no Play Store listing needed.

> **Status:** V2, pre-development. The product and UI specs are finalised and the build is starting. Nothing here is production-ready yet.

---

## Why

Existing options force a trade-off: great personalisation with robotic audio, or good narration with shallow personalisation and weak language support. NewsPodcast aims to combine both, with native Indian context: English, Hindi and Hinglish, Indian news sources, and a UI designed for low-light commutes.

## Features

- **Two-voice dialogue briefings.** Anchor plus correspondent, so it sounds like radio rather than a text-to-speech readout.
- **7 topics:** India, Business & Markets, Technology, Cricket & Sports, World, Bollywood & Entertainment, Science.
- **3 lengths:** 5 min (4–5 headlines), 10 min (8–10 stories), 30 min (deep dive).
- **3 languages:** English, Hindi, Hinglish.
- **Curation and personalisation.** Mark headlines as interested or not interested; signals build a taste profile over time.
- **WhatsApp clip sharing.** 30-second audio clips of any story (Paid tier).
- **Offline fallback.** Last session's audio plays from cache.
- **Installable PWA.** The install prompt appears only after a user's first completed listen.

### Tiers

| Feature | Free | Standard (₹299/mo) | Paid (₹999/mo) |
| --- | --- | --- | --- |
| Lengths | 5 min | 5 + 10 min | 5 + 10 + 30 min |
| Languages | English | English + Hindi | English + Hindi + Hinglish |
| Voice | Multilingual v2 | Multilingual v2 | ElevenLabs v3 Dialogue |
| Curation | None | Passive (post-listen) | Active (from 7 PM prior evening) |
| Briefing | Pre-cached | Pre-cached | Custom, generated at 5 AM IST |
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
| Script generation | OpenAI GPT-4o-mini |
| Text-to-speech | ElevenLabs (v3 Dialogue + Multilingual v2) |
| Audio storage + CDN | Cloudflare R2 |
| Analytics | PostHog |

## Architecture

### Audio pipeline

Each briefing runs as a multi-step Inngest job with automatic retries:

1. **Fetch.** Query GNews for the topic, keep the top 8–10 articles, deduplicate.
2. **Script.** GPT-4o-mini writes a two-voice dialogue script for the requested length and language.
3. **Sponsor insert.** Prepend a 20-second sponsor read if a slot is active.
4. **Voice.** ElevenLabs synthesises the script with speaker labels.
5. **Upload.** Store the MP3 in R2 at `/{topic}/{language}/{length}/{date}.mp3`.
6. **Record.** Write the URL and metadata to the Supabase `briefings` table.
7. **Cache key.** Write the cache key so later requests skip steps 1–6.

### Lazy caching

Briefings are not unique per user. A Technology / English / 10-minute briefing is identical for everyone on a given day, so each `topic + language + length` combination is generated **once per day** by the first requester and served from R2 to everyone after. Cache keys expire at midnight IST.

### Paid custom briefings

Paid users' curated article lists produce unique audio, so these are pre-scheduled instead of generated on demand:

- Headline list opens at **7:00 PM IST** the evening before.
- Curation cutoff is **5:00 AM IST**.
- An Inngest scheduled job at 5 AM reads pending curation lists and dispatches generation.
- Users who didn't curate get the standard cached briefing.

### Personalisation data

Every curation interaction is stored as a row in `curation_events`:

```
user_id, article_id, topic, source, action, timestamp
```

`action` is one of `interested`, `not_interested`, `listened`, `skipped`. Derived scores (topic affinity, source preference, story-type preference) feed future briefing selection. Taste profiles and feature flags live in JSONB columns. Meaningful signal appears at about 30 sessions, a strong profile at about 90.

Core tables: `users`, `briefings`, `topics`, `preferences`, `curation_events`, `sessions`. All user data is protected with Row Level Security.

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

## Project Structure (planned)

```
.
├── app/                # Next.js App Router: pages and API routes
├── components/         # UI components (player, topic grid, curation list)
├── inngest/            # Pipeline and scheduled job definitions
├── lib/                # Supabase, GNews, OpenAI, ElevenLabs, R2 clients
├── public/             # PWA manifest, icons, service worker
├── supabase/           # Migrations and RLS policies
└── docs/               # Product and design specifications
```

## Roadmap

**V1 (done as a spec).** Proof of concept: pick topics, AI summary, audio in the browser.

**V2 (current).** Accounts, Hindi/English/Hinglish, tiered plans, curation, lazy caching, PWA, WhatsApp clips.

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
