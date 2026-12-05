import type { CSSProperties } from "react";
import { BallasLogo } from "@/components/ballas/BallasLogo";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { useSiteData } from "@/data/SiteDataProvider";
import { loc } from "@/data/site-types";
import { fill, useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

export function JoinPanel() {
  const { t, locale } = useLanguage();
  const { data } = useSiteData();
  const joinSteps = data.joinSteps;
  const discordUrl = data.gang.discordUrl;
  const gangDiscord = data.gang.discord;
  const turf = data.gang.turf;

  return (
    <div className="flex h-full w-full min-h-0 flex-col">
      <PanelChrome
        eyebrow={t.join.eyebrow}
        title={t.join.title}
        subtitle={t.join.subtitle}
      />

      <div className="panel-scroll min-h-0 w-full flex-1 space-y-5 pb-2">
        {/* Cinematic apply hero — one job */}
        <section className="ballas-join-hero ballas-rise relative w-full overflow-hidden rounded-[1.5rem]">
          <img
            src="/og-cover.jpg"
            alt=""
            className="absolute inset-0 h-full w-full scale-105 object-cover"
            draggable={false}
            decoding="async"
          />
          <div className="ballas-join-hero-wash absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-soft/70 to-transparent" />
          <div className="pointer-events-none absolute -end-16 top-0 h-56 w-56 rounded-full bg-primary/30 blur-3xl" />
          <div className="pointer-events-none absolute -start-10 bottom-0 h-40 w-40 rounded-full bg-violet-glow/25 blur-3xl" />

          <div className="relative z-10 flex w-full flex-col items-center px-5 py-10 text-center sm:px-8 sm:py-12 lg:py-14">
            <BallasLogo size="lg" glow priority={false} />

            <p className="mt-5 text-[10px] tracking-[0.32em] text-violet-soft uppercase sm:text-[11px]">
              {t.join.eyebrow}
            </p>
            <h3 className="font-display mt-2 max-w-3xl text-[clamp(2.4rem,8vw,4.2rem)] leading-none tracking-[0.05em] text-white text-glow">
              {t.join.ctaLead}
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              {t.join.ctaBody}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {t.join.rules.map((rule) => (
                <span
                  key={rule}
                  className="rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-[10px] tracking-[0.14em] text-violet-soft backdrop-blur-sm"
                >
                  {rule}
                </span>
              ))}
            </div>

            <a
              href={discordUrl}
              target="_blank"
              rel="noreferrer"
              className="ballas-join-discord ballas-home-cta group mt-8 inline-flex items-center justify-center gap-3 rounded-full bg-[#5865F2] px-8 py-4 text-base font-bold tracking-[0.12em] text-white transition hover:scale-[1.03] hover:brightness-110 sm:px-12 sm:py-5 sm:text-lg"
            >
              <DiscordGlyph className="h-6 w-6 shrink-0" />
              <span>{t.join.discord}</span>
              <span className="text-white/80 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5">
                →
              </span>
            </a>

            <p className="mt-3 text-[11px] tracking-[0.14em] text-white/55">
              {t.join.discordHint}
            </p>
            <p className="mt-2 text-[10px] tracking-[0.18em] text-white/35 uppercase">
              {gangDiscord} · {turf}
            </p>
          </div>
        </section>

        {/* Path — connected journey, not random cards */}
        <section className="w-full">
          <div className="mb-5 text-center">
            <p className="text-[10px] tracking-[0.28em] text-violet-soft uppercase">
              {t.join.path}
            </p>
            <h3 className="font-display mt-1 text-[clamp(1.8rem,5vw,2.8rem)] tracking-[0.05em] text-white">
              {t.join.howTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-white/60">
              {t.join.howSubtitle}
            </p>
          </div>

          <div className="ballas-join-path relative w-full">
            <div className="ballas-join-path-line pointer-events-none absolute inset-x-[2%] top-[2.1rem] hidden h-px lg:block" />

            <ol
              className="ballas-join-path-grid grid w-full gap-3 sm:grid-cols-2 lg:gap-3"
              style={
                {
                  "--join-steps": String(Math.max(joinSteps.length, 1)),
                } as CSSProperties
              }
            >
              {joinSteps.map((step, index) => (
                <li
                  key={step.step}
                  className="ballas-rise ballas-join-step relative flex min-w-0 w-full flex-col overflow-hidden rounded-[1.35rem] p-4 text-center sm:p-4 lg:text-start xl:p-5"
                  style={{ animationDelay: `${index * 55}ms` }}
                >
                  <div className="flex flex-col items-center gap-2.5 lg:items-start">
                    <span className="font-display relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-primary/50 bg-[oklch(0.18_0.09_305)] text-xl leading-none text-white shadow-[0_0_24px_oklch(0.64_0.28_305/0.35)] xl:h-14 xl:w-14 xl:text-2xl">
                      {String(step.step).padStart(2, "0")}
                    </span>
                    <p className="text-[10px] tracking-[0.18em] text-violet-soft uppercase">
                      {fill(t.join.stepLabel, { step: step.step })}
                    </p>
                    <h4 className="text-base font-bold tracking-wide text-white xl:text-lg">
                      {loc(step.title, locale)}
                    </h4>
                    <p className="text-sm leading-relaxed text-white/70">
                      {loc(step.detail, locale)}
                    </p>
                  </div>

                  {index < joinSteps.length - 1 ? (
                    <span
                      className="pointer-events-none absolute end-2 top-1/2 hidden -translate-y-1/2 text-violet-soft/45 lg:block rtl:rotate-180"
                      aria-hidden
                    >
                      →
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Closing strip — one clear final push */}
        <section className="ballas-join-close ballas-rise relative w-full overflow-hidden rounded-[1.4rem]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,oklch(0.55_0.28_305/0.35),transparent_55%)]" />
          <div className="relative flex w-full flex-col items-center gap-4 px-5 py-7 text-center sm:flex-row sm:justify-between sm:px-7 sm:text-start">
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.22em] text-violet-soft uppercase">
                {t.join.applyNote}
              </p>
              <p className="font-display mt-2 text-[clamp(1.7rem,4vw,2.5rem)] leading-none tracking-[0.05em] text-white">
                {t.join.ctaLead}
              </p>
            </div>
            <a
              href={discordUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(
                "ballas-join-discord inline-flex shrink-0 items-center gap-2.5 rounded-full bg-[#5865F2] px-6 py-3.5",
                "text-sm font-bold tracking-[0.14em] text-white transition hover:scale-[1.03] hover:brightness-110",
              )}
            >
              <DiscordGlyph className="h-5 w-5" />
              {t.join.discord}
              <span className="rtl:rotate-180">→</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}

function DiscordGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515.07.07 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.08.08 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
