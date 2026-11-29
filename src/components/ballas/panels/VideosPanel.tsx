import { useMemo, useState } from "react";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { useSiteData } from "@/data/SiteDataProvider";
import { loc, type GangVideo } from "@/data/site-types";
import { useLanguage } from "@/i18n/LanguageProvider";
import { extractYoutubeId, youtubeEmbedUrl, youtubeThumbUrl } from "@/lib/youtube";
import { cn } from "@/lib/utils";

function pickInitial(videos: GangVideo[]) {
  return videos.find((v) => v.featured) ?? videos[0] ?? null;
}

export function VideosPanel() {
  const { t, locale } = useLanguage();
  const { data } = useSiteData();
  const videos = data.videos ?? [];
  const [activeId, setActiveId] = useState<string | null>(null);

  const active = useMemo(() => {
    if (!videos.length) return null;
    return videos.find((v) => v.id === activeId) ?? pickInitial(videos);
  }, [videos, activeId]);

  const activeEmbed = active ? youtubeEmbedUrl(active.youtubeUrl) : null;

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
            {active && activeEmbed ? (
              <section className="ballas-video-stage relative overflow-hidden rounded-[1.4rem] border border-white/12">
                <div className="relative aspect-video bg-black">
                  <iframe
                    key={active.id}
                    src={activeEmbed}
                    title={loc(active.title, locale)}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
                <div className="relative border-t border-white/10 bg-[linear-gradient(180deg,oklch(0.16_0.07_305),oklch(0.12_0.05_305))] px-4 py-4 sm:px-5">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-soft/50 to-transparent" />
                  <p className="text-[10px] tracking-[0.22em] text-violet-soft uppercase">
                    {t.videos.nowPlaying}
                  </p>
                  <h3 className="font-display mt-1 text-[clamp(1.6rem,4vw,2.6rem)] leading-none tracking-[0.05em] text-white">
                    {loc(active.title, locale)}
                  </h3>
                  {loc(active.blurb, locale) ? (
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/70">
                      {loc(active.blurb, locale)}
                    </p>
                  ) : null}
                </div>
              </section>
            ) : null}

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
                  const selected = active?.id === video.id;
                  return (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => setActiveId(video.id)}
                      className={cn(
                        "ballas-rise group overflow-hidden rounded-[1.2rem] border text-start transition duration-300",
                        selected
                          ? "border-primary/70 shadow-[0_0_0_1px_oklch(0.64_0.28_305/0.35),0_18px_40px_-24px_oklch(0.64_0.28_305)]"
                          : "border-white/12 hover:-translate-y-1 hover:border-primary/45",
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
                        <span className="absolute start-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-md transition group-hover:scale-110">
                          ▶
                        </span>
                        {video.featured ? (
                          <span className="absolute end-2.5 top-2.5 rounded-full bg-primary/90 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-white">
                            {t.videos.featured}
                          </span>
                        ) : null}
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
    </div>
  );
}
