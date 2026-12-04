# Video Template — Reuse Guide

Built from `uea162/shipany-tanstack` (main). A reusable AI video template site with a Mock provider.

## What to change for a new vertical (only 2 files)

1. `src/content/video/config.ts` — brandName, hero copy, price/credits, `modelProvider`/`modelName`, `defaultAspectRatio` (default `9:16`) and `previewBuild`
2. `src/content/video/templates.ts` — template list: slug, name, description, category, prompt, poster, duration, tags, useCases

Pages, generator, player, pricing pack and API all read from those two files.

## Mock mode (default)

- Provider: `mock` (`videoSite.modelProvider`)
- `POST /api/video/generate` creates an `ai_task` (mediaType `video`), deducts credits via the base template's atomic credit flow, then immediately marks it `success` with the selected scene's own example cut:
  ```json
  {
    "videos": [
      {
        "videoUrl": "<template.exampleVideoUrl>",
        "thumbnailUrl": "<reference image or poster>",
        "duration": 15
      }
    ]
  }
  ```
- While `videoSite.previewBuild` is `true`, the homepage generator runs entirely as a free preview: it returns the scene's lighter `previewVideoUrl`, charges no credits, and the pricing page replaces checkout with a preview CTA. Flip the flag to `false` in the same change that connects a real provider.
- Homepage generator also has a public demo mode: signed-out visitors get a simulated progress + mock player without credits/login, so the flow can be demoed instantly.
- Failed live tasks revoke credits via the base `ai-tasks` service.

## Going live with a real provider

Replace the mock block in `src/routes/api/video/generate.ts` with a Kie / Fal / Replicate call from `src/core/ai`, keep the same task shape, and poll in `src/routes/api/video/tasks/$id.ts` like the photo template does. Set `modelProvider` / `modelName` in config.ts.

## Routes

- `/` — hero + generator + template wall + how it works + FAQ
- `/templates` — template library
- `/templates/$slug` — template detail / SEO page (prompt, specs, use cases, how-to)
- `/my-videos` — signed-in user's video tasks (9:16 player)
- `/pricing` — per-video billing: `video_single` in `src/config/pricing.ts` (price from `VIDEO_PRICE_USD` in config.ts; credits are an internal unit, never shown in the UI)
- `/api/video/generate`, `/api/video/tasks`, `/api/video/tasks/$id`

## Video spec

- Default aspect ratio: **9:16** (`aspect-[9/16]`) everywhere: generator preview, scene cards, detail player, My Videos
- Default duration: 15s, 24fps (config)
- Scene cards autoplay a lighter 540×960 preview; detail pages play the full 720×1280 cut. Both ship WebVTT captions and an explicit pause/sound control.

## Copying admin settings to a new site (config transfer)

Admin settings live in each site's own DB, not in code — a fresh clone starts
with an empty Settings panel. Instead of re-typing every provider key:

```bash
# On the OLD site (its .env.development / .env.production in place)
pnpm config:transfer export --out=config-export.json

# On the NEW site (its own .env in place) — dry run first, check the preview
pnpm config:transfer import --file=config-export.json
pnpm config:transfer import --file=config-export.json --yes
```

- Export decrypts with the source site's `CONFIG_ENCRYPTION_KEY`; import
  re-encrypts with the target's — the two sites do **not** need the same key.
- Import is a **dry run by default**: it prints every key with masked secret
  values and its action (`create / update / skip-same / skip-site`). Nothing
  is written until `--yes`.
- **Site-specific keys are skipped by default**: `app_name / app_url / app_logo`,
  sender emails, `r2_bucket_name / r2_domain`, analytics IDs, and — importantly —
  **webhook signing secrets** (`stripe_signing_secret`, `paypal_webhook_id`, …),
  because each site registers its own webhook endpoint. Force them only with
  `--include-site`. Classification lives in `src/modules/config/transfer.ts`
  (tests: `pnpm test:config-transfer`).
- The export file contains **plaintext secrets**: it is written mode `0600`
  and `config-export*.json` is gitignored. Delete it after importing.
- After importing OAuth (Google/GitHub) keys, add the new site's redirect URI
  in the provider console — the keys travel, the URI registration does not.

## Local dev

```bash
pnpm install
cp .env.example .env.development  # set AUTH_SECRET etc.
pnpm db:push
pnpm dev  # http://localhost:3000
pnpm build
```
