import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Check, Music2 } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { getLocale } from '@/paraglide/runtime.js';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { PhoneVideo } from '@/components/phone-video';
import { videoSite } from '@/content/video/config';
import {
  breadcrumbJsonLd,
  videoCreateHref,
  videoObjectJsonLd,
  videoSeoLinks,
  videoSeoMeta,
} from '@/content/video/seo';
import {
  getVideoTemplate,
  relatedVideoTemplates,
} from '@/content/video/templates';

function TemplateDetailPage() {
  const { slug } = Route.useParams();
  const t = getVideoTemplate(slug);
  if (!t) throw notFound();
  const related = relatedVideoTemplates(t.slug);

  return (
    <div className="huss-page dark bg-huss-ink font-body text-huss-paper flex min-h-screen flex-col">
      <Header />
      <main id="main" className="flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/templates"
            className="text-huss-dim hover:text-huss-lime inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            All scenes
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-10">
            {/* Header — top of the right column on desktop, first on mobile. */}
            <div className="lg:col-start-2 lg:row-start-1">
              <p className="text-huss-dim flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] uppercase">
                <span className="bg-huss-lime inline-block size-1.5" />
                {t.category} scene
              </p>
              <h1 className="font-display mt-4 text-[clamp(3rem,7vw,5.5rem)] leading-[0.86] uppercase">
                {t.name}
              </h1>
              <p className="text-huss-paper/70 mt-5 max-w-2xl text-lg leading-7">
                {t.description}
              </p>

              <div className="mt-7 flex flex-wrap gap-2">
                {[
                  `${t.durationSeconds} seconds`,
                  t.aspectRatio,
                  'Original sound',
                  'HD MP4',
                  'No watermark',
                ].map((chip) => (
                  <span
                    key={chip}
                    className="border-huss-line text-huss-paper/70 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Player — left column, sticky on desktop; follows the header on mobile. */}
            <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <div className="lg:sticky lg:top-24">
                <PhoneVideo
                  src={t.exampleVideoUrl}
                  poster={t.poster}
                  captionsSrc={t.captionsUrl}
                  controls
                  autoPlay
                  loop
                  badge={`${t.durationSeconds}s`}
                  label={`${t.aspectRatio} · Original sound`}
                  className="mx-auto w-full max-w-[330px]"
                />
                <p className="text-huss-dim mt-4 text-center font-mono text-[10px] tracking-[0.16em] uppercase">
                  Scene preview · {t.videoWidth}×{t.videoHeight} · tap for sound
                </p>
                <a
                  href={videoCreateHref(t.slug)}
                  className="bg-huss-lime text-huss-ink hover:bg-huss-paper mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-colors"
                >
                  {videoSite.previewBuild
                    ? 'Try this scene — free'
                    : `Generate this scene — $${videoSite.priceUsd}`}
                  <ArrowRight className="size-4" />
                </a>
                <p className="text-huss-dim mt-3 text-center font-mono text-[10px] tracking-[0.12em] uppercase">
                  {videoSite.previewBuild
                    ? 'Preview build · free to try'
                    : 'One-time purchase · Failed generations re-credited'}
                </p>
              </div>
            </div>

            {/* Details — below the header on desktop. */}
            <div className="lg:col-start-2 lg:row-start-2">
              <div className="border-huss-line bg-huss-paper/[0.025] rounded-[1.5rem] border p-6">
                <div className="text-huss-lime flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase">
                  <Music2 className="size-3.5" />
                  What the video says
                </div>
                <blockquote className="font-display text-huss-paper mt-3 text-2xl leading-tight uppercase sm:text-3xl">
                  “{t.trendLine}”
                </blockquote>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[
                    ['0:00', 'The line', 'Deadpan into the lens.'],
                    ['0:05', 'Huss ×3', 'Three fist pumps on the beat.'],
                    ['0:12', 'The stare', 'Back to grinding. Cut.'],
                  ].map(([time, title, body]) => (
                    <div key={time} className="border-huss-line border-t pt-3">
                      <p className="text-huss-dim font-mono text-[10px] tracking-[0.16em]">
                        {time}
                      </p>
                      <p className="text-huss-paper mt-1 text-sm font-semibold">
                        {title}
                      </p>
                      <p className="text-huss-paper/55 mt-1 text-xs leading-5">
                        {body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-10">
                <h2 className="font-display text-3xl uppercase">
                  About this scene
                </h2>
                <p className="text-huss-paper/65 mt-3 text-sm leading-7">
                  {t.longDescription || t.description}
                </p>
              </div>

              <div className="mt-9 grid gap-8 sm:grid-cols-2">
                <div>
                  <h2 className="font-display text-2xl uppercase">Best for</h2>
                  <ul className="text-huss-paper/65 mt-3 space-y-2 text-sm">
                    {t.useCases.map((useCase) => (
                      <li key={useCase} className="flex items-start gap-2">
                        <Check className="text-huss-lime mt-0.5 size-4 shrink-0" />
                        {useCase}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="font-display text-2xl uppercase">Specs</h2>
                  <ul className="text-huss-paper/65 mt-3 space-y-2 text-sm">
                    <li>Aspect ratio: {t.aspectRatio}</li>
                    <li>Duration: {t.durationSeconds} seconds</li>
                    <li>Export: HD MP4 (720×1280), no watermark</li>
                    <li>Audio: {t.audioLabel}</li>
                    <li>
                      Price: ${videoSite.priceUsd} per video
                      {videoSite.previewBuild
                        ? ' at launch (preview is free)'
                        : ''}
                    </li>
                    <li>Tags: {t.tags.join(', ')}</li>
                  </ul>
                </div>
              </div>

              <div className="mt-9">
                <h2 className="font-display text-2xl uppercase">
                  How to make a {t.name} video
                </h2>
                <ol className="text-huss-paper/65 mt-3 list-decimal space-y-2 pl-5 text-sm leading-7">
                  <li>
                    Open the generator and select the {t.name} scene — it is
                    preselected when you use this page&apos;s CTA.
                  </li>
                  <li>
                    Upload one clear, front-facing photo. Face and shoulders in
                    frame, good light, no sunglasses.
                  </li>
                  <li>
                    Generate. The line, lip-sync, fist pumps and audio are
                    applied automatically.
                  </li>
                  <li>
                    Preview the 15-second cut here and download the MP4 from My
                    Videos.
                  </li>
                </ol>
              </div>

              <div className="mt-9">
                <h2 className="font-display text-2xl uppercase">
                  The scene prompt
                </h2>
                <p className="border-huss-line bg-huss-paper/[0.03] text-huss-paper/70 mt-3 rounded-[1.25rem] border p-5 text-sm leading-7">
                  {t.prompt}
                </p>
                <p className="text-huss-dim mt-2 font-mono text-[10px] tracking-[0.12em] uppercase">
                  Applied automatically — no prompt editing required.
                </p>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="border-huss-line mt-16 border-t pt-10">
              <h2 className="font-display text-3xl uppercase">Other scenes</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/templates/${item.slug}`}
                    className="group border-huss-line hover:border-huss-lime/60 flex items-center gap-4 rounded-2xl border p-4 transition-colors"
                  >
                    <img
                      src={item.poster}
                      alt=""
                      className="aspect-[9/16] w-16 rounded-lg object-cover"
                      loading="lazy"
                    />
                    <div>
                      <p className="text-huss-dim font-mono text-[10px] tracking-[0.16em] uppercase">
                        {item.category}
                      </p>
                      <p className="font-display mt-1 text-xl uppercase">
                        {item.name}
                      </p>
                      <p className="text-huss-paper/55 mt-1 text-xs leading-5">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export const Route = createFileRoute('/templates/$slug')({
  loader: ({ params }) => {
    const t = getVideoTemplate(params.slug);
    if (!t) throw notFound();
    return { t, locale: getLocale() };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { t, locale } = loaderData;
    return {
      meta: videoSeoMeta({
        title: `${t.name} — Huss Huss Huss AI Video Scene`,
        description:
          t.seoDescription ||
          `${t.description} See the scene prompt, use cases and how to make a 15-second 9:16 ${t.name} video for $${videoSite.priceUsd}.`,
        path: `/templates/${t.slug}`,
        locale,
      }),
      links: videoSeoLinks(`/templates/${t.slug}`, locale),
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            breadcrumbJsonLd(
              [
                { name: 'Home', path: '/' },
                { name: 'Scenes', path: '/templates' },
                {
                  name: `${t.name} scene`,
                  path: `/templates/${t.slug}`,
                },
              ],
              locale
            )
          ),
        },
        {
          type: 'application/ld+json',
          children: JSON.stringify(videoObjectJsonLd(t, locale)),
        },
      ],
    };
  },
  component: TemplateDetailPage,
});
