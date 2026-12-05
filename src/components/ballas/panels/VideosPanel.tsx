import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { YoutubeEmbed } from "@/components/ballas/YoutubeEmbed";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSiteData } from "@/data/SiteDataProvider";
import { loc, type GangVideo } from "@/data/site-types";
import { useLanguage } from "@/i18n/LanguageProvider";
import { extractYoutubeId, youtubeThumbUrl, youtubeWatchUrl } from "@/lib/youtube";
import { cn } from "@/lib/utils";

function CardPreview({
  video,
  title,
  paused,
  blockedTitle,
  blockedBody,
  openExternalLabel,
}: {
  video: GangVideo;
  title: string;
  paused: boolean;
  blockedTitle: string;
  blockedBody: string;
  openExternalLabel: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const thumb =
    youtubeThumbUrl(video.youtubeUrl) ||
    `https://i.ytimg.com/vi/${extractYoutubeId(video.youtubeUrl) || ""}/hqdefault.jpg`;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.4, rootMargin: "40px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playPreview = inView && !paused;

  return (
    <div ref={rootRef} className="absolute inset-0">
      <img
        src={thumb}
        alt=""
        className={cn(
          "h-full w-full object-cover transition duration-700",
          playPreview ? "opacity-0" : "opacity-100 group-hover:scale-105",
        )}
        loading="lazy"
        decoding="async"
      />
      {playPreview ? (
        <div className="pointer-events-none absolute inset-0">
          <YoutubeEmbed
            key={`${video.id}-preview`}
            youtubeUrl={video.youtubeUrl}
            title={title}
            autoplay
            mute
            controls={false}
            loop
            className="!aspect-auto h-full w-full"
            blockedTitle={blockedTitle}
            blockedBody={blockedBody}
            openExternalLabel={openExternalLabel}
          />
        </div>
      ) : null}
    </div>
  );
}

export function VideosPanel() {
  const { t, locale } = useLanguage();
  const { data } = useSiteData();
  const videos = data.videos ?? [];
  const [active, setActive] = useState<GangVideo | null>(null);

  return (
    <div className="flex h-full w-full flex-col">
      <PanelChrome
        eyebrow={t.videos.eyebrow}
        title={t.videos.title}
        subtitle={t.videos.subtitle}
        end={
          <span className="rounded-full border border-primary/40 bg-primary/15 px-3.5 py-1.5 text-[10px] tracking-[0.16em] text-violet-soft">
            {String(videos.length).padStart(2, "0")} {t.videos.countLabel}
          </span>
        }
      />

      <div className="panel-scroll min-h-0 w-full flex-1 pb-2">
        {videos.length === 0 ? (
          <div className="rounded-[1.35rem] border border-white/15 bg-black/35 px-5 py-10 text-center">
            <p className="text-base font-bold text-white">{t.videos.empty}</p>
            <p className="mt-2 text-sm text-white/60">{t.videos.emptyHint}</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {videos.map((video, index) => {
              const title = loc(video.title, locale).trim() || t.videos.watch;
              const blurb = loc(video.blurb, locale).trim();

              return (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => setActive(video)}
                  className={cn(
                    "group relative w-full overflow-hidden rounded-[1.25rem] text-start",
                    "border border-white/12 bg-[oklch(0.14_0.05_305)]",
                    "transition duration-300 hover:border-primary/55",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                    "shadow-[0_16px_40px_-28px_rgba(0,0,0,0.8)]",
                  )}
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-black">
                    <CardPreview
                      video={video}
                      title={title}
                      paused={active?.id === video.id}
                      blockedTitle={t.videos.blockedTitle}
                      blockedBody={t.videos.blockedBody}
                      openExternalLabel={t.videos.openYoutube}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />

                    <div className="absolute start-2.5 top-2.5 z-10 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ff0033] px-2.5 py-1 text-[9px] font-black tracking-[0.14em] text-white">
                        YouTube
                      </span>
                      {video.featured ? (
                        <span className="rounded-full bg-primary/95 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-white">
                          {t.videos.featured}
                        </span>
                      ) : null}
                    </div>

                    <div className="absolute inset-0 z-10 flex items-center justify-center opacity-90 transition group-hover:opacity-100">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-black/45 text-base text-white backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-primary/90">
                        ▶
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 p-3.5">
                    <h3 className="font-display line-clamp-1 text-xl leading-none tracking-[0.04em] text-white">
                      {title}
                    </h3>
                    {blurb ? (
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-white/60">
                        {blurb}
                      </p>
                    ) : (
                      <p className="text-[11px] tracking-[0.12em] text-white/45">
                        {t.videos.tapWatch}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Dialog
        open={Boolean(active)}
        onOpenChange={(next) => {
          if (!next) setActive(null);
        }}
      >
        <DialogContent
          className={cn(
            "ballas-video-theater max-h-[94dvh] w-[min(96vw,1100px)] max-w-none overflow-hidden border-white/12 p-0",
            "bg-[oklch(0.1_0.05_305)] text-white sm:rounded-[1.4rem]",
          )}
        >
          {active ? (
            <>
              <div className="relative border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-soft/50 to-transparent" />
                <DialogHeader className="space-y-0 pe-10 text-start">
                  <p className="text-[10px] tracking-[0.2em] text-violet-soft uppercase">
                    {t.videos.nowPlaying}
                  </p>
                  <DialogTitle className="font-display mt-1 text-[clamp(1.8rem,4vw,2.8rem)] leading-none tracking-[0.05em]">
                    {loc(active.title, locale).trim() || t.videos.watch}
                  </DialogTitle>
                  {loc(active.blurb, locale).trim() ? (
                    <DialogDescription className="mt-1 text-sm text-white/60">
                      {loc(active.blurb, locale)}
                    </DialogDescription>
                  ) : (
                    <DialogDescription className="mt-1 text-sm text-white/60">
                      {t.videos.theaterHint}
                    </DialogDescription>
                  )}
                </DialogHeader>
              </div>

              <YoutubeEmbed
                key={`${active.id}-theater`}
                youtubeUrl={active.youtubeUrl}
                title={loc(active.title, locale).trim() || t.videos.watch}
                autoplay
                mute={false}
                controls
                blockedTitle={t.videos.blockedTitle}
                blockedBody={t.videos.blockedBody}
                openExternalLabel={t.videos.openYoutube}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[oklch(0.13_0.06_305)] px-4 py-3.5 sm:px-5">
                <p className="text-[11px] text-white/50">{t.videos.theaterHint}</p>
                {youtubeWatchUrl(active.youtubeUrl) ? (
                  <a
                    href={youtubeWatchUrl(active.youtubeUrl)!}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#ff0033] px-4 py-2 text-xs font-bold tracking-[0.12em] text-white transition hover:scale-[1.03]"
                  >
                    {t.videos.openYoutube}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
