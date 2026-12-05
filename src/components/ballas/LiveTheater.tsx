import { useMemo } from "react";
import type { GangMember } from "@/data/site-types";
import { loc } from "@/data/site-types";
import { MemberPortrait } from "@/components/ballas/MemberPortrait";
import { StreamPlatformBadge } from "@/components/ballas/StreamPlatformBadge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { detectStreamPlatform, getStreamEmbedUrl } from "@/lib/streamEmbed";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";

type LiveTheaterProps = {
  member: GangMember | null;
  open: boolean;
  onClose: () => void;
};

export function LiveTheater({ member, open, onClose }: LiveTheaterProps) {
  const { t, locale } = useLanguage();
  const parentHost =
    typeof window !== "undefined" ? window.location.hostname || "localhost" : "localhost";

  const platform = useMemo(
    () => detectStreamPlatform(member?.streamUrl),
    [member?.streamUrl],
  );
  const platformLabel = t.live.platforms[platform];
  const embedUrl = useMemo(
    () =>
      getStreamEmbedUrl(member?.streamUrl, parentHost, {
        muted: false,
        autoplay: true,
      }),
    [member?.streamUrl, parentHost],
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DialogContent
        className={cn(
          "ballas-live-theater max-h-[94dvh] w-[min(96vw,1100px)] max-w-none overflow-hidden border-white/12 p-0",
          "bg-[oklch(0.1_0.05_305)] text-white sm:rounded-[1.4rem]",
        )}
      >
        {member ? (
          <>
            <div className="relative border-b border-white/10 px-4 py-3 sm:px-5">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-400/50 to-transparent" />
              <DialogHeader className="space-y-0 pe-10 text-start">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-1 text-[9px] font-black tracking-[0.16em] text-white">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    LIVE
                  </span>
                  <StreamPlatformBadge platform={platform} label={platformLabel} />
                </div>
                <DialogTitle className="font-display mt-2 text-[clamp(1.8rem,4vw,2.8rem)] leading-none tracking-[0.05em]">
                  {member.name}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-white/60">
                  “{member.alias}” · {loc(member.role, locale)} · {t.ranks[member.rank]}
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="relative aspect-video bg-black">
              {embedUrl ? (
                <iframe
                  key={member.id}
                  title={`${member.name} live`}
                  src={embedUrl}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[oklch(0.12_0.05_305)] p-6 text-center">
                  <img
                    src={member.liveImage ?? member.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-30"
                  />
                  <div className="relative z-10 max-w-md">
                    <p className="text-[11px] tracking-[0.2em] text-red-200 uppercase">
                      {t.live.previewTitle}
                    </p>
                    <p className="mt-2 text-lg font-bold text-white">{member.name}</p>
                    <p className="mt-2 text-sm text-white/70">{t.live.previewBody}</p>
                    {member.streamUrl ? (
                      <a
                        href={member.streamUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex items-center gap-2 rounded-full bg-red-500 px-5 py-2.5 text-sm font-bold tracking-[0.12em] text-white transition hover:brightness-110"
                      >
                        {t.live.watch}
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : null}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[oklch(0.13_0.06_305)] px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <MemberPortrait member={member} size="sm" className="ring-1 ring-white/20" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{member.name}</p>
                  <p className="truncate text-[11px] text-white/50">
                    {t.live.theaterHint}
                  </p>
                </div>
              </div>
              {member.streamUrl ? (
                <a
                  href={member.streamUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-[0.12em] transition hover:scale-[1.03]",
                    platform === "youtube" && "bg-[#ff0033] text-white",
                    platform === "kick" && "bg-[#53fc18] text-[#052e16]",
                    platform === "tiktok" &&
                      "bg-gradient-to-r from-[#25f4ee]/90 to-[#fe2c55] text-white",
                    platform === "twitch" && "bg-[#9146ff] text-white",
                    platform === "unknown" && "bg-red-500 text-white",
                  )}
                >
                  {t.live.watch}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
