# HUSS HUSS HUSS — AI Video Generator

Turn one photo into a 15-second vertical trend video for the “In This Town” /
“huss huss huss” TikTok format: the line, the lip-sync, three fist pumps and the
original sound, rendered in 9:16.

![HUSS HUSS HUSS AI Video Generator](public/og-huss.png)

> **Preview build:** generation is currently free and returns the selected
> scene’s example cut. No credits are charged and the pricing page replaces
> checkout with a preview CTA. The production model plugs into the same task
> pipeline. See [Going live](#going-live) before selling.

## Scenes

| Mall Strut                                                                                  | Gym Grind                                                                                 |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| <img src="public/videos/huss-mall-poster.jpg" width="240" alt="Mall Strut scene preview" /> | <img src="public/videos/huss-gym-poster.jpg" width="240" alt="Gym Grind scene preview" /> |
| A fit-check walk through a busy mall.                                                       | A late-night set in a working gym.                                                        |

Both scenes are 15 seconds, native 9:16, muted-loop on cards and captioned with
WebVTT. The clips and their posters live in [`public/videos/`](public/videos).

## What is inside

- **Landing site** — poster-style hero, scene wall, photo-first generator, trend
  explainer, pricing, FAQ and a final CTA.
- **Generator** — one photo upload, scene picker, 9:16 phone preview, sound and
  pause controls, demo mode without sign-in.
- **Pricing** — $7.99 per video at launch; the current preview build is free.
- **Content** — three articles: the trend explainer, a photo/how-to guide and
  30 video ideas with captions.
- **SEO** — scene pages, VideoObject / Article / FAQ / ItemList JSON-LD,
  sitemap, `llms.txt` and `llms-full.txt` (full article bodies).
- **Safety** — checkout only accepts one-time `video_*` products; the
  `isVideoCheckoutProduct` guard has a test.

## Quick start

Requirements: **Node.js 22+** and **pnpm 10.34.9** (pinned via `packageManager`).

```bash
pnpm install
cp .env.example .env.development   # then set AUTH_SECRET
pnpm db:push
pnpm rbac:init --admin-email=admin@example.com --admin-password=your-password
pnpm dev
```

Open <http://localhost:3000>. The generator is at `/#create`; the admin panel is
at `/admin` after `rbac:init`.

### Required environment

| Variable                | Purpose                                                     |
| ----------------------- | ----------------------------------------------------------- |
| `VITE_APP_URL`          | Public origin; used for canonical URLs, sitemap and auth    |
| `VITE_APP_NAME`         | App name (defaults to HUSS HUSS HUSS)                       |
| `DATABASE_PROVIDER`     | `sqlite`, `postgres`, `mysql`, `turso` or `d1`              |
| `DATABASE_URL`          | Database connection (`file:data/local.db` for local SQLite) |
| `AUTH_SECRET`           | better-auth secret; `openssl rand -base64 32`               |
| `CONFIG_ENCRYPTION_KEY` | Optional; encrypts admin-panel secrets at rest              |

Provider credentials (payments, OAuth, email, storage, AI, analytics) are
configured in **Admin → Settings** and stored in the database, not in env.

## Scripts

| Command                                | What it does                                  |
| -------------------------------------- | --------------------------------------------- |
| `pnpm dev`                             | Vite dev server on port 3000                  |
| `pnpm build`                           | Production build (Nitro output in `.output/`) |
| `pnpm start`                           | Run the built Nitro server                    |
| `pnpm db:push`                         | Sync the schema (development)                 |
| `pnpm db:generate` / `pnpm db:migrate` | Production migrations                         |
| `pnpm rbac:init`                       | Seed roles/permissions and create an admin    |
| `pnpm test:payment`                    | Payment/credit guard tests                    |

## Going live

1. **Connect a real video provider** in
   [`src/routes/api/video/generate.ts`](src/routes/api/video/generate.ts) and
   set `modelProvider` / `modelName` in
   [`src/content/video/config.ts`](src/content/video/config.ts).
2. Set `previewBuild: false` in the same config. The pricing buy button, FAQ
   answers and generator credit flow switch automatically.
3. Configure payment providers in Admin → Settings, then verify a checkout.
4. Configure R2/S3 in Admin → Settings for persistent uploads.
5. Set production `VITE_APP_URL`, `AUTH_SECRET`, `DATABASE_URL` (and
   `CONFIG_ENCRYPTION_KEY`) in the deployment environment.

### Deployment notes

- `Dockerfile` builds the Nitro server; `.github/workflows/docker-build.yaml`
  builds and pushes an image. It **does not deploy** and does not configure a
  domain, runtime env or database.
- The runtime image contains only `.output`. A SQLite file under `data/` needs a
  mounted volume and an initialized schema; for production prefer PostgreSQL/D1
  with `pnpm db:generate` + `pnpm db:migrate`.
- `wrangler.example.jsonc` is a template; copy it to `wrangler.jsonc` (gitignored)
  for a Cloudflare Workers deployment.
- GitHub Actions does not copy secrets between repositories. If you use
  `ENV_PRODUCTION` to create a build-time `.env.production`, add it to the new
  repository first.

## Project layout

```
src/
├── content/video/        # brand, SEO, scene definitions
├── blocks/               # public page sections + generator
├── components/           # reusable UI (phone player, ticker, cards)
├── routes/               # file routes + API handlers
├── content/posts/        # local MDX articles
├── modules/              # payment, credits, auth, RBAC, posts, ...
└── config/               # env, pricing catalog, database schema
public/videos/            # scene clips, posters, previews and captions
```

## Content and SEO

The public copy is English-only; `/zh` pages canonicalize to the English URLs.
Scene pages and articles are listed in `/sitemap.xml`, `/llms.txt` and
`/llms-full.txt`. The `videos/` folder at the repository root is the original
reference material and is intentionally untracked; the site uses
`public/videos/`.

## License and disclaimer

Built on the ShipAny TanStack template. See [LICENSE](LICENSE) — this is a
commercial ShipAny license, not an open-source license; confirm redistribution
rights before publishing this repository.

HUSS HUSS HUSS is an independent AI video tool. It is not affiliated with
TikTok, Roblox, or the original “In This Town” trend creators. The trend audio
and reference clips may carry their own rights; verify them before paid use.
