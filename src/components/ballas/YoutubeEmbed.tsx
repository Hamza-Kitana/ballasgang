import { useEffect, useId, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  extractYoutubeId,
  youtubeThumbUrl,
  youtubeWatchUrl,
} from "@/lib/youtube";
import {
  isYoutubeEmbedBlocked,
  loadYouTubeApi,
  type YtPlayer,
} from "@/lib/youtube-api";
import { cn } from "@/lib/utils";

type YoutubeEmbedProps = {
  youtubeUrl: string;
  title: string;
  autoplay?: boolean;
  mute?: boolean;
  controls?: boolean;
  loop?: boolean;
  className?: string;
  blockedTitle: string;
  blockedBody: string;
  openExternalLabel: string;
};

export function YoutubeEmbed({
  youtubeUrl,
  title,
  autoplay = false,
  mute = false,
  controls = true,
  loop = false,
  className,
  blockedTitle,
  blockedBody,
  openExternalLabel,
}: YoutubeEmbedProps) {
  const reactId = useId().replace(/:/g, "");
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YtPlayer | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);

  const videoId = extractYoutubeId(youtubeUrl);
  const watchUrl = youtubeWatchUrl(youtubeUrl);
  const thumb = youtubeThumbUrl(youtubeUrl, "hq");

  useEffect(() => {
    setBlocked(false);
    setFailed(false);

    if (!videoId || !hostRef.current) {
      setFailed(true);
      return;
    }

    let cancelled = false;
    const mountEl = hostRef.current;
    mountEl.innerHTML = "";
    const target = document.createElement("div");
    target.id = `yt-embed-${reactId}`;
    mountEl.appendChild(target);

    void loadYouTubeApi().then(() => {
      if (cancelled || !window.YT?.Player) {
        setFailed(true);
        return;
      }

      playerRef.current?.destroy();
      playerRef.current = null;

      playerRef.current = new window.YT.Player(target, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          mute: mute || autoplay ? 1 : 0,
          controls: controls ? 1 : 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          loop: loop ? 1 : 0,
          ...(loop ? { playlist: videoId } : {}),
          ...(typeof window !== "undefined"
            ? { origin: window.location.origin }
            : {}),
        },
        events: {
          onReady: (e) => {
            try {
              if (mute) {
                e.target.mute();
                e.target.setVolume(0);
              }
              if (autoplay) {
                e.target.playVideo();
                if (!mute) {
                  // User opened theater — unmute after play starts from the click gesture.
                  window.setTimeout(() => {
                    try {
                      e.target.unMute();
                      e.target.setVolume(100);
                    } catch {
                      /* ignore */
                    }
                  }, 120);
                }
              }
            } catch {
              /* ignore autoplay blocks */
            }
          },
          onError: (e) => {
            if (isYoutubeEmbedBlocked(e.data)) setBlocked(true);
            else setFailed(true);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy();
      } catch {
        /* ignore */
      }
      playerRef.current = null;
      mountEl.innerHTML = "";
    };
  }, [videoId, autoplay, mute, controls, loop, reactId]);

  if (!videoId || !watchUrl) {
    return (
      <div
        className={cn(
          "relative flex aspect-video items-center justify-center bg-black p-6 text-center",
          className,
        )}
      >
        <p className="text-sm text-white/70">{blockedBody}</p>
      </div>
    );
  }

  if (blocked || failed) {
    return (
      <div
        className={cn(
          "relative flex aspect-video items-center justify-center overflow-hidden bg-black",
          className,
        )}
      >
        {thumb ? (
          <img src={thumb} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40" />
        <div className="relative z-10 max-w-md px-6 text-center">
          <p className="text-[11px] tracking-[0.2em] text-violet-soft uppercase">
            {blockedTitle}
          </p>
          <p className="mt-2 text-lg font-bold text-white">{title}</p>
          <p className="mt-2 text-sm leading-relaxed text-white/70">{blockedBody}</p>
          <a
            href={watchUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#ff0033] px-5 py-2.5 text-sm font-bold tracking-[0.12em] text-white transition hover:brightness-110"
          >
            {openExternalLabel}
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative aspect-video overflow-hidden bg-black", className)}>
      <div
        ref={hostRef}
        className="absolute inset-0 [&>div]:h-full [&>div]:w-full [&_iframe]:h-full [&_iframe]:w-full"
      />
    </div>
  );
}
