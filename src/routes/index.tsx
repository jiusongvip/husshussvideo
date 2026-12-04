import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';
import { getLocale } from '@/paraglide/runtime.js';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { SupportWidget } from '@/blocks/support-widget';
import { VideoGenerator } from '@/blocks/video-generator';
import {
  VideoFaq,
  videoFaqItems,
  VideoFeatures,
  VideoFinalCta,
  VideoHero,
  VideoHowItWorks,
  VideoPricingTeaser,
  VideoSpecs,
  VideoTemplateWall,
  VideoTicker,
  VideoTrendExplainer,
  VideoUseCases,
} from '@/blocks/video-sections';
import { videoSite } from '@/content/video/config';
import {
  faqJsonLd,
  videoHomeJsonLd,
  videoSeoLinks,
  videoSeoMeta,
} from '@/content/video/seo';

function HomePage() {
  return (
    <div className="huss-page dark bg-huss-ink font-body text-huss-paper flex min-h-screen flex-col">
      <Header />
      <main id="main">
        <VideoHero />
        <VideoTicker />
        <VideoGenerator />
        <VideoTemplateWall />
        <VideoSpecs />
        <VideoHowItWorks />
        <VideoFeatures />
        <VideoTrendExplainer />
        <VideoUseCases />
        <VideoPricingTeaser />
        <VideoFaq />
        <VideoFinalCta />
      </main>
      <Footer />
      {envConfigs.public_auth_enabled === 'true' ? <SupportWidget /> : null}
    </div>
  );
}

export const Route = createFileRoute('/')({
  loader: () => ({ locale: getLocale() }),
  head: ({ loaderData }) => {
    const locale = loaderData?.locale ?? 'en';
    return {
      meta: videoSeoMeta({
        title: videoSite.seo.homeTitle,
        description: videoSite.seo.homeDescription,
        path: '/',
        locale,
      }),
      links: videoSeoLinks('/', locale),
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify(videoHomeJsonLd(locale)),
        },
        {
          type: 'application/ld+json',
          children: JSON.stringify(faqJsonLd(videoFaqItems)),
        },
      ],
    };
  },
  component: HomePage,
});
