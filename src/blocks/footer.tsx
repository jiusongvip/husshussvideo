import { getRouteApi } from '@tanstack/react-router';
import { Instagram, Music2, Twitter, Youtube } from 'lucide-react';

import { envConfigs } from '@/config';
import { openCookieSettings } from '@/lib/cookie-consent';
import { m } from '@/paraglide/messages.js';
import { SiteFooter, type FooterColumn } from '@/components/site-footer';
import { videoSite } from '@/content/video/config';

const rootRoute = getRouteApi('__root__');

export function Footer() {
  const cookieConsentEnabled =
    !!rootRoute.useLoaderData()?.cookieConsentEnabled;

  const columns: FooterColumn[] = [
    {
      title: m['landing.footer.product'](),
      links: [
        { label: m['landing.nav.templates'](), href: '/templates' },
        { label: m['landing.nav.pricing'](), href: '/pricing' },
        ...(envConfigs.public_auth_enabled === 'true'
          ? [{ label: m['landing.nav.my_videos'](), href: '/my-videos' }]
          : []),
        ...(videoSite.blogEnabled
          ? [{ label: m['landing.footer.blog'](), href: '/blog' }]
          : []),
      ],
    },
    {
      title: m['landing.footer.trend'](),
      links: [
        {
          label: 'What is Huss Huss Huss?',
          href: '/blog/what-is-huss-huss-huss',
        },
        {
          label: 'How to make one',
          href: '/blog/how-to-make-huss-huss-huss-video',
        },
        { label: 'How it works', href: '/#how' },
        { label: 'FAQ', href: '/#faq' },
      ],
    },
    {
      title: m['landing.footer.legal'](),
      links: [
        { label: m['landing.footer.privacy'](), href: '/privacy-policy' },
        { label: m['landing.footer.terms'](), href: '/terms-of-service' },
        ...(cookieConsentEnabled
          ? [
              {
                label: m['landing.footer.cookie_settings'](),
                onClick: openCookieSettings,
              },
            ]
          : []),
      ],
    },
  ];

  const socials = [
    {
      icon: Music2,
      href: 'https://www.tiktok.com/tag/inthistown',
      label: 'TikTok — #inthistown',
    },
    {
      icon: Instagram,
      href: 'https://www.instagram.com/explore/tags/inthistown/',
      label: 'Instagram — #inthistown',
    },
    {
      icon: Twitter,
      href: 'https://x.com/search?q=%22huss%20huss%20huss%22&src=typed_query',
      label: 'X — Huss Huss Huss',
    },
    {
      icon: Youtube,
      href: 'https://www.youtube.com/results?search_query=huss+huss+huss',
      label: 'YouTube — Huss Huss Huss',
    },
  ];

  return (
    <SiteFooter
      tagline={videoSite.tagline}
      brandName={videoSite.brandName}
      columns={columns}
      socials={socials}
      copyright={`© ${new Date().getFullYear()} HUSS HUSS HUSS. Independent AI video tool — not affiliated with TikTok, Roblox, or the original trend creators.`}
      showBottomBar
      showBuiltWith={false}
      showLocaleSelector={false}
    />
  );
}
