import type { ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Dumbbell,
  Gauge,
  ImagePlus,
  Laugh,
  Layers,
  Music2,
  PawPrint,
  Play,
  Quote,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  UserRound,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { cn } from '@/lib/utils';
import { Marquee } from '@/components/marquee';
import { PhoneVideo } from '@/components/phone-video';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { videoSite } from '@/content/video/config';
import { videoCreateHref } from '@/content/video/seo';
import { videoTemplates } from '@/content/video/templates';

const limeButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-huss-lime px-6 py-3 text-sm font-semibold text-huss-ink transition-colors hover:bg-huss-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-huss-lime';
const ghostButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-huss-line px-6 py-3 text-sm font-semibold text-huss-paper transition-colors hover:border-huss-lime hover:text-huss-lime';

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-huss-dim flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.24em] uppercase">
      <span className="bg-huss-lime inline-block size-1.5" aria-hidden />
      {children}
    </p>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('max-w-3xl', className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-display text-huss-paper mt-4 text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.9] tracking-[-0.01em] uppercase">
        {title}
      </h2>
      {description ? (
        <p className="text-huss-paper/65 mt-5 max-w-2xl text-base leading-7 sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function VideoTicker() {
  return (
    <div className="bg-huss-lime text-huss-ink border-huss-ink border-y-2 py-3 select-none">
      <Marquee
        items={[
          'IN THIS TOWN EVERYBODY GOES OUT PARTYING EXCEPT ME',
          'HUSS HUSS HUSS',
          'ONE PHOTO → 15 SECONDS',
          '#INTHISTOWN',
        ]}
        separator="/"
        itemClassName="font-display text-xl uppercase tracking-tight sm:text-2xl"
        durationSeconds={26}
      />
    </div>
  );
}

export function VideoHero() {
  return (
    <section className="huss-grain bg-huss-ink relative overflow-hidden px-4 pt-10 pb-16 sm:px-6 sm:pt-16 sm:pb-24">
      {/* Atmosphere: lime glow + a fine grid that fades out. */}
      <div
        aria-hidden
        className="bg-huss-lime/20 pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full blur-[140px]"
      />
      <div
        aria-hidden
        className="huss-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_75%)] opacity-[0.35]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
        <div>
          <div className="animate-huss-rise border-huss-line bg-huss-paper/[0.03] text-huss-paper/80 inline-flex max-w-full items-center gap-2.5 rounded-full border px-3 py-2 font-mono text-[10px] tracking-[0.16em] whitespace-nowrap uppercase backdrop-blur-sm sm:px-4 sm:text-[11px] sm:tracking-[0.18em]">
            <span className="animate-huss-blink bg-huss-lime inline-block size-1.5 shrink-0 rounded-full" />
            The In This Town trend
            <span className="text-huss-dim hidden sm:inline">· 9:16 · 15s</span>
          </div>

          <h1
            aria-label="HUSS HUSS HUSS — AI Video Generator"
            className="animate-huss-rise font-display mt-7 text-[clamp(4.4rem,12vw,9rem)] leading-[0.78] tracking-[-0.015em] uppercase [animation-delay:80ms]"
          >
            <span className="text-huss-paper block">Huss</span>{' '}
            <span className="huss-text-stroke block">Huss</span>{' '}
            <span className="text-huss-lime block">Huss</span>{' '}
            <span className="mt-6 flex items-center gap-3 leading-none">
              <span className="bg-huss-lime h-px w-10" aria-hidden />
              <span className="text-huss-paper font-mono text-xs font-semibold tracking-[0.3em]">
                AI Video Generator
              </span>
            </span>
          </h1>

          <p className="animate-huss-rise text-huss-paper/70 mt-6 max-w-xl text-base leading-7 [animation-delay:200ms] sm:text-lg">
            Upload one photo. Get a 15-second vertical video of you grinding
            while everyone else is out partying. Lip-synced, fist-pumped and
            ready to post — no prompts, no editing.
          </p>

          <div className="animate-huss-rise mt-8 flex flex-wrap items-center gap-3 [animation-delay:260ms]">
            <a href="#create" className={limeButton}>
              {videoSite.previewBuild
                ? 'Try it free — no sign-in'
                : `Generate my video — $${videoSite.priceUsd}`}
              <ArrowRight className="size-4" />
            </a>
            <a href="#scenes" className={ghostButton}>
              <Play className="size-3.5" />
              See the scenes
            </a>
          </div>

          <ul className="animate-huss-rise text-huss-dim mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] tracking-[0.12em] uppercase [animation-delay:320ms]">
            {[
              'One photo in',
              '15 seconds out',
              'Original sound',
              'No watermark',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="text-huss-lime size-3.5" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Two real examples, phone-first. */}
        <div className="relative mx-auto w-full max-w-[560px]">
          <div
            aria-hidden
            className="bg-huss-lime/15 pointer-events-none absolute inset-x-8 top-10 bottom-0 rounded-full blur-[90px]"
          />
          <div
            className="huss-dots absolute -inset-x-4 inset-y-6 opacity-40"
            aria-hidden
          />

          <div className="relative flex items-start justify-center">
            <PhoneVideo
              src="/videos/huss-mall-preview.mp4"
              poster="/videos/huss-mall-poster.jpg"
              captionsSrc="/videos/huss-mall.en.vtt"
              badge="Mall"
              label="01 / Mall Strut"
              className="w-[46%] max-w-[248px] translate-y-10 -rotate-6 sm:translate-y-12"
            />
            <PhoneVideo
              src="/videos/huss-gym-preview.mp4"
              poster="/videos/huss-gym-poster.jpg"
              captionsSrc="/videos/huss-gym.en.vtt"
              badge="Gym"
              label="02 / Gym Grind"
              className="w-[46%] max-w-[248px] -translate-x-3 rotate-3"
            />
          </div>

          <div className="absolute -top-2 left-2 sm:left-6">
            <span className="font-display bg-huss-lime text-huss-ink inline-flex size-20 -rotate-12 items-center justify-center rounded-full text-center text-[13px] leading-[1.05] uppercase shadow-[0_10px_30px_-8px_rgba(204,255,0,0.6)] sm:size-24 sm:text-sm">
              3×
              <br />
              Huss
            </span>
          </div>

          <p className="text-huss-dim mt-14 text-center font-mono text-[10px] tracking-[0.22em] uppercase sm:mt-12">
            Real scene previews · 9:16 · 15s
          </p>
        </div>
      </div>
    </section>
  );
}

export function VideoTemplateWall() {
  return (
    <section
      id="scenes"
      className="bg-huss-ink scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="01 / The scenes"
            title={
              <>
                Two scenes.
                <br />
                <span className="text-huss-lime">Zero editing.</span>
              </>
            }
            description="Pick the backdrop and the generator does the rest: the line, the timing, the three HUSS fist pumps and the original sound. Swap the face, keep the format."
          />
          <Link
            href="/templates"
            className="border-huss-line text-huss-paper hover:border-huss-lime hover:text-huss-lime inline-flex items-center gap-2 border-b pb-1 text-sm font-medium transition-colors"
          >
            All scenes
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {videoTemplates.map((t, index) => (
            <article
              key={t.slug}
              className="group border-huss-line bg-huss-paper/[0.025] hover:border-huss-lime/60 relative overflow-hidden rounded-[2rem] border p-5 transition-colors sm:p-6"
            >
              <div className="flex flex-col gap-6 sm:flex-row">
                <PhoneVideo
                  src={t.previewVideoUrl}
                  poster={t.poster}
                  captionsSrc={t.captionsUrl}
                  badge={`${t.durationSeconds}s`}
                  label={`0${index + 1}`}
                  className="mx-auto w-full max-w-[220px] shrink-0 sm:mx-0"
                />

                <div className="flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-huss-dim font-mono text-[11px] tracking-[0.2em] uppercase">
                      {t.category}
                    </span>
                    <span className="font-display text-huss-line text-3xl">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="font-display text-huss-paper mt-2 text-4xl leading-none uppercase">
                    {t.name}
                  </h3>
                  <p className="text-huss-paper/65 mt-3 text-sm leading-6">
                    {t.description}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {t.tags.slice(0, 3).map((tag) => (
                      <li
                        key={tag}
                        className="border-huss-line text-huss-dim rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center gap-5 pt-6 text-sm">
                    <a
                      href={videoCreateHref(t.slug)}
                      className="text-huss-lime hover:text-huss-paper inline-flex items-center gap-2 font-semibold transition-colors"
                    >
                      Use this scene
                      <ArrowRight className="size-4" />
                    </a>
                    <Link
                      href={`/templates/${t.slug}`}
                      className="text-huss-paper/70 decoration-huss-line hover:text-huss-paper underline underline-offset-4 transition-colors"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const specs = [
  { value: '1', label: 'Photo in', note: 'A clear, front-facing shot' },
  { value: '15s', label: 'Runtime', note: 'Cut to the trend audio' },
  { value: '9:16', label: 'Frame', note: 'Vertical-native, full-screen' },
  {
    value: `$${videoSite.priceUsd}`,
    label: 'Per video',
    note: 'One-time, no subscription',
  },
];

export function VideoSpecs() {
  return (
    <section className="border-huss-line bg-huss-ink border-y px-4 sm:px-6">
      <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {specs.map((spec, index) => (
          <div
            key={spec.label}
            className={cn(
              'px-2 py-8 sm:px-6 sm:py-10',
              index % 2 === 1 && 'border-huss-line border-l',
              index > 1 && 'border-huss-line border-t lg:border-t-0',
              index === 2 && 'lg:border-l'
            )}
          >
            <p className="font-display text-huss-paper text-4xl leading-none sm:text-5xl">
              {spec.value}
            </p>
            <p className="text-huss-lime mt-3 font-mono text-[11px] tracking-[0.2em] uppercase">
              {spec.label}
            </p>
            <p className="text-huss-dim mt-1 text-sm">{spec.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function VideoHowItWorks() {
  const steps = [
    {
      title: 'Upload one photo',
      description:
        'A clear, front-facing shot with good light. Face and shoulders in frame. No group photos, no sunglasses, no blur.',
      icon: ImagePlus,
      note: 'JPG, PNG or WebP · up to 10MB',
    },
    {
      title: 'Pick your scene',
      description:
        'Mall Strut or Gym Grind. The line, the three fist pumps and the original sound are already built into the scene.',
      icon: Layers,
      note: '15 seconds · 9:16 · sound on',
    },
    {
      title: 'Post it',
      description:
        'Your video lands in My Videos as a vertical MP4. Download it, caption it, post it. No timeline, no export settings.',
      icon: Download,
      note: 'No watermark · ready to share',
    },
  ];

  return (
    <section
      id="how"
      className="huss-grain bg-huss-ink relative scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="02 / How it works"
          title={
            <>
              Three steps.
              <br />
              <span className="text-huss-lime">No timeline.</span>
            </>
          }
          description="This is not a prompt box. There is nothing to write, keyframe or colour-grade — just one photo and one scene."
        />

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="group border-huss-line bg-huss-paper/[0.025] hover:border-huss-lime/50 relative overflow-hidden rounded-[1.75rem] border p-6 transition-colors sm:p-7"
            >
              <div className="flex items-start justify-between">
                <span className="bg-huss-lime text-huss-ink flex size-11 items-center justify-center rounded-full">
                  <step.icon className="size-5" />
                </span>
                <span className="font-display text-huss-paper/10 group-hover:text-huss-lime/30 text-5xl leading-none transition-colors">
                  0{index + 1}
                </span>
              </div>
              <h3 className="font-display text-huss-paper mt-8 text-2xl uppercase">
                {step.title}
              </h3>
              <p className="text-huss-paper/65 mt-3 text-sm leading-6">
                {step.description}
              </p>
              <p className="border-huss-line text-huss-dim mt-5 border-t pt-3 font-mono text-[10px] tracking-[0.16em] uppercase">
                {step.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  {
    title: 'One photo. No prompt.',
    description:
      'The scene writes the prompt. You bring the face — the generator handles framing, motion and timing.',
    icon: Wand2,
  },
  {
    title: 'Lip-sync built in',
    description:
      'Your mouth matches the line “in this town everybody goes out partying except me.” No dubbing, no manual sync.',
    icon: Music2,
  },
  {
    title: 'The original sound',
    description:
      'The trend audio is part of the scene, so the video sounds like the videos already on the FYP.',
    icon: Zap,
  },
  {
    title: 'Native 9:16',
    description:
      'One vertical frame from start to finish — not a cropped landscape video with black bars.',
    icon: Smartphone,
  },
  {
    title: 'Three-beat fist pump',
    description:
      'The three HUSS beats are timed into the scene. It reads as the trend, not a generic talking head.',
    icon: Sparkles,
  },
  {
    title: 'HD, no watermark',
    description:
      'Download a clean MP4 you can post anywhere. No logo, no paywall on the export.',
    icon: Download,
  },
  {
    title: 'Fast turnaround',
    description:
      'Minutes, not an afternoon. Generate, preview and download from the same page.',
    icon: Gauge,
  },
  {
    title: 'Your photo stays yours',
    description:
      'Uploads are used only to render the video you requested — never sold or used to train models.',
    icon: ShieldCheck,
  },
];

export function VideoFeatures() {
  return (
    <section className="bg-huss-ink px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="03 / Why it hits"
            title={
              <>
                Built for
                <br />
                <span className="text-huss-lime">the FYP.</span>
              </>
            }
          />
          <p className="text-huss-paper/60 max-w-md text-sm leading-6">
            Everything the Huss Huss Huss AI Video Generator needs, nothing you
            have to edit. Every scene ships with the timing, the sound and the
            punchline already in place.
          </p>
        </div>

        <div className="border-huss-line bg-huss-line mt-12 grid gap-px overflow-hidden rounded-[1.75rem] border sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group bg-huss-ink hover:bg-huss-paper/[0.035] p-6 transition-colors"
            >
              <feature.icon className="text-huss-lime size-5" />
              <h3 className="text-huss-paper mt-5 font-semibold">
                {feature.title}
              </h3>
              <p className="text-huss-paper/60 mt-2 text-sm leading-6">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const useCases = [
  {
    title: 'Creators',
    description:
      'A trend-ready post on days you have nothing to film. One photo clears the whole “what do I post?” problem.',
    icon: UserRound,
  },
  {
    title: 'Gyms & coaches',
    description:
      'Put every client and every coach in the Gym Grind scene. Discipline content without a shoot day.',
    icon: Dumbbell,
  },
  {
    title: 'Retail & fit checks',
    description:
      'Mall Strut is a fit-check format built for new drops, hauls and store launches.',
    icon: ShoppingBag,
  },
  {
    title: 'Meme pages',
    description:
      'Ship the trend while it is still the trend. Two scenes, one upload, zero editing time.',
    icon: Laugh,
  },
  {
    title: 'Friend groups',
    description:
      'Make one for everyone. Upload a photo each and send back a 15-second roast they cannot ignore.',
    icon: Users,
  },
  {
    title: 'Pets & alter egos',
    description:
      'A clear photo of a cat, a dog or your gym alter ego works too — the scene does not judge.',
    icon: PawPrint,
  },
];

export function VideoUseCases() {
  return (
    <section className="huss-grain bg-huss-ink relative px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="04 / Use cases"
          title={
            <>
              Who&apos;s
              <br />
              <span className="text-huss-lime">hussing?</span>
            </>
          }
          description="Anyone with one photo and something to prove. The trend works because everyone is grinding on something — pick yours."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {useCases.map((useCase, index) => (
            <div
              key={useCase.title}
              className="group border-huss-line hover:border-huss-lime/60 rounded-[1.5rem] border p-6 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="border-huss-line text-huss-lime flex size-10 items-center justify-center rounded-full border">
                  <useCase.icon className="size-4.5" />
                </span>
                <span className="text-huss-dim font-mono text-[10px] tracking-[0.18em]">
                  0{index + 1}
                </span>
              </div>
              <h3 className="font-display text-huss-paper mt-6 text-2xl uppercase">
                {useCase.title}
              </h3>
              <p className="text-huss-paper/60 mt-2 text-sm leading-6">
                {useCase.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VideoTrendExplainer() {
  return (
    <section
      id="what-is"
      className="huss-grain bg-huss-paper text-huss-ink relative scroll-mt-16 overflow-hidden px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <h2 className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.24em] uppercase">
              <span className="bg-huss-ink inline-block size-1.5" aria-hidden />
              What is the Huss Huss Huss AI Video Generator?
            </h2>
            <Quote className="text-huss-ink/20 mt-8 size-10 rotate-180" />
            <blockquote className="font-display mt-4 text-[clamp(2.2rem,5vw,4rem)] leading-[0.92] uppercase">
              In this town everybody goes out partying{' '}
              <span className="bg-huss-lime px-1.5">except me.</span>
            </blockquote>
            <p className="text-huss-ink/70 mt-6 max-w-xl text-base leading-7">
              “Huss huss huss” is the breathy three-beat chant attached to the
              &ldquo;In This Town&rdquo; meme: a Roblox basketball animation
              that became a TikTok format in November 2026. The bit is always
              the same — everyone else is out, and you are grinding.
            </p>
            <p className="text-huss-ink/70 mt-4 max-w-xl text-base leading-7">
              The HUSS HUSS HUSS AI Video Generator turns one photo into that
              same 15 seconds: choose Mall Strut or Gym Grind, and the scene
              supplies the lip-sync, the three fist pumps and the original
              sound.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/blog/what-is-huss-huss-huss"
                className="bg-huss-ink text-huss-paper hover:bg-huss-ink/85 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors"
              >
                Read the full story
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/blog/how-to-make-huss-huss-huss-video"
                className="border-huss-ink/20 hover:border-huss-ink inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors"
              >
                How to make one
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-1">
            {[
              {
                label: 'The line',
                title: '“In this town everybody goes out partying except me.”',
                body: 'The opening confession. Deadpan, first person, straight into the lens.',
              },
              {
                label: 'The chant',
                title: 'Huss. Huss. Huss.',
                body: 'Three breathy beats, three fist pumps. It sounds like work — and that is the joke.',
              },
              {
                label: 'The scene',
                title: 'Gym. Mall. Anywhere you grind.',
                body: 'The backdrop sells the bit. This generator ships the two scenes the trend made famous.',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="border-huss-ink/15 rounded-[1.25rem] border bg-white/40 p-5 sm:p-6"
              >
                <p className="text-huss-ink/65 font-mono text-[10px] tracking-[0.22em] uppercase">
                  {item.label}
                </p>
                <h3 className="font-display mt-2 text-2xl leading-tight uppercase">
                  {item.title}
                </h3>
                <p className="text-huss-ink/65 mt-2 text-sm leading-6">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function VideoPricingTeaser() {
  return (
    <section
      id="pricing"
      className="bg-huss-ink scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <SectionHeading
            eyebrow="05 / Pricing"
            title={
              <>
                One video.
                <br />
                <span className="text-huss-lime">One price.</span>
              </>
            }
            description="Buy a video when the idea hits. Every scene costs the same, nothing renews, and a failed generation is re-credited."
          />
          <ul className="text-huss-paper/70 mt-7 space-y-3 text-sm">
            {[
              '15-second 9:16 video with the original sound',
              'Lip-sync and three-beat fist pump included',
              'HD MP4, no watermark',
              'Any scene — Mall Strut or Gym Grind',
              'One-time purchase. No subscription.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="text-huss-lime mt-0.5 size-4 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div
            aria-hidden
            className="bg-huss-lime/20 absolute -inset-3 rounded-[2.25rem] blur-2xl"
          />
          <div className="bg-huss-lime text-huss-ink relative rounded-[2rem] p-7 sm:p-9">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase">
                One video
              </p>
              <span className="bg-huss-ink text-huss-lime rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase">
                Pay as you go
              </span>
            </div>
            <p className="font-display mt-6 text-7xl leading-none tracking-tight sm:text-8xl">
              ${videoSite.priceUsd}
            </p>
            <p className="text-huss-ink/70 mt-2 text-sm">
              {videoSite.previewBuild
                ? 'launch price · preview is free'
                : 'per video · no subscription'}
            </p>

            <div className="border-huss-ink/20 mt-7 space-y-2.5 border-t pt-5 text-sm">
              <p className="flex items-center gap-2">
                <Check className="size-4" /> Works with every scene
              </p>
              <p className="flex items-center gap-2">
                <Check className="size-4" /> Download from My Videos
              </p>
              <p className="flex items-center gap-2">
                <Check className="size-4" /> Failed generations re-credited
              </p>
            </div>

            <Link
              href="/pricing"
              className="bg-huss-ink text-huss-paper hover:bg-huss-ink/85 mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-colors"
            >
              {videoSite.previewBuild ? 'See launch pricing' : 'Buy a video'}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export const videoFaqItems: [string, string][] = [
  [
    'What is Huss Huss Huss?',
    'Huss Huss Huss is the “In This Town” TikTok trend: a 15-second vertical video where you lip-sync “in this town everybody goes out partying except me,” hit three fist pumps on “huss, huss, huss,” and get back to grinding while everyone else parties.',
  ],
  [
    'How does the AI video generator work?',
    'Upload one clear photo, pick Mall Strut or Gym Grind, and generate. The scene supplies the line, the lip-sync, the three fist pumps, the original trend audio and the 9:16 frame. You get a 15-second video in My Videos.',
  ],
  [
    'What photo should I upload?',
    'A clear, front-facing photo with good light, showing your face and shoulders. Avoid group photos, heavy shadows, sunglasses, hats that hide your face, or anything blurry. One face per photo works best.',
  ],
  [
    'What do I actually get?',
    videoSite.previewBuild
      ? `The live build delivers a ${videoSite.defaultDurationSeconds}-second, 9:16 MP4 with the original trend audio, as an HD MP4 download with no watermark. The current preview returns the scene example so you can test the full flow first.`
      : `A ${videoSite.defaultDurationSeconds}-second, 9:16 MP4 with the original trend audio, delivered as an HD MP4 download with no watermark. It plays in My Videos and downloads straight to your device.`,
  ],
  [
    'Can I make one with my pet or a friend?',
    'Yes — a clear solo photo of a friend, a cat or a dog can be animated as long as you have their permission. One face per generation keeps the lip-sync clean.',
  ],
  [
    'How much does it cost?',
    videoSite.previewBuild
      ? `$${videoSite.priceUsd} per video at launch, paid once — no subscription. The current preview build is free: it returns the scene example and charges no credits.`
      : `$${videoSite.priceUsd} per video, paid once. There is no subscription and no per-seat fee. You can try the generator in demo mode without signing in before you buy.`,
  ],
  [
    'Is this affiliated with TikTok, Roblox or the original creators?',
    'No. HUSS HUSS HUSS is an independent AI video tool. TikTok, Roblox and the original trend creators are not affiliated with this site.',
  ],
  ...(videoSite.previewBuild
    ? ([
        [
          'Is the generator live?',
          'This is an early-access preview build. Until the production model is connected, generation returns the scene’s example cut so you can test the full flow — upload, task, My Videos and download. Pricing is shown for the live launch; do not purchase expecting a custom render yet.',
        ],
      ] as [string, string][])
    : []),
  [
    'What happens to my photo?',
    'Your upload is used only to render the video you asked for. It is never sold or used to train models.',
  ],
];

export function VideoFaq() {
  return (
    <section
      id="faq"
      className="bg-huss-ink scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHeading
            eyebrow="06 / FAQ"
            title={
              <>
                Asked
                <br />
                <span className="text-huss-lime">and answered.</span>
              </>
            }
            description="Everything about the trend, the photo and the 15 seconds you get back."
          />
        </div>
        <Accordion className="w-full">
          {videoFaqItems.map(([question, answer]) => (
            <AccordionItem
              key={question}
              value={question}
              className="border-huss-line"
            >
              <AccordionTrigger className="text-huss-paper hover:text-huss-lime cursor-pointer py-5 text-left text-base font-medium hover:no-underline">
                {question}
              </AccordionTrigger>
              <AccordionContent className="text-huss-paper/60 pb-5 leading-7">
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function VideoFinalCta() {
  return (
    <section className="bg-huss-lime text-huss-ink relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
      <div
        aria-hidden
        className="huss-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] opacity-20"
      />
      <div className="relative mx-auto max-w-5xl text-center">
        <p className="font-mono text-[11px] font-semibold tracking-[0.26em] uppercase">
          One photo · One scene · 15 seconds
        </p>
        <h2 className="font-display mt-6 text-[clamp(3.6rem,12vw,9rem)] leading-[0.78] uppercase">
          Huss
          <br />
          <span className="huss-text-stroke-ink">Huss</span>
          <br />
          Huss
        </h2>
        <p className="text-huss-ink/70 mx-auto mt-7 max-w-xl text-base leading-7 sm:text-lg">
          The trend will not wait. Put yourself in the scene before everyone
          else does.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="#create"
            className="bg-huss-ink text-huss-paper hover:bg-huss-ink/85 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition-colors"
          >
            {videoSite.previewBuild
              ? 'Try the preview — free'
              : `Make my video — $${videoSite.priceUsd}`}
            <ArrowRight className="size-4" />
          </a>
          <Link
            href="/templates"
            className="border-huss-ink/25 hover:border-huss-ink inline-flex items-center gap-2 rounded-full border px-7 py-3.5 text-sm font-semibold transition-colors"
          >
            Browse the scenes
          </Link>
        </div>
        <p className="text-huss-ink/65 mt-6 font-mono text-[10px] tracking-[0.18em] uppercase">
          {videoSite.previewBuild
            ? 'Free preview · No watermark · No subscription'
            : 'No watermark · No subscription · Failed generations re-credited'}
        </p>
      </div>
    </section>
  );
}
