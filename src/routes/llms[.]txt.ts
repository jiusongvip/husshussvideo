import { createFileRoute } from '@tanstack/react-router';

import { envConfigs } from '@/config';
import { baseLocale } from '@/paraglide/runtime.js';
import { getLocalPosts, mergePosts } from '@/content/posts';
import { videoSite } from '@/content/video/config';
import { videoTemplates } from '@/content/video/templates';

const STATIC_PAGES: { path: string; title: string; description: string }[] = [
  {
    path: '',
    title: 'Home',
    description:
      'Huss Huss Huss AI video generator — one photo to a 15-second vertical trend video',
  },
  {
    path: '/templates',
    title: 'Scenes',
    description:
      'Mall Strut and Gym Grind — 15-second 9:16 scenes for the Huss Huss Huss trend',
  },
  {
    path: '/pricing',
    title: 'Pricing',
    description: `Per-video pricing for Huss Huss Huss AI videos — $${videoSite.priceUsd}, one-time, no subscription`,
  },
];

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const { app_url } = envConfigs;

        const lines: string[] = [
          `# ${videoSite.brandName}`,
          '',
          `> ${videoSite.seo.homeDescription}`,
          '',
          '## Pages',
          '',
          ...STATIC_PAGES.map(
            (p) => `- [${p.title}](${app_url}${p.path}): ${p.description}`
          ),
          '',
          '## Scenes',
          '',
          ...videoTemplates.map(
            (t) =>
              `- [${t.name}](${app_url}/templates/${t.slug}): ${t.description}`
          ),
        ];

        // Blog is off by default — see videoSite.blogEnabled.
        if (videoSite.blogEnabled) {
          let posts = getLocalPosts(baseLocale);
          try {
            const { listPublishedArticles } =
              await import('@/modules/posts/service');
            const rows = await listPublishedArticles().catch(() => []);
            const dbPosts = rows.map((row) => ({
              slug: row.slug,
              title: row.title || row.slug,
              description: row.description || '',
              createdAt: new Date(row.createdAt).toISOString(),
              source: 'db' as const,
            }));
            posts = mergePosts(dbPosts, posts);
          } catch {
            // Database unreachable — local posts still listed.
          }

          if (posts.length > 0) {
            lines.push('', '## Blog Posts', '');
            for (const post of posts) {
              lines.push(
                `- [${post.title}](${app_url}/blog/${post.slug}): ${post.description}`
              );
            }
          }
        }

        lines.push('');

        return new Response(lines.join('\n'), {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      },
    },
  },
});
