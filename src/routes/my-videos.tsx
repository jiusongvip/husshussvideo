import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { ArrowRight, Download, Play } from 'lucide-react';

import { useSession } from '@/core/auth/client';
import { Link, useRouter } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { apiGet } from '@/lib/api-client';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { PhoneVideo } from '@/components/phone-video';
import { videoSite } from '@/content/video/config';
import { videoTemplates } from '@/content/video/templates';

type VideoTask = {
  id: string;
  status: string;
  taskInfo?: string;
  taskResult?: string;
  options?: string;
  createdAt: string;
};

function videoFromTask(task: VideoTask) {
  try {
    const info = JSON.parse(task.taskInfo || '{}');
    if (info.videos?.[0]?.videoUrl) return info.videos[0].videoUrl as string;
  } catch {}
  try {
    const res = JSON.parse(task.taskResult || '{}');
    if (res.videos?.[0]?.videoUrl) return res.videos[0].videoUrl as string;
  } catch {}
  return undefined;
}

function sceneForTask(task: VideoTask) {
  try {
    const slug = JSON.parse(task.options || '{}').templateSlug;
    return videoTemplates.find((t) => t.slug === slug);
  } catch {
    return undefined;
  }
}

function statusLabel(status: string) {
  if (status === 'success') return 'Ready';
  if (status === 'failed') return 'Failed — re-credited';
  if (status === 'canceled') return 'Canceled — re-credited';
  return 'Rendering';
}

function MyVideosPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push(
        envConfigs.public_auth_enabled === 'true'
          ? '/sign-in?callbackUrl=%2Fmy-videos'
          : '/'
      );
    }
  }, [isPending, session?.user, router]);

  const videos = useQuery({
    queryKey: ['video-tasks'],
    queryFn: () => apiGet<{ items: VideoTask[] }>('/api/video/tasks'),
    enabled: !!session?.user,
  });

  return (
    <div className="huss-page dark bg-huss-ink font-body text-huss-paper flex min-h-screen flex-col">
      <Header />
      <main
        id="main"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 sm:py-20"
      >
        <p className="text-huss-dim flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] uppercase">
          <span className="bg-huss-lime inline-block size-1.5" />
          Your library
        </p>
        <h1 className="font-display mt-4 text-[clamp(2.8rem,7vw,5rem)] leading-[0.88] uppercase">
          My <span className="text-huss-lime">videos.</span>
        </h1>
        <p className="text-huss-paper/60 mt-4 max-w-xl text-sm leading-6 sm:text-base">
          Every Huss Huss Huss video you generate lands here — 15 seconds, 9:16,
          ready to download and post.
        </p>

        {!videos.data?.items?.length && !videos.isLoading ? (
          <div className="border-huss-line mt-10 rounded-[1.75rem] border border-dashed p-10 text-center">
            <span className="border-huss-line text-huss-lime mx-auto flex size-12 items-center justify-center rounded-full border">
              <Play className="size-5" />
            </span>
            <p className="font-display mt-5 text-2xl uppercase">
              No videos yet.
            </p>
            <p className="text-huss-paper/60 mx-auto mt-2 max-w-sm text-sm leading-6">
              One photo is all it takes. Pick a scene and make your first 15
              seconds.
            </p>
            <Link
              href="/#create"
              className="bg-huss-lime text-huss-ink hover:bg-huss-paper mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors"
            >
              Create your first video
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : null}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.data?.items.map((task) => {
            const url = videoFromTask(task);
            const scene = sceneForTask(task);
            return (
              <article
                key={task.id}
                className="border-huss-line bg-huss-paper/[0.02] overflow-hidden rounded-[1.75rem] border p-4"
              >
                <PhoneVideo
                  src={url}
                  poster={scene?.poster}
                  captionsSrc={scene?.captionsUrl}
                  controls={!!url}
                  autoPlay={false}
                  loop
                  badge={statusLabel(task.status)}
                  label={scene?.name ?? 'Huss Huss Huss'}
                  className="mx-auto w-full max-w-[260px]"
                >
                  {!url ? (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-white uppercase">
                        {statusLabel(task.status)}
                      </p>
                    </div>
                  ) : null}
                </PhoneVideo>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg uppercase">
                      {scene?.name ?? 'Huss Huss Huss'}
                    </p>
                    <p className="text-huss-dim mt-0.5 font-mono text-[10px] tracking-[0.12em] uppercase">
                      {new Date(task.createdAt).toLocaleDateString()} ·{' '}
                      {statusLabel(task.status)}
                    </p>
                  </div>
                  {url ? (
                    <a
                      href={url}
                      download
                      className="border-huss-line text-huss-lime hover:border-huss-lime inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-colors"
                    >
                      <Download className="size-3.5" />
                      MP4
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export const Route = createFileRoute('/my-videos')({
  head: () => ({
    meta: [
      { title: `My videos | ${videoSite.brandName}` },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: MyVideosPage,
});
