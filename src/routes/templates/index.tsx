import { createFileRoute } from '@tanstack/react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { getLocale } from '@/paraglide/runtime.js';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { VideoFaq, videoFaqItems } from '@/blocks/video-sections';
import { PhoneVideo } from '@/components/phone-video';
import { videoSite } from '@/content/video/config';
import {
  videoCreateHref,
  videoSeoLinks,
  videoSeoMeta,
  videoTemplatesJsonLd,
} from '@/content/video/seo';
import { videoTemplates } from '@/content/video/templates';

function TemplatesPage() {
  return (
    <div className="huss-page dark bg-huss-ink font-body text-huss-paper flex min-h-screen flex-col">
      <Header />
      <main id="main" className="flex-1">
        <section className="huss-grain border-huss-line relative overflow-hidden border-b px-4 py-16 sm:px-6 sm:py-24">
          <div
            aria-hidden
            className="bg-huss-lime/15 pointer-events-none absolute -top-24 right-0 size-[420px] rounded-full blur-[120px]"
          />
          <div className="relative mx-auto max-w-7xl">
            <p className="text-huss-dim flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.24em] uppercase">
              <span
                className="bg-huss-lime inline-block size-1.5"
                aria-hidden
              />
              The scene library
            </p>
            <h1 className="font-display mt-4 max-w-4xl text-[clamp(3rem,9vw,7rem)] leading-[0.82] uppercase">
              Two scenes.
              <br />
              <span className="text-huss-lime">Pick one.</span>
            </h1>
            <p className="text-huss-paper/65 mt-6 max-w-2xl text-base leading-7 sm:text-lg">
              Every scene is a 15-second, 9:16 template built on the Huss Huss
              Huss trend: the line, the lip-sync, the three fist pumps and the
              original sound. Same price, same format — only the backdrop
              changes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={videoCreateHref(videoTemplates[0].slug)}
                className="bg-huss-lime text-huss-ink hover:bg-huss-paper inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors"
              >
                Open the generator
                <ArrowRight className="size-4" />
              </a>
              <Link
                href="/pricing"
                className="border-huss-line hover:border-huss-lime hover:text-huss-lime inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition-colors"
              >
                See pricing — ${videoSite.priceUsd}
              </Link>
            </div>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
            {videoTemplates.map((t, index) => (
              <article
                key={t.slug}
                className="group border-huss-line bg-huss-paper/[0.025] hover:border-huss-lime/60 overflow-hidden rounded-[2rem] border transition-colors"
              >
                <div className="grid gap-0 sm:grid-cols-[0.85fr_1.15fr]">
                  <div className="relative bg-black/40 p-5 sm:p-6">
                    <PhoneVideo
                      src={t.previewVideoUrl}
                      poster={t.poster}
                      captionsSrc={t.captionsUrl}
                      badge={`0${index + 1}`}
                      label={`${t.durationSeconds}s · ${t.aspectRatio}`}
                      className="mx-auto w-full max-w-[230px]"
                    />
                  </div>
                  <div className="flex flex-col p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-huss-dim font-mono text-[11px] tracking-[0.2em] uppercase">
                        {t.category}
                      </span>
                      <span className="text-huss-lime font-mono text-[10px] tracking-[0.14em] uppercase">
                        ${videoSite.priceUsd} / video
                      </span>
                    </div>
                    <h2 className="font-display mt-2 text-4xl leading-none uppercase">
                      {t.name}
                    </h2>
                    <p className="text-huss-paper/65 mt-3 text-sm leading-6">
                      {t.description}
                    </p>

                    <ul className="text-huss-paper/60 mt-4 space-y-1.5 text-sm">
                      {t.useCases.slice(0, 3).map((useCase) => (
                        <li key={useCase} className="flex items-start gap-2">
                          <span className="bg-huss-lime mt-2 size-1 shrink-0" />
                          {useCase}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap items-center gap-4 pt-6 text-sm">
                      <a
                        href={videoCreateHref(t.slug)}
                        className="text-huss-lime hover:text-huss-paper inline-flex items-center gap-2 font-semibold"
                      >
                        Use this scene
                        <ArrowRight className="size-4" />
                      </a>
                      <Link
                        href={`/templates/${t.slug}`}
                        className="text-huss-paper/70 decoration-huss-line hover:text-huss-paper inline-flex items-center gap-1 underline underline-offset-4"
                      >
                        Details
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="text-huss-dim mx-auto mt-8 max-w-7xl font-mono text-[10px] tracking-[0.16em] uppercase">
            New scenes drop as the trend moves — Mall Strut and Gym Grind are
            live at launch.
          </p>
        </section>

        <section className="border-huss-line border-t px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2">
            <div>
              <h2 className="font-display text-huss-paper text-3xl uppercase sm:text-4xl">
                How to choose a scene
              </h2>
              <p className="text-huss-paper/60 mt-3 text-sm leading-6">
                Start from where the bit lands hardest. The format is the same
                in both scenes — you only change the world behind you.
              </p>
              <ul className="text-huss-paper/70 mt-5 space-y-3 text-sm leading-6">
                <li>
                  <strong className="text-huss-paper">Mall Strut</strong> — fit
                  checks, hauls, new drops and anything where the outfit is the
                  point.
                </li>
                <li>
                  <strong className="text-huss-paper">Gym Grind</strong> — late
                  sessions, progress posts, coaching content and discipline
                  reels.
                </li>
                <li>
                  <strong className="text-huss-paper">Not sure?</strong> Upload
                  the same photo into both and post the one that feels more like
                  you.
                </li>
              </ul>
              <Link
                href="/#how"
                className="text-huss-lime mt-6 inline-block text-sm font-medium underline underline-offset-4"
              >
                See how the generator works
              </Link>
            </div>
            <div>
              <h2 className="font-display text-huss-paper text-3xl uppercase sm:text-4xl">
                Every scene includes
              </h2>
              <ul className="text-huss-paper/70 mt-5 space-y-3 text-sm leading-6">
                {[
                  'The “in this town everybody goes out partying except me” line',
                  'Lip-sync timed to the uploaded face',
                  'Three fist pumps on “huss, huss, huss”',
                  'The original trend audio, baked in',
                  '15-second runtime and a native 9:16 frame',
                  'HD MP4 download with no watermark',
                  `The same $${videoSite.priceUsd} per-video price`,
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="bg-huss-lime mt-2 size-1 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <VideoFaq />
      </main>
      <Footer />
    </div>
  );
}

export const Route = createFileRoute('/templates/')({
  loader: () => ({ locale: getLocale() }),
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en';
    return {
      meta: videoSeoMeta({
        title: videoSite.seo.templatesTitle,
        description: videoSite.seo.templatesDescription,
        path: '/templates',
        locale,
      }),
      links: videoSeoLinks('/templates', locale),
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify(videoTemplatesJsonLd(locale)),
        },
      ],
    };
  },
  component: TemplatesPage,
});
