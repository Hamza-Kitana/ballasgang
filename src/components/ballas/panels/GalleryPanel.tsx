import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { useSiteData } from "@/data/SiteDataProvider";
import { loc, type GalleryItem } from "@/data/site-types";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

function spanClass(span: GalleryItem["span"]) {
  switch (span) {
    case "hero":
      return "ballas-gallery-hero";
    case "wide":
      return "ballas-gallery-wide";
    case "tall":
      return "ballas-gallery-tall";
    default:
      return "ballas-gallery-normal";
  }
}

export function GalleryPanel() {
  const { t, locale } = useLanguage();
  const { data } = useSiteData();
  const items = data.gallery ?? [];
  const bannerSrc =
    data.galleryBanner?.trim() ||
    items.find((item) => item.featured)?.image ||
    items[0]?.image ||
    "";
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const active = activeIndex !== null ? items[activeIndex] ?? null : null;
  const featuredCount = useMemo(
    () => items.filter((item) => item.featured).length,
    [items],
  );

  const close = () => setActiveIndex(null);
  const goPrev = () => {
    if (activeIndex === null || items.length === 0) return;
    setActiveIndex((activeIndex - 1 + items.length) % items.length);
  };
  const goNext = () => {
    if (activeIndex === null || items.length === 0) return;
    setActiveIndex((activeIndex + 1) % items.length);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === null || items.length === 0
            ? current
            : (current - 1 + items.length) % items.length,
        );
      }
      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null || items.length === 0
            ? current
            : (current + 1) % items.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, items.length]);

  return (
    <div className="ballas-gallery-panel relative flex h-full w-full flex-col">
      {bannerSrc ? (
        <div className="ballas-gallery-banner-bg" aria-hidden>
          <img
            src={bannerSrc}
            alt=""
            className="ballas-gallery-banner-media"
            draggable={false}
            decoding="async"
          />
          <img
            src={bannerSrc}
            alt=""
            className="ballas-gallery-banner-media ballas-gallery-banner-media-soft"
            draggable={false}
            decoding="async"
          />
          <div className="ballas-gallery-banner-wash" />
          <div className="ballas-gallery-banner-edge" />
        </div>
      ) : null}

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <PanelChrome
          className={cn(bannerSrc && "ballas-gallery-chrome")}
          eyebrow={t.gallery.eyebrow}
          title={t.gallery.title}
          subtitle={t.gallery.subtitle}
          end={
            <div className="flex items-center gap-2">
              {featuredCount > 0 ? (
                <span className="rounded-full border border-primary/40 bg-black/35 px-3 py-1.5 text-[10px] tracking-[0.14em] text-violet-soft backdrop-blur-md">
                  {featuredCount} {t.gallery.featured}
                </span>
              ) : null}
              <span className="rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-[10px] tracking-[0.16em] text-white/85 backdrop-blur-md">
                {String(items.length).padStart(2, "0")} {t.gallery.countLabel}
              </span>
            </div>
          }
        />

        <div className="panel-scroll min-h-0 w-full flex-1 space-y-4 pb-2">
          {items.length === 0 ? (
            <div className="rounded-[1.35rem] border border-white/15 bg-black/35 px-5 py-10 text-center">
              <p className="text-base font-bold text-white">{t.gallery.empty}</p>
              <p className="mt-2 text-sm text-white/60">{t.gallery.emptyHint}</p>
            </div>
          ) : (
            <>
              {bannerSrc ? (
                <div className="ballas-gallery-banner-lead">
                  <p className="text-[10px] tracking-[0.22em] text-violet-soft uppercase">
                    {t.gallery.vault}
                  </p>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
                    {t.gallery.introBody}
                  </p>
                  <p className="mt-3 text-[10px] tracking-[0.18em] text-violet-soft/85 uppercase">
                    {t.gallery.tapHint}
                  </p>
                </div>
              ) : null}

              <div className="ballas-gallery-grid">
              {items.map((item, index) => {
                const title = loc(item.title, locale).trim() || t.gallery.open;
                const blurb = loc(item.blurb, locale).trim();
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      "ballas-gallery-tile ballas-rise group relative overflow-hidden rounded-[1.2rem] border border-white/12 text-start",
                      "bg-[oklch(0.13_0.05_305)] transition duration-500",
                      "hover:border-primary/55 hover:shadow-[0_24px_60px_-28px_oklch(0.55_0.28_305)]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                      spanClass(item.span),
                    )}
                    style={{ animationDelay: `${Math.min(index, 10) * 45}ms` }}
                  >
                    <img
                      src={item.image}
                      alt={title}
                      className="ballas-gallery-media absolute inset-0 h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="ballas-gallery-veil absolute inset-0" />
                    <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,oklch(0.64_0.28_305/0.28),transparent_55%)]" />
                    </div>

                    <div className="absolute start-2.5 top-2.5 z-10 flex flex-wrap gap-1.5">
                      {item.featured ? (
                        <span className="rounded-full bg-primary/95 px-2.5 py-1 text-[9px] font-bold tracking-[0.14em] text-white shadow-[0_0_18px_oklch(0.64_0.28_305/0.45)]">
                          {t.gallery.featured}
                        </span>
                      ) : null}
                      <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[9px] tracking-[0.12em] text-white/85 backdrop-blur-sm">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-4">
                      <p className="font-display text-[clamp(1.35rem,2.8vw,2rem)] leading-none tracking-[0.04em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                        {title}
                      </p>
                      {blurb ? (
                        <p className="mt-1.5 line-clamp-2 max-w-md text-[11px] leading-relaxed text-white/75 sm:text-xs">
                          {blurb}
                        </p>
                      ) : null}
                    </div>

                    <span className="pointer-events-none absolute end-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white opacity-0 backdrop-blur-md transition duration-300 group-hover:opacity-100 rtl:rotate-180">
                      →
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
        </div>
      </div>

      {active && activeIndex !== null ? (
        <div
          className="ballas-gallery-lightbox fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={loc(active.title, locale) || t.gallery.open}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/85 backdrop-blur-md"
            aria-label={t.gallery.close}
            onClick={close}
          />

          <div className="relative z-10 flex w-full max-w-6xl flex-col overflow-hidden rounded-[1.4rem] border border-white/15 bg-[oklch(0.1_0.05_305)] shadow-[0_40px_120px_-40px_oklch(0.45_0.25_305)]">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="min-w-0 text-start">
                <p className="text-[10px] tracking-[0.2em] text-violet-soft uppercase">
                  {t.gallery.lightbox}
                  <span className="ms-2 text-white/45">
                    {activeIndex + 1} / {items.length}
                  </span>
                </p>
                <h3 className="font-display mt-1 truncate text-[clamp(1.6rem,4vw,2.4rem)] leading-none tracking-[0.05em] text-white">
                  {loc(active.title, locale).trim() || t.gallery.open}
                </h3>
              </div>
              <button
                type="button"
                onClick={close}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white/80 transition hover:bg-white/10 hover:text-white"
                aria-label={t.gallery.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative bg-black">
              <div className="relative aspect-[16/10] max-h-[72dvh] w-full sm:aspect-video">
                <img
                  key={active.id}
                  src={active.image}
                  alt={loc(active.title, locale)}
                  className="ballas-gallery-lightbox-img absolute inset-0 h-full w-full object-contain"
                />
              </div>

              {items.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    className="absolute start-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition hover:scale-105 hover:bg-primary/80"
                    aria-label={t.gallery.prev}
                  >
                    <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="absolute end-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition hover:scale-105 hover:bg-primary/80"
                    aria-label={t.gallery.next}
                  >
                    <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                  </button>
                </>
              ) : null}
            </div>

            {loc(active.blurb, locale).trim() ? (
              <div className="border-t border-white/10 px-4 py-3.5 sm:px-5">
                <p className="text-sm leading-relaxed text-white/70">
                  {loc(active.blurb, locale)}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
