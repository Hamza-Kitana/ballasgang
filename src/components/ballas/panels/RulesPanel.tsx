import { useMemo, useState } from "react";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { useSiteData } from "@/data/SiteDataProvider";
import {
  loc,
  ruleCategories,
  type GangRule,
  type RuleCategory,
} from "@/data/site-types";
import { fill, useLanguage } from "@/i18n/LanguageProvider";
import { ruleImage } from "@/lib/ruleImage";
import { cn } from "@/lib/utils";

export function RulesPanel() {
  const { t, locale } = useLanguage();
  const { data } = useSiteData();
  const gangRules = data.rules;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<RuleCategory | "all">("all");
  const [active, setActive] = useState<GangRule | null>(null);

  const categoryStats = useMemo(
    () =>
      ruleCategories.map((id) => ({
        id,
        total: gangRules.filter((r) => r.category === id).length,
      })),
    [gangRules],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return gangRules.filter((rule) => {
      if (category !== "all" && rule.category !== category) return false;
      if (!q) return true;
      const haystack = [
        rule.code,
        loc(rule.title, locale),
        loc(rule.detail, locale),
        t.rules.categories[rule.category],
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [gangRules, query, category, locale, t.rules.categories]);

  return (
    <div className="flex h-full w-full min-h-0 flex-col">
      <PanelChrome
        eyebrow={t.rules.eyebrow}
        title={t.rules.title}
        subtitle={t.rules.subtitle}
        end={
          <span className="rounded-full border border-red-400/40 bg-red-500/20 px-3.5 py-1.5 text-[10px] tracking-[0.16em] text-red-100">
            {t.rules.bannerBadge}
          </span>
        }
      />

      <div className="panel-scroll min-h-0 w-full flex-1 space-y-4 pb-2">
        <section className="ballas-rules-hero relative w-full overflow-hidden rounded-[1.25rem]">
          <img
            src="/og-cover.jpg"
            alt=""
            className="absolute inset-0 h-full w-full scale-105 object-cover"
            draggable={false}
          />
          <div className="ballas-rules-hero-wash absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-soft/70 to-transparent" />

          <div className="relative z-10 flex w-full items-end justify-between gap-4 p-4 sm:p-5">
            <div className="min-w-0 text-start">
              <p className="text-[10px] tracking-[0.22em] text-violet-soft uppercase">
                {t.rules.centerBrand}
              </p>
              <h3 className="font-display mt-1.5 text-[clamp(1.55rem,4vw,2.3rem)] leading-none tracking-[0.05em] text-white">
                {t.rules.bannerTitle}
              </h3>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
                {t.rules.bannerBody}
              </p>
            </div>
            <div className="shrink-0 text-end">
              <p className="font-display text-3xl leading-none text-violet-soft sm:text-4xl">
                {String(gangRules.length).padStart(2, "0")}
              </p>
              <p className="mt-1 text-[9px] tracking-[0.18em] text-white/50 uppercase">
                {t.rules.countLabel}
              </p>
            </div>
          </div>
        </section>

        <div className="ballas-rules-layout flex w-full flex-col gap-4 lg:flex-row">
          {/* In RTL, first flex child sits on the right */}
          <aside className="ballas-rules-rail w-full shrink-0 lg:w-[15.5rem] xl:w-[16.5rem]">
            <div className="ballas-rules-rail-inner sticky top-0 space-y-3 rounded-[1.2rem] border border-white/12 bg-[oklch(0.13_0.05_305/0.92)] p-3 backdrop-blur-md">
              <p className="px-1 text-[10px] tracking-[0.2em] text-violet-soft uppercase">
                {t.rules.centerTitle}
              </p>

              <label className="relative block">
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.rules.search}
                  className="ballas-codex-search w-full rounded-xl border border-white/12 bg-black/35 py-2.5 pe-10 ps-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/55 focus:ring-2 focus:ring-primary/20"
                />
                <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-base text-white/35">
                  ⌕
                </span>
              </label>

              <div className="flex flex-row gap-1.5 overflow-x-auto pb-0.5 lg:flex-col lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <CategoryChip
                  active={category === "all"}
                  label={t.rules.all}
                  count={gangRules.length}
                  onClick={() => setCategory("all")}
                />
                {categoryStats.map((item) => (
                  <CategoryChip
                    key={item.id}
                    active={category === item.id}
                    label={t.rules.categories[item.id]}
                    count={item.total}
                    onClick={() => setCategory(item.id)}
                  />
                ))}
              </div>

              {query.trim() ? (
                <p className="px-1 text-[10px] tracking-[0.12em] text-violet-soft">
                  {fill(t.rules.results, { count: filtered.length })}
                </p>
              ) : null}
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {filtered.length === 0 ? (
              <div className="rounded-[1.2rem] border border-white/12 bg-black/35 px-5 py-10 text-center">
                <p className="text-base text-white/75">{t.rules.emptySearch}</p>
                <p className="mt-2 text-sm text-white/45">{t.rules.emptyHint}</p>
              </div>
            ) : (
              <div className="ballas-rules-grid grid w-full gap-2.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filtered.map((rule, index) => (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => setActive(rule)}
                    className="ballas-rule-card group relative w-full overflow-hidden text-start"
                    style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
                  >
                    <div className="flex gap-2.5 p-2.5">
                      <div className="relative h-[4.6rem] w-[4.6rem] shrink-0 overflow-hidden rounded-lg border border-white/10 sm:h-[5rem] sm:w-[5rem]">
                        <img
                          src={ruleImage(rule)}
                          alt=""
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      </div>

                      <div className="min-w-0 flex-1 py-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-primary/90 px-1.5 py-0.5 text-[9px] font-black tracking-[0.12em] text-white">
                            {rule.code}
                          </span>
                          <span
                            className={cn(
                              "rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-[0.1em]",
                              rule.severity === "blood" && "bg-red-500/85 text-white",
                              rule.severity === "law" &&
                                "bg-violet-soft/85 text-[oklch(0.16_0.06_305)]",
                              rule.severity === "street" && "bg-white/85 text-black",
                            )}
                          >
                            {t.rules.severity[rule.severity]}
                          </span>
                        </div>

                        <p className="mt-1.5 text-[9px] tracking-[0.14em] text-violet-soft uppercase">
                          {t.rules.categories[rule.category]}
                        </p>
                        <h4 className="mt-0.5 line-clamp-1 text-[13px] font-bold tracking-wide text-white sm:text-sm">
                          {loc(rule.title, locale)}
                        </h4>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/60">
                          {loc(rule.detail, locale)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <p className="py-4 text-center font-display text-[clamp(1.2rem,3vw,1.8rem)] tracking-[0.18em] text-white/18">
              {t.rules.footer}
            </p>
          </div>
        </div>
      </div>

      {active ? (
        <div
          className="ballas-gallery-lightbox fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/85 backdrop-blur-md"
            aria-label={t.rules.close}
            onClick={() => setActive(null)}
          />
          <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-[1.3rem] border border-white/15 bg-[oklch(0.1_0.05_305)] shadow-[0_40px_120px_-40px_oklch(0.45_0.25_305)] md:grid-cols-[0.9fr_1.1fr]">
            <div className="relative min-h-[180px] bg-black md:min-h-[360px]">
              <img
                src={ruleImage(active)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
            </div>
            <div className="flex flex-col p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-black tracking-[0.14em] text-white">
                  {t.rules.ruleTag} {active.code}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] tracking-[0.12em] text-violet-soft">
                  {t.rules.categories[active.category]}
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-white",
                    active.severity === "blood" && "bg-red-500/90",
                    active.severity === "law" &&
                      "bg-violet-soft/90 text-[oklch(0.16_0.06_305)]",
                    active.severity === "street" && "bg-white/85 text-black",
                  )}
                >
                  {t.rules.severity[active.severity]}
                </span>
              </div>
              <h3 className="font-display mt-4 text-[clamp(1.7rem,3.5vw,2.5rem)] leading-none tracking-[0.05em] text-white">
                {loc(active.title, locale)}
              </h3>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-white/75">
                {loc(active.detail, locale)}
              </p>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="mt-6 inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-white transition hover:bg-white/10"
              >
                {t.rules.close}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CategoryChip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "ballas-rules-chip inline-flex w-full shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-[11px] tracking-[0.06em] transition lg:w-auto",
        active
          ? "border-primary/60 bg-primary/22 text-white shadow-[0_0_18px_oklch(0.64_0.28_305/0.22)]"
          : "border-white/10 bg-black/25 text-white/65 hover:border-white/25 hover:text-white",
      )}
    >
      <span className="min-w-0 truncate">{label}</span>
      <span
        className={cn(
          "tabular-nums",
          active ? "text-violet-soft" : "text-white/35",
        )}
      >
        {count}
      </span>
    </button>
  );
}
