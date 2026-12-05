import { useEffect, useMemo, useRef, useState } from "react";
import { loc, type GangMember } from "@/data/site-types";
import { MemberPortrait } from "@/components/ballas/MemberPortrait";
import { StreamPlatformBadge } from "@/components/ballas/StreamPlatformBadge";
import { detectStreamPlatform, getStreamEmbedUrl } from "@/lib/streamEmbed";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

type LiveCardProps = {
  member: GangMember;
  index?: number;
  paused?: boolean;
  onOpen: (member: GangMember) => void;
};

export function LiveCard({ member, index = 0, paused = false, onOpen }: LiveCardProps) {
  const { t, locale } = useLanguage();
  const viewers = 120 + member.stats.respect * 7 + index * 41;
  const thumb = member.liveImage ?? member.image;
  const platform = useMemo(() => detectStreamPlatform(member.streamUrl), [member.streamUrl]);
  const platformLabel = t.live.platforms[platform];
  const rootRef = useRef<HTMLButtonElement>(null);
  const [inView, setInView] = useState(false);
  const parentHost =
    typeof window !== "undefined" ? window.location.hostname || "localhost" : "localhost";

  const previewUrl = useMemo(
    () =>
      getStreamEmbedUrl(member.streamUrl, parentHost, {
        muted: true,
        autoplay: true,
      }),
    [member.streamUrl, parentHost],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.35, rootMargin: "48px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const showPreview = Boolean(previewUrl) && inView && !paused;

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={() => onOpen(member)}
      className={cn(
        "ballas-live-card group relative w-full overflow-hidden rounded-[1.25rem] text-start",
        "border border-white/12 bg-[oklch(0.14_0.05_305)]",
        "transition duration-300 hover:border-red-400/55",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/60",
        "shadow-[0_16px_40px_-28px_rgba(0,0,0,0.8)]",
      )}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-black">
        <img
          src={thumb}
          alt={member.name}
          className={cn(
            "h-full w-full object-cover transition duration-700",
            showPreview ? "opacity-0" : "opacity-100 group-hover:scale-105",
          )}
          loading="lazy"
          decoding="async"
        />

        {showPreview ? (
          <div className="pointer-events-none absolute inset-0">
            <iframe
              key={`${member.id}-preview`}
              title={`${member.name} preview`}
              src={previewUrl!}
              className="absolute inset-0 h-full w-full scale-[1.02] border-0"
              allow="autoplay; encrypted-media; picture-in-picture"
              loading="lazy"
            />
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/10" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,oklch(0.55_0.22_25/0.18),transparent_55%)] opacity-0 transition group-hover:opacity-100" />

        <div className="absolute start-2.5 top-2.5 z-10 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-1 text-[9px] font-black tracking-[0.14em] text-white shadow-[0_0_16px_oklch(0.55_0.22_25/0.5)]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            LIVE
          </span>
          <StreamPlatformBadge platform={platform} label={platformLabel} />
        </div>

        <div className="absolute end-2.5 top-2.5 z-10 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[9px] tracking-[0.1em] text-white backdrop-blur-sm">
          {viewers.toLocaleString()}
        </div>

        <div className="absolute inset-0 z-10 flex items-center justify-center opacity-90 transition group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-black/45 text-base text-white backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-red-500/95">
            ▶
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 to-transparent px-3.5 pb-3 pt-8">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-red-200/90 uppercase">
            {t.live.tapWatch}
          </p>
        </div>
      </div>

      <div className="relative flex items-center gap-3 p-3.5">
        <MemberPortrait member={member} size="sm" className="ring-1 ring-white/20" />
        <div className="min-w-0 flex-1 text-start">
          <p className="text-[9px] font-semibold tracking-[0.16em] text-red-200/90 uppercase">
            {t.ranks[member.rank]}
          </p>
          <div className="mt-1 flex min-w-0 items-center gap-1.5">
            <h3 className="font-display truncate text-xl leading-none tracking-[0.04em] text-white">
              {member.name}
            </h3>
            <span
              className="ballas-verified-badge inline-flex shrink-0 items-center justify-center"
              title={t.live.verified}
              aria-label={t.live.verified}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                <circle cx="12" cy="12" r="11" fill="currentColor" className="text-primary" />
                <path
                  d="M7.2 12.2 10.1 15l6.7-6.7"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-white/65">
            “{member.alias}” · {loc(member.role, locale)}
          </p>
        </div>
        <StreamPlatformBadge
          platform={platform}
          label={platformLabel}
          size="lg"
          className="shrink-0"
        />
      </div>
    </button>
  );
}
