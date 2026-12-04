import { m } from '@/paraglide/messages.js';
import { getLocale, setLocale } from '@/paraglide/runtime.js';
import { SiteHeader } from '@/components/site-header';
import { videoSite } from '@/content/video/config';

export function Header() {
  const locale = getLocale();
  const navLinks = [
    { href: '/templates', label: m['landing.nav.templates']() },
    { href: '/#how', label: m['landing.nav.how_it_works']() },
    { href: '/pricing', label: m['landing.nav.pricing']() },
    { href: '/#faq', label: m['landing.nav.faq']() },
    // Blog carries the trend explainer + how-to articles.
    ...(videoSite.blogEnabled
      ? [{ href: '/blog', label: m['landing.nav.blog']() }]
      : []),
  ];

  return (
    <>
      <a
        href="#main"
        className="focus:bg-huss-lime focus:text-huss-ink sr-only z-[100] focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:rounded-full focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>
      <SiteHeader
        navLinks={navLinks}
        brandName={videoSite.brandName}
        brandClassName="font-display text-xl uppercase tracking-tight"
        cta={{ href: '/#create', label: m['landing.nav.make_video']() }}
        showLocaleSelector={false}
        showThemeToggle={false}
      />
      {locale !== 'en' ? (
        <div className="bg-huss-lime text-huss-ink px-4 py-2 text-center font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
          视频内容目前仅提供英文 ·{' '}
          <button
            type="button"
            onClick={() => setLocale('en')}
            className="cursor-pointer underline underline-offset-2"
          >
            Read in English
          </button>
        </div>
      ) : null}
    </>
  );
}
