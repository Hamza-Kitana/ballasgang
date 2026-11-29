import { useState } from "react";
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

      <div className="panel-scroll min-h-0 w-full flex-1 space-y-4 pb-2">
        {videos.length === 0 ? (
          <div className="rounded-[1.35rem] border border-white/15 bg-black/35 px-5 py-10 text-center">
            <p className="text-base font-bold text-white">{t.videos.empty}</p>
            <p className="mt-2 text-sm text-white/60">{t.videos.emptyHint}</p>
          </div>
        ) : (
          <>
            <section className="ballas-live-banner relative overflow-hidden rounded-[1.25rem]">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,oklch(0.55_0.28_305/0.35),transparent_50%)]" />
              <div className="relative flex flex-col gap-2 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
                <div className="text-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[9px] font-black tracking-[0.16em] text-white">
                    ▶ {t.videos.tapWatch}
                  </span>
                  <h3 className="font-display mt-2 text-[clamp(1.5rem,4vw,2.2rem)] leading-none tracking-[0.05em] text-white">
                    {t.videos.bannerTitle}
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/75 sm:text-sm">
                    {t.videos.bannerBody}
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] tracking-[0.22em] text-violet-soft uppercase">
                    {t.videos.library}
                  </p>
                  <h3 className="font-display mt-1 text-[clamp(1.4rem,3.5vw,2rem)] tracking-[0.05em] text-white">
                    {t.videos.libraryTitle}
                  </h3>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {videos.map((video, index) => {
                  const thumb =
                    youtubeThumbUrl(video.youtubeUrl) ||
                    `https://i.ytimg.com/vi/${extractYoutubeId(video.youtubeUrl) || ""}/hqdefault.jpg`;
                  return (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => setActive(video)}
                      className={cn(
                        "ballas-rise group overflow-hidden rounded-[1.2rem] border border-white/12 text-start transition duration-300",
                        "hover:-translate-y-1 hover:border-primary/55",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                      )}
                      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                    >
                      <div className="relative aspect-video overflow-hidden bg-black/50">
                        <img
                          src={thumb}
                          alt=""
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                        <span className="absolute start-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-primary/95 text-lg text-white shadow-[0_0_28px_oklch(0.64_0.28_305/0.45)] transition duration-300 group-hover:scale-110">
                          ▶
                        </span>
                        {video.featured ? (
                          <span className="absolute end-2.5 top-2.5 rounded-full bg-primary/90 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-white">
                            {t.videos.featured}
                          </span>
                        ) : null}
                        <div className="absolute inset-x-0 bottom-0 px-3.5 pb-3 pt-8">
                          <p className="text-[10px] font-semibold tracking-[0.18em] text-violet-soft uppercase">
                            {t.videos.tapWatch}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-1 bg-[oklch(0.14_0.06_305)] p-3.5">
                        <p className="line-clamp-1 font-semibold tracking-wide text-white">
                          {loc(video.title, locale)}
                        </p>
                        <p className="line-clamp-2 text-xs leading-relaxed text-white/55">
                          {loc(video.blurb, locale) || t.videos.watch}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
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
                    {loc(active.title, locale)}
                  </DialogTitle>
                  <DialogDescription className="mt-1 text-sm text-white/60">
                    {loc(active.blurb, locale) || t.videos.theaterHint}
                  </DialogDescription>
                </DialogHeader>
              </div>

              <YoutubeEmbed
                key={active.id}
                youtubeUrl={active.youtubeUrl}
                title={loc(active.title, locale)}
                autoplay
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
