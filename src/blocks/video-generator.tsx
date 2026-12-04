import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Check,
  Download,
  ImagePlus,
  LoaderCircle,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

import { useSession } from '@/core/auth/client';
import { Link } from '@/core/i18n/navigation';
import { apiGet, apiPost } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import {
  ImageUploader,
  type ImageUploaderValue,
} from '@/components/image-uploader';
import { PhoneVideo } from '@/components/phone-video';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { videoSite } from '@/content/video/config';
import { getVideoTemplate, videoTemplates } from '@/content/video/templates';

type VideoTask = {
  id: string;
  status: string;
  taskInfo?: string;
  taskResult?: string;
};

function videoFromTask(task: VideoTask): string | undefined {
  try {
    const info = JSON.parse(task.taskInfo || '{}');
    if (info.videos?.[0]?.videoUrl) return info.videos[0].videoUrl;
  } catch {}
  try {
    const res = JSON.parse(task.taskResult || '{}');
    if (res.videos?.[0]?.videoUrl) return res.videos[0].videoUrl;
    if (res.videoUrl) return res.videoUrl;
  } catch {}
  return undefined;
}

function StepNumber({ n }: { n: number }) {
  return (
    <span className="bg-huss-lime text-huss-ink flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold">
      {n}
    </span>
  );
}

export function VideoGenerator() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  // The generation ledger holds one unit per purchased video; the UI only
  // ever calls this "videos available".
  const balanceQuery = useQuery({
    queryKey: ['video-balance'],
    queryFn: () => apiGet<{ balance: number }>('/api/credits'),
    enabled: !!session?.user,
  });
  const balance = balanceQuery.data?.balance ?? 0;
  const [templateSlug, setTemplateSlug] = useState(videoTemplates[0].slug);
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [imagesUploading, setImagesUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resultUrl, setResultUrl] = useState<string>();
  const [isMockDemo, setIsMockDemo] = useState(false);
  const selected = getVideoTemplate(templateSlug);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('template');
    if (t && getVideoTemplate(t)) {
      setTemplateSlug(t);
    }
  }, []);

  function selectTemplate(slug: string) {
    setTemplateSlug(slug);
    setResultUrl(undefined);
    setIsMockDemo(false);
  }

  function handleImagesChange(items: ImageUploaderValue[]) {
    setReferenceImages(
      items
        .filter((item) => item.status === 'uploaded' && item.url)
        .map((item) => item.url as string)
    );
    setImagesUploading(items.some((item) => item.status === 'uploading'));
  }

  async function generate() {
    if (imagesUploading) {
      toast.error('Wait for the photo to finish uploading');
      return;
    }
    setGenerating(true);
    setResultUrl(undefined);
    setProgress(8);
    const timer = window.setInterval(() => {
      setProgress((p) => Math.min(92, p + Math.random() * 18));
    }, 400);

    try {
      // Preview build: run the flow without charging anything. The live
      // provider path below stays intact and is used once previewBuild is off.
      if (videoSite.previewBuild || !session?.user) {
        await new Promise((r) => setTimeout(r, 2200));
        window.clearInterval(timer);
        setProgress(100);
        setResultUrl(
          selected?.previewVideoUrl ||
            selected?.exampleVideoUrl ||
            videoSite.mockVideoUrl
        );
        setIsMockDemo(true);
        setGenerating(false);
        toast.success(
          videoSite.previewBuild
            ? 'Preview ready — the live model will render your own cut here.'
            : 'Demo video ready — sign in to save your own to My Videos'
        );
        return;
      }
      const res = await apiPost<{ taskId: string }>('/api/video/generate', {
        template: templateSlug,
        aspectRatio: videoSite.defaultAspectRatio,
        referenceImages,
      });
      // Poll the task — a Seedance 480p cut takes ~20–60s, so keep asking.
      for (let i = 0; i < 60; i++) {
        const task = await apiGet<VideoTask>(`/api/video/tasks/${res.taskId}`);
        if (task.status === 'success') {
          window.clearInterval(timer);
          setProgress(100);
          setResultUrl(
            videoFromTask(task) ||
              selected?.exampleVideoUrl ||
              videoSite.mockVideoUrl
          );
          setIsMockDemo(false);
          setGenerating(false);
          queryClient.invalidateQueries({ queryKey: ['video-balance'] });
          toast.success('Your video is ready');
          return;
        }
        if (task.status === 'failed' || task.status === 'canceled') {
          throw new Error('Generation failed. Your video was returned.');
        }
        await new Promise((r) => setTimeout(r, 1500));
      }
      throw new Error('Still processing — check My Videos later.');
    } catch (e: any) {
      window.clearInterval(timer);
      setGenerating(false);
      setProgress(0);
      if (e?.message === 'Insufficient credits') {
        toast.error('No videos available — buy one on Pricing.');
        window.location.href = '/pricing';
        return;
      }
      toast.error(e?.message || 'Unable to generate');
    }
  }

  const imageLimit = videoSite.referenceImageLimit;
  // Idle preview loops the selected scene so the panel is alive before a
  // generation; a finished task replaces it with the result.
  const previewSrc = resultUrl || selected?.previewVideoUrl;

  return (
    <section
      id="create"
      className="huss-grain bg-huss-ink relative scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16"
    >
      <div
        aria-hidden
        className="via-huss-lime/60 pointer-events-none absolute top-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent to-transparent"
      />
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-huss-dim flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.24em] uppercase">
              <span
                className="bg-huss-lime inline-block size-1.5"
                aria-hidden
              />
              The generator
            </p>
            <h2 className="font-display text-huss-paper mt-4 text-[clamp(2.4rem,5vw,3.75rem)] leading-[0.9] uppercase">
              Make <span className="text-huss-lime">yours.</span>
            </h2>
            <p className="text-huss-paper/60 mt-4 max-w-xl text-sm leading-6 sm:text-base">
              One photo, one scene, fifteen seconds. Signed-out visitors can run
              the demo — no account and no payment.
            </p>
          </div>
          <div className="border-huss-line text-huss-dim rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.16em] uppercase">
            15s · 9:16 · Original sound
          </div>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Controls */}
          <div className="border-huss-line bg-huss-ink rounded-[2rem] border p-4 sm:p-6">
            {/* Step 1 */}
            <div>
              <div className="flex items-center gap-3">
                <StepNumber n={1} />
                <Label className="text-huss-paper text-sm font-semibold tracking-wide uppercase">
                  Upload a photo
                </Label>
              </div>
              <p className="text-huss-dim mt-2 ml-10 text-xs leading-5">
                Front-facing, good light, face and shoulders visible.{' '}
                {imageLimit} photo per video.
              </p>
              <div className="mt-4 ml-10">
                <ImageUploader
                  size="fill"
                  fillHeightClassName="h-36"
                  allowMultiple={imageLimit > 1}
                  maxImages={imageLimit}
                  maxSizeMB={videoSite.uploadMaxMb}
                  onChange={handleImagesChange}
                />
              </div>
            </div>

            {/* Step 2 */}
            <div className="border-huss-line mt-7 border-t pt-7">
              <div className="flex items-center gap-3">
                <StepNumber n={2} />
                <Label className="text-huss-paper text-sm font-semibold tracking-wide uppercase">
                  Pick a scene
                </Label>
              </div>
              <div className="mt-4 ml-10 grid gap-2 sm:grid-cols-2">
                {videoTemplates.map((t) => {
                  const active = templateSlug === t.slug;
                  return (
                    <button
                      key={t.slug}
                      type="button"
                      onClick={() => selectTemplate(t.slug)}
                      aria-pressed={active}
                      aria-label={`Select ${t.name} scene`}
                      className={cn(
                        'group relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-xl border p-2 text-left transition-all',
                        'hover:bg-huss-paper/[0.04] active:scale-[0.99]',
                        active
                          ? 'border-huss-lime ring-huss-lime bg-huss-lime/[0.06] ring-1'
                          : 'border-huss-line hover:border-huss-paper/40'
                      )}
                    >
                      <img
                        src={t.poster}
                        alt={`${t.name} scene preview`}
                        width={720}
                        height={1280}
                        draggable={false}
                        className="aspect-[9/16] w-10 shrink-0 rounded-md object-cover opacity-85 transition-opacity group-hover:opacity-100"
                        loading="lazy"
                      />
                      <span className="min-w-0">
                        <span className="font-display text-huss-paper block truncate text-base leading-none uppercase">
                          {t.name}
                        </span>
                        <span className="text-huss-dim mt-1 block font-mono text-[9px] tracking-[0.12em] uppercase">
                          {t.category} · {t.durationSeconds}s
                        </span>
                      </span>
                      {active ? (
                        <span className="bg-huss-lime text-huss-ink absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full">
                          <Check className="size-2.5" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <p
                aria-live="polite"
                className="text-huss-dim mt-2 ml-10 font-mono text-[9px] tracking-[0.12em] uppercase"
              >
                Selected:{' '}
                <span className="text-huss-lime">{selected?.name}</span>
              </p>
            </div>

            {/* Step 3 */}
            <div className="border-huss-line mt-7 border-t pt-7">
              <div className="flex items-center gap-3">
                <StepNumber n={3} />
                <Label className="text-huss-paper text-sm font-semibold tracking-wide uppercase">
                  Generate
                </Label>
              </div>
              <div className="mt-4 ml-10">
                <Button
                  onClick={generate}
                  disabled={generating || imagesUploading}
                  className="bg-huss-lime text-huss-ink hover:bg-huss-paper h-12 w-full rounded-full text-sm font-bold disabled:opacity-60"
                >
                  {imagesUploading
                    ? 'Uploading photo…'
                    : generating
                      ? 'Generating…'
                      : videoSite.previewBuild
                        ? 'Generate preview — free'
                        : session?.user
                          ? 'Generate my video'
                          : 'Try the demo — no sign-in'}
                  {!generating && !imagesUploading ? (
                    <ArrowRight className="size-4" />
                  ) : null}
                </Button>
                <div className="text-huss-dim mt-3 flex items-center justify-between gap-3 text-xs">
                  <span>
                    {videoSite.previewBuild ? (
                      'Preview build — no credits are charged.'
                    ) : session?.user ? (
                      balanceQuery.isPending ? (
                        'Checking your videos…'
                      ) : balance > 0 ? (
                        <span className="text-huss-paper/70 flex items-center gap-1.5">
                          <Sparkles className="text-huss-lime size-3.5" />
                          {balance} video{balance === 1 ? '' : 's'} ready
                        </span>
                      ) : (
                        <>
                          No videos yet.{' '}
                          <Link
                            href="/pricing"
                            className="text-huss-lime underline underline-offset-4"
                          >
                            Buy one for ${videoSite.priceUsd}
                          </Link>
                        </>
                      )
                    ) : (
                      'Demo uses the scene example — sign in to save your own.'
                    )}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
                    ${videoSite.priceUsd} / video
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="border-huss-line bg-huss-ink flex flex-col rounded-[2rem] border p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-huss-dim font-mono text-[10px] tracking-[0.2em] uppercase">
                Preview
              </p>
              <p className="text-huss-lime font-mono text-[10px] tracking-[0.2em] uppercase">
                {selected?.name}
              </p>
            </div>

            <div className="relative mx-auto mt-4 flex w-full max-w-[250px] flex-1 items-center justify-center">
              <PhoneVideo
                src={previewSrc}
                poster={selected?.poster}
                captionsSrc={selected?.captionsUrl}
                controls={!!resultUrl}
                autoPlay
                badge={resultUrl ? 'Ready' : '9:16'}
                label={selected ? `15s · ${selected.category}` : undefined}
                className="mx-auto w-full"
              >
                {generating ? (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-black/80 px-6 text-center text-white backdrop-blur-sm">
                    <LoaderCircle className="text-huss-lime size-8 animate-spin" />
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase">
                      Rendering your scene
                    </p>
                    <p className="font-display text-4xl leading-none">
                      {Math.round(progress)}%
                    </p>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="bg-huss-lime h-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                ) : !resultUrl ? (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/15 to-transparent p-4 pb-14 text-white">
                    <p className="text-huss-lime font-mono text-[9px] tracking-[0.16em] uppercase">
                      Scene preview · looping
                    </p>
                    <p className="font-display mt-1 text-2xl leading-none uppercase">
                      Your 15 seconds
                    </p>
                    <p className="mt-1 max-w-[190px] text-[11px] leading-4 text-white/70">
                      Generate to put yourself in this scene.
                    </p>
                  </div>
                ) : null}
              </PhoneVideo>
            </div>

            <div className="border-huss-line mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              {resultUrl ? (
                <a
                  href={resultUrl}
                  download
                  className="text-huss-lime hover:text-huss-paper inline-flex items-center gap-2 text-sm font-semibold"
                >
                  <Download className="size-4" />
                  Download MP4
                </a>
              ) : (
                <span className="text-huss-dim inline-flex items-center gap-2 text-xs">
                  <ImagePlus className="size-4" />
                  One clear photo is all it takes
                </span>
              )}
              {session?.user ? (
                <Link
                  href="/my-videos"
                  className="text-huss-paper/60 decoration-huss-line hover:text-huss-paper text-xs underline underline-offset-4"
                >
                  My videos
                </Link>
              ) : null}
            </div>

            {videoSite.previewBuild ? (
              <p className="text-huss-dim mt-3 font-mono text-[10px] leading-4 tracking-[0.08em] uppercase">
                {isMockDemo && resultUrl
                  ? 'Demo preview — sample scene, not a custom render. Sign in to create a task.'
                  : 'Preview build — generation currently returns the scene example while the live model is connected.'}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
