import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

import { cn } from '@/lib/utils';

/**
 * Vertical 9:16 player inside a phone shell — the brand's canonical video
 * frame. Used by the hero, scene cards, the generator preview and My Videos.
 *
 * Looping previews get an explicit pause control (WCAG 2.2.2) and start
 * paused for visitors who prefer reduced motion.
 */
export function PhoneVideo({
  src,
  poster,
  captionsSrc,
  className,
  frameClassName,
  controls = false,
  autoPlay = true,
  muted = true,
  loop = true,
  label,
  badge,
  children,
}: {
  src?: string;
  poster?: string;
  /** WebVTT captions for the scene's spoken line. */
  captionsSrc?: string;
  /** Outer phone shell classes (size, rotation, shadows). */
  className?: string;
  /** Inner screen classes (object-fit, overlays). */
  frameClassName?: string;
  controls?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  /** Small caption pinned to the bottom-left of the screen. */
  label?: string;
  /** Small status pill pinned to the top-right of the screen. */
  badge?: string;
  /** Overlay content (progress, empty state) rendered above the video. */
  children?: ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Autoplay can start before hydration, so the initial guess is corrected by
  // native play/pause listeners once the element exists.
  const [paused, setPaused] = useState(!autoPlay);
  // Browsers only allow autoplay while muted. The volume control is the user
  // gesture that unlocks sound for this video.
  const [isMuted, setIsMuted] = useState(muted);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const sync = () => setPaused(video.paused);
    const syncVolume = () => setIsMuted(video.muted);
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    video.addEventListener('volumechange', syncVolume);

    if (
      autoPlay &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      video.pause();
    }
    // Autoplay may already be running (or blocked) before this effect runs.
    const timer = window.setTimeout(sync, 150);

    return () => {
      window.clearTimeout(timer);
      video.removeEventListener('play', sync);
      video.removeEventListener('pause', sync);
      video.removeEventListener('volumechange', syncVolume);
    };
  }, [autoPlay, src]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    const next = !isMuted;
    video.muted = next;
    setIsMuted(next);
    // Unmuting a paused video should actually let the user hear it.
    if (!next && video.paused) {
      void video.play().catch(() => {});
    }
  }

  return (
    <div
      className={cn(
        'border-huss-line bg-huss-ink relative overflow-hidden rounded-[2.25rem] border p-1.5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]',
        className
      )}
    >
      <div
        className={cn(
          'relative aspect-[9/16] overflow-hidden rounded-[1.75rem] bg-black',
          frameClassName
        )}
      >
        {src ? (
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            controls={controls}
            autoPlay={autoPlay}
            muted={isMuted}
            loop={loop}
            playsInline
            preload="metadata"
            aria-label={
              label ? `${label} video preview` : 'Huss Huss Huss video preview'
            }
            onPlay={() => setPaused(false)}
            onPause={() => setPaused(true)}
            className="size-full object-cover"
          >
            {captionsSrc ? (
              <track
                kind="captions"
                src={captionsSrc}
                srcLang="en"
                label="English"
              />
            ) : null}
          </video>
        ) : poster ? (
          <img
            src={poster}
            alt={
              label ? `${label} scene preview` : 'Huss Huss Huss scene preview'
            }
            width={720}
            height={1280}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : null}

        {/* Notch — a small cue that this is a phone screen. */}
        <span
          aria-hidden
          className="bg-huss-ink absolute top-1.5 left-1/2 z-20 h-1.5 w-14 -translate-x-1/2 rounded-full opacity-80"
        />

        {badge ? (
          <span className="bg-huss-lime text-huss-ink absolute top-3 right-3 z-20 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
            {badge}
          </span>
        ) : null}

        {label ? (
          <span className="absolute bottom-3 left-3 z-20 hidden rounded-full border border-white/20 bg-black/55 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-white uppercase backdrop-blur-sm sm:block">
            {label}
          </span>
        ) : null}

        {/* Looping previews: sound and pause sit together in the corner.
            Native controls (detail/result) already provide both. */}
        {src && !controls ? (
          <div className="absolute right-3 bottom-3 z-30 flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={
                isMuted ? 'Unmute video preview' : 'Mute video preview'
              }
              className="focus-visible:outline-huss-lime flex size-8 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {isMuted ? (
                <VolumeX className="size-3.5" />
              ) : (
                <Volume2 className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={paused ? 'Play video preview' : 'Pause video preview'}
              className="focus-visible:outline-huss-lime flex size-8 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {paused ? (
                <Play className="size-3.5" />
              ) : (
                <Pause className="size-3.5" />
              )}
            </button>
          </div>
        ) : null}

        {children}
      </div>
    </div>
  );
}
