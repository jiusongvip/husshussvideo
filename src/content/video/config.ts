import { envConfigs } from '@/config';
import { VIDEO_PRICE_USD } from '@/config/pricing';

export type VideoAspectRatio = '16:9' | '9:16' | '1:1' | '4:3';

/**
 * Everything the HUSS HUSS HUSS vertical changes lives in this file (plus
 * `src/content/video/templates.ts`): brand, copy, SEO, pricing knobs, aspect
 * ratios and feature switches. Pages, the generator, the API and the SEO
 * helpers all read from here, so a new trend vertical never touches a route.
 */
export const videoSite = {
  /**
   * Brand shown in the site header/footer and every SEO title. Keep it
   * separate from VITE_APP_NAME so this marketing site can carry its own
   * brand while the app name stays generic.
   */
  brandName: 'HUSS HUSS HUSS',
  domain: envConfigs.app_url,
  subjectNoun: 'video',
  tagline: 'One photo. One chant. Fifteen seconds.',
  heroTitle: 'Turn one photo into the Huss Huss Huss trend.',
  heroSubtitle:
    'Upload a selfie, pick a scene, and get a 15-second vertical video lip-synced to “in this town everybody goes out partying except me.” No prompts. No editing. Ready to post.',

  // ─── SEO — every page title/description is built from these ─────────────
  /**
   * Locales whose page copy is actually translated. The video copy ships in
   * English only, so /zh video pages canonicalize to the English page and do
   * not claim a zh hreflang until the copy is localized. When you translate
   * the copy, add 'zh' here and the canonical/hreflang/sitemap signals follow.
   */
  indexableLocales: ['en'] as const,
  seo: {
    homeTitle: 'Huss Huss Huss AI Video Generator — One Photo to Video',
    homeDescription: `Huss Huss Huss AI Video Generator: upload one photo, pick Mall Strut or Gym Grind, and get a 15-second 9:16 trend clip with lip-sync. $${VIDEO_PRICE_USD}.`,
    templatesTitle: 'Huss Huss Huss Scenes — Mall & Gym AI Video Templates',
    templatesDescription:
      'Two launch scenes for the Huss Huss Huss trend: Mall Strut and Gym Grind. Each is a 15-second 9:16 video with lip-sync, fist pumps and the original sound.',
    pricingTitle: `Huss Huss Huss Video Pricing — $${VIDEO_PRICE_USD} per Video`,
    pricingDescription:
      'One photo, one scene, one 15-second 9:16 video. Pay once per video, no subscription — and a failed generation is re-credited.',
    /** 1200×630 social preview used by og:image / twitter:image. */
    ogImage: '/og-huss.png',
    ogImageAlt:
      'HUSS HUSS HUSS AI Video Generator — upload one photo, get a 15-second vertical trend video',
  },

  // ─── Pricing — one-time purchase per video ──────────────────────────────
  /** Price per video in USD. One purchase = one video. */
  priceUsd: VIDEO_PRICE_USD,
  /**
   * Internal generation units charged for one video. The user buys videos,
   * never credits; this stays 1 so every purchase unlocks one generation.
   */
  unitsPerVideo: 1,
  // Provider — 'hfsy' (Seedance 2.5 via hfsyapi.cn) is wired in
  // src/routes/api/video/generate.ts; it stays on the mock until a key is set.
  modelProvider: 'hfsy',
  modelName: 'sd-2.5-480',
  /** Output resolution tier the hfsy provider requests ('480p' | '720p' | '1080p'). */
  resolution: '480p',
  /**
   * True while generation returns a scene example instead of a custom render.
   * The generator, pricing page and FAQ show an honest preview notice while
   * this is on; flip it to false in the same change that connects a real
   * provider so the notice disappears everywhere.
   */
  previewBuild: true,
  // The trend is vertical-native: 9:16 is the only output ratio this site sells.
  defaultAspectRatio: '9:16' as VideoAspectRatio,
  supportedAspectRatios: ['9:16'] as VideoAspectRatio[],
  defaultDurationSeconds: 15,
  defaultFps: 24,

  /**
   * How many reference images one generation may use. One clear photo is the
   * whole input for this trend — the generator UI, the uploader and the
   * generate API all read this number.
   */
  referenceImageLimit: 1,
  uploadMaxMb: 10,

  /**
   * The blog carries the trend explainer and how-to articles that support the
   * new-word launch. Guest posts (Admin → Settings → Users) also need it on.
   */
  blogEnabled: true,

  // Public sample MP4 used when a scene has no example of its own, plus the
  // Demo-mode fallback for signed-out visitors.
  mockVideoUrl: '/videos/huss-mall.mp4',
  mockPosterGradient: 'from-huss-lime via-huss-pink to-huss-ink',
} as const;

export function aspectRatioClass(ratio: string) {
  switch (ratio) {
    case '9:16':
      return 'aspect-[9/16]';
    case '1:1':
      return 'aspect-square';
    case '4:3':
      return 'aspect-[4/3]';
    case '16:9':
    default:
      return 'aspect-video';
  }
}
