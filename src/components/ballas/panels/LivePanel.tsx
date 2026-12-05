import { useState } from "react";
import { LiveCard } from "@/components/ballas/LiveCard";
import { LiveTheater } from "@/components/ballas/LiveTheater";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { useSiteData } from "@/data/SiteDataProvider";
import { getLiveMembers, getOnlineMembers, type GangMember } from "@/data/site-types";
import { fill, useLanguage } from "@/i18n/LanguageProvider";

export function LivePanel() {
  const { t } = useLanguage();
  const { data } = useSiteData();
  const live = getLiveMembers(data.members);
  const online = getOnlineMembers(data.members);
  const discordUrl = data.gang.discordUrl;
  const [active, setActive] = useState<GangMember | null>(null);

  return (
    <div className="flex h-full w-full flex-col">
      <PanelChrome
        eyebrow={t.live.eyebrow}
        title={t.live.title}
        accent="red"
        subtitle={t.live.subtitle}
        end={
          <div className="flex items-center gap-2 rounded-full border border-red-400/45 bg-red-500/20 px-3.5 py-1.5 text-[11px] tracking-[0.12em] text-red-100">
            <span className="ballas-live-dot h-2 w-2 rounded-full bg-red-400" />
            {fill(t.live.summary, { live: live.length, online: online.length })}
          </div>
        }
      />

      <div className="panel-scroll min-h-0 w-full flex-1 space-y-4 pb-2">
        <section className="ballas-live-banner relative overflow-hidden rounded-[1.25rem]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,oklch(0.55_0.22_25/0.35),transparent_50%)]" />
          <div className="relative flex flex-col gap-2 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
            <div className="text-start">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-1 text-[9px] font-black tracking-[0.16em] text-white">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                LIVE NOW
              </span>
              <h3 className="font-display mt-2 text-[clamp(1.5rem,4vw,2.2rem)] leading-none tracking-[0.05em] text-white">
                {t.live.bannerTitle}
              </h3>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/75 sm:text-sm">
                {t.live.bannerBody}
              </p>
            </div>
            <p className="text-[10px] tracking-[0.16em] text-red-200/80 uppercase">
              {t.live.hoverHint}
            </p>
          </div>
        </section>

        {live.length === 0 ? (
          <p className="rounded-2xl border border-white/20 bg-[oklch(0.14_0.05_305)] p-8 text-sm text-white/80">
            {t.live.empty}
          </p>
        ) : (
          <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {live.map((member, index) => (
              <LiveCard
                key={member.id}
                member={member}
                index={index}
                paused={active?.id === member.id}
                onOpen={setActive}
              />
            ))}
          </div>
        )}

        <section className="ballas-live-apply relative overflow-hidden rounded-[1.25rem] border border-primary/35 bg-[linear-gradient(145deg,oklch(0.22_0.1_305),oklch(0.13_0.06_305))] p-5 sm:p-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,oklch(0.55_0.28_305/0.35),transparent_55%)]" />
          <div className="relative flex flex-col gap-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-start">
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.22em] text-violet-soft uppercase">
                {t.live.eyebrow}
              </p>
              <h3 className="font-display mt-1 text-[clamp(1.6rem,4vw,2.4rem)] leading-none tracking-[0.04em] text-white">
                {t.live.applyTitle}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
                {t.live.applyBody}
              </p>
            </div>
            <a
              href={discordUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold tracking-[0.14em] text-white transition hover:scale-[1.03] hover:bg-violet-glow active:scale-[0.98]"
            >
              {t.live.applyCta}
              <span className="rtl:rotate-180">→</span>
            </a>
          </div>
        </section>
      </div>

      <LiveTheater
        member={active}
        open={Boolean(active)}
        onClose={() => setActive(null)}
      />
    </div>
  );
}
