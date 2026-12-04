import { createElement } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { renderToStaticMarkup } from 'react-dom/server';

import { envConfigs } from '@/config';
import { baseLocale } from '@/paraglide/runtime.js';
import { getLocalPosts, loadLocalPost, mergePosts } from '@/content/posts';
import { videoSite } from '@/content/video/config';
import { videoTemplates } from '@/content/video/templates';

/**
 * Render a local MDX post to text for LLM crawlers. The MDX plugin owns
 * `.mdx` imports (including `?raw`), so this converts the rendered article
 * to plain text instead of trying to read the source file.
 */
const localBodyCache = new Map<string, string>();

function localPostBody(slug: string): string {
  const cached = localBodyCache.get(slug);
  if (cached !== undefined) return cached;

  const mod = loadLocalPost(slug, baseLocale);
  if (!mod) return '';
  const html = renderToStaticMarkup(createElement(mod.default));
  const text = html
    .replace(
      /<h([1-6])[^>]*>/gi,
      (_, level) => `\n${'#'.repeat(Number(level))} `
    )
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/(p|h[1-6]|li|blockquote|pre|div)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  localBodyCache.set(slug, text);
  return text;
}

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

export const Route = createFileRoute('/llms-full.txt')({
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
        ];

        for (const t of videoTemplates) {
          lines.push(`### ${t.name}`, '');
          lines.push(`URL: ${app_url}/templates/${t.slug}`);
          lines.push(`Description: ${t.description}`);
          if (t.longDescription) lines.push('', t.longDescription);
          lines.push('', `Prompt: ${t.prompt}`);
          lines.push(`Use cases: ${t.useCases.join(', ')}`);
          lines.push(
            `Aspect ratio: ${t.aspectRatio}; duration: ${t.durationSeconds}s; price: $${videoSite.priceUsd} per video`
          );
          lines.push('', '---', '');
        }

        // Blog is off by default — see videoSite.blogEnabled.
        if (videoSite.blogEnabled) {
          let posts = getLocalPosts(baseLocale);
          try {
            const { listPublishedArticles, findPublishedBySlug } =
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

            if (posts.length > 0) {
              lines.push('', '## Blog Posts', '');

              for (const post of posts) {
                lines.push(`### ${post.title}`, '');
                lines.push(`URL: ${app_url}/blog/${post.slug}`);
                if (post.description)
                  lines.push(`Description: ${post.description}`);
                lines.push('');

                if (post.source === 'db') {
                  const detail = await findPublishedBySlug(post.slug).catch(
                    () => null
                  );
                  if (detail?.content) {
                    lines.push(detail.content, '');
                  }
                } else {
                  const body = localPostBody(post.slug);
                  if (body) lines.push(body, '');
                }

                lines.push('---', '');
              }
            }
          } catch {
            // Database unreachable — list local posts without content.
            if (posts.length > 0) {
              lines.push('', '## Blog Posts', '');
              for (const post of posts) {
                lines.push(`### ${post.title}`, '');
                lines.push(`URL: ${app_url}/blog/${post.slug}`);
                if (post.description)
                  lines.push(`Description: ${post.description}`);
                lines.push('');
                const body = localPostBody(post.slug);
                if (body) lines.push(body, '');
                lines.push('---', '');
              }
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
