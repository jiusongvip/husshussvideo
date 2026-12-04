import { videoSite } from './config';

export type VideoTemplate = {
  slug: string;
  name: string;
  description: string;
  /**
   * Longer copy shown on the template detail page. Unique per template, so
   * every template URL has real content of its own for search engines.
   */
  longDescription?: string;
  /** Optional meta-description override; defaults to `description`. */
  seoDescription?: string;
  category: string;
  prompt: string;
  /** The moving example shown on cards, detail pages and mock generations. */
  exampleVideoUrl: string;
  /** Lighter cut (540×960) for autoplaying cards so the homepage stays fast. */
  previewVideoUrl: string;
  /** WebVTT captions for the spoken line and the chant. */
  captionsUrl: string;
  poster: string;
  durationSeconds: number;
  aspectRatio: typeof videoSite.defaultAspectRatio;
  tags: string[];
  useCases: string[];
  /** The line the uploaded face lip-syncs in this scene. */
  trendLine: string;
  /** Audio credit shown on detail pages. */
  audioLabel: string;
  /** ISO date the example scene was published — used by VideoObject JSON-LD. */
  publishedAt: string;
  videoWidth: number;
  videoHeight: number;
};

const scenes: VideoTemplate[] = [
  {
    slug: 'mall-strut',
    name: 'Mall Strut',
    description:
      'A fit-check walk through a busy mall, lip-synced to the line everyone knows.',
    longDescription:
      'Mall Strut drops you into a bright shopping-mall atrium in front of the escalators. The uploaded face lip-syncs “in this town everybody goes out partying except me,” then lands three fist pumps on “huss, huss, huss” while the camera keeps a handheld selfie framing. It is the scene for fit checks, haul openings and retail drops — anywhere the outfit is the point and the mall is the backdrop. The original trend audio is baked in, the cut runs 15 seconds, and the frame is vertical 9:16 from the first frame to the last.',
    seoDescription: `Make a Huss Huss Huss Mall Strut video from one photo. 15-second 9:16 AI video with lip-sync, three fist pumps and the original “in this town” sound. $${videoSite.priceUsd} per video.`,
    category: 'Lifestyle',
    prompt:
      'Create a 15-second vertical 9:16 UGC-style video from the uploaded photo. The person lip-syncs “in this town everybody goes out partying except me” while walking through a bright shopping mall in front of an escalator, then does three fist pumps on “huss, huss, huss”. Handheld selfie framing, natural indoor light, casual streetwear, original trend audio, no text overlays.',
    exampleVideoUrl: '/videos/huss-mall.mp4',
    previewVideoUrl: '/videos/huss-mall-preview.mp4',
    captionsUrl: '/videos/huss-mall.en.vtt',
    poster: '/videos/huss-mall-poster.jpg',
    durationSeconds: 15,
    aspectRatio: '9:16',
    tags: ['mall', 'fit check', 'shopping', 'lifestyle', 'ugc', 'trend'],
    useCases: [
      'Fit checks and outfit drops',
      'Shopping hauls',
      'Retail and fashion brand posts',
      'Mall day vlogs',
    ],
    trendLine: 'In this town everybody goes out partying except me.',
    audioLabel: 'Original Huss Huss Huss trend audio',
    publishedAt: '2026-12-04',
    videoWidth: 720,
    videoHeight: 1280,
  },
  {
    slug: 'gym-grind',
    name: 'Gym Grind',
    description:
      'A late-night gym set — the line, the three HUSS fist pumps, and no plans to stop.',
    longDescription:
      'Gym Grind puts you under the overhead lights of a working gym, racks and plates behind you. The uploaded face delivers “in this town everybody goes out partying except me,” hits the three-beat “huss, huss, huss” fist pump, and keeps the deadpan stare straight into the lens. Use it for progress posts, coaching content, supplement drops and the 11pm session nobody claps for. Everything — the audio, the timing, the 15-second cut, the 9:16 frame — is generated with the scene.',
    seoDescription: `Make a Huss Huss Huss Gym Grind video from one photo. 15-second 9:16 AI video with the “in this town” lip-sync, three fist pumps and original sound. $${videoSite.priceUsd} per video.`,
    category: 'Fitness',
    prompt:
      'Create a 15-second vertical 9:16 UGC-style video from the uploaded photo. The person stands in a working gym under overhead lights, lip-syncs “in this town everybody goes out partying except me”, then does three fist pumps on “huss, huss, huss” while looking straight into the camera. Handheld selfie framing, realistic gym lighting, casual athletic wear, original trend audio, no text overlays.',
    exampleVideoUrl: '/videos/huss-gym.mp4',
    previewVideoUrl: '/videos/huss-gym-preview.mp4',
    captionsUrl: '/videos/huss-gym.en.vtt',
    poster: '/videos/huss-gym-poster.jpg',
    durationSeconds: 15,
    aspectRatio: '9:16',
    tags: ['gym', 'fitness', 'grind', 'motivation', 'ugc', 'trend'],
    useCases: [
      'Gym and fitness creator posts',
      'Coaching and program promos',
      'Supplement and apparel drops',
      'Progress and discipline reels',
    ],
    trendLine: 'In this town everybody goes out partying except me.',
    audioLabel: 'Original Huss Huss Huss trend audio',
    publishedAt: '2026-12-04',
    videoWidth: 720,
    videoHeight: 1280,
  },
];

export const videoTemplates: VideoTemplate[] = scenes;

export function getVideoTemplate(slug: string) {
  return videoTemplates.find((t) => t.slug === slug);
}

/** Templates to cross-link from a detail page: same category first. */
export function relatedVideoTemplates(slug: string, limit = 3) {
  const current = getVideoTemplate(slug);
  if (!current) return [];
  return [...videoTemplates]
    .filter((t) => t.slug !== slug)
    .sort((a, b) => {
      const aSame = a.category === current.category ? 0 : 1;
      const bSame = b.category === current.category ? 0 : 1;
      return aSame - bSame;
    })
    .slice(0, limit);
}
