import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { m } from '@/paraglide/messages.js';
import { getLocale } from '@/paraglide/runtime.js';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { BlogCard } from '@/components/blog-card';
import { formatPostDate } from '@/content/posts';
import { getBlogPostsFn, getGuestPostsOpenFn } from '@/content/posts/server';
import { videoSite } from '@/content/video/config';

export const Route = createFileRoute('/blog/')({
  loader: async () => {
    // Blog is off by default for the video template — see videoSite.blogEnabled.
    if (!videoSite.blogEnabled) throw notFound();
    const locale = getLocale();
    const [posts, guestPostsOpen] = await Promise.all([
      getBlogPostsFn({ data: { locale } }),
      getGuestPostsOpenFn(),
    ]);
    return { locale, posts, guestPostsOpen };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale;
    // The journal is English-only; keep one canonical URL for every locale.
    const canonical = `${envConfigs.app_url}/blog`;
    return {
      meta: [
        {
          title: `${m['blog.title']({}, { locale: locale as any })} | ${envConfigs.app_name}`,
        },
        {
          name: 'description',
          content: m['blog.description']({}, { locale: locale as any }),
        },
        { property: 'og:type', content: 'website' },
        {
          property: 'og:title',
          content: m['blog.title']({}, { locale: locale as any }),
        },
        {
          property: 'og:description',
          content: m['blog.description']({}, { locale: locale as any }),
        },
        { property: 'og:url', content: canonical },
        {
          property: 'og:image',
          content: `${envConfigs.app_url}${videoSite.seo.ogImage}`,
        },
      ],
      links: [
        { rel: 'canonical', href: canonical },
        { rel: 'alternate', hrefLang: 'en', href: canonical },
        { rel: 'alternate', hrefLang: 'x-default', href: canonical },
      ],
    };
  },
  component: BlogPage,
});

function BlogPage() {
  const { locale, posts, guestPostsOpen } = Route.useLoaderData();

  return (
    <div className="huss-page dark bg-huss-ink font-body text-huss-paper flex min-h-screen flex-col">
      <Header />
      <main id="main" className="flex-1 px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 max-w-3xl">
            <p className="text-huss-dim flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] uppercase">
              <span className="bg-huss-lime inline-block size-1.5" />
              The HUSS Journal
            </p>
            <h1 className="font-display mt-4 text-[clamp(2.8rem,7vw,5rem)] leading-[0.88] uppercase">
              Huss Huss Huss
              <br />
              <span className="text-huss-lime">trend notes &amp; how-tos.</span>
            </h1>
            <p className="text-huss-paper/60 mt-5 max-w-xl text-base leading-7">
              {m['blog.description']()}
            </p>
            {guestPostsOpen && (
              <Link
                href="/guest-post"
                className="text-huss-lime mt-4 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
              >
                {m['blog.write_for_us']()}
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>
          {posts.length === 0 ? (
            <p className="text-huss-dim">No posts yet.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <BlogCard
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  title={post.title}
                  description={post.description}
                  image={post.image}
                  date={formatPostDate(post.createdAt, locale)}
                  authorName={post.authorName}
                  authorImage={post.authorImage}
                  badge={post.sponsored ? m['blog.sponsored']() : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
