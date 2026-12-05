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
        <section className="ballas-rules-hero ballas-rise relative w-full overflow-hidden rounded-[1.4rem]">
          <img
            src="/og-cover.jpg"
            alt=""
            className="absolute inset-0 h-full w-full scale-105 object-cover"
            draggable={false}
          />
          <div className="ballas-rules-hero-wash absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-soft/70 to-transparent" />

          <div className="relative z-10 flex w-full flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6 lg:p-7">
            <div className="min-w-0 text-start">
              <p className="text-[10px] tracking-[0.22em] text-violet-soft uppercase">
                {t.rules.centerBrand}
              </p>
              <h3 className="font-display mt-2 text-[clamp(1.8rem,4.5vw,2.8rem)] leading-none tracking-[0.05em] text-white">
                {t.rules.bannerTitle}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
                {t.rules.bannerBody}
              </p>
            </div>
            <div className="shrink-0 text-start sm:text-end">
              <p className="font-display text-4xl leading-none text-violet-soft sm:text-5xl">
                {String(gangRules.length).padStart(2, "0")}
              </p>
              <p className="mt-1 text-[10px] tracking-[0.2em] text-white/55 uppercase">
                {t.rules.countLabel}
              </p>
            </div>
          </div>
        </section>

        <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

          <label className="relative w-full shrink-0 lg:max-w-sm">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.rules.search}
              className="ballas-codex-search w-full rounded-2xl border border-white/15 bg-[oklch(0.14_0.05_305)] py-3 pe-11 ps-4 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/55 focus:ring-2 focus:ring-primary/25"
            />
            <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-lg text-white/35">
              ⌕
            </span>
          </label>
        </div>

        {query.trim() ? (
          <p className="text-[11px] tracking-[0.14em] text-violet-soft">
            {fill(t.rules.results, { count: filtered.length })}
          </p>
        ) : null}

        {filtered.length === 0 ? (
          <div className="rounded-[1.35rem] border border-white/12 bg-black/35 px-5 py-12 text-center">
            <p className="text-lg text-white/75">{t.rules.emptySearch}</p>
            <p className="mt-2 text-sm text-white/45">{t.rules.emptyHint}</p>
          </div>
        ) : (
          <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((rule, index) => (
              <button
                key={rule.id}
                type="button"
                onClick={() => setActive(rule)}
                className={cn(
                  "ballas-rule-card ballas-rise group relative w-full overflow-hidden rounded-[1.3rem] border border-white/12 text-start",
                  "bg-[oklch(0.13_0.05_305)] transition duration-400",
                  "hover:-translate-y-1 hover:border-primary/55",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                  "shadow-[0_18px_44px_-28px_rgba(0,0,0,0.85)]",
                )}
                style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
              >
                <div className="relative aspect-[16/11] overflow-hidden">
                  <img
                    src={ruleImage(rule)}
                    alt=""
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.12_0.05_305)] via-black/35 to-black/15" />

                  <div className="absolute start-2.5 top-2.5 z-10 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-primary/95 px-2.5 py-1 text-[9px] font-black tracking-[0.14em] text-white">
                      {t.rules.ruleTag} {rule.code}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-white",
                        rule.severity === "blood" && "bg-red-500/90",
                        rule.severity === "law" && "bg-violet-soft/90 text-[oklch(0.16_0.06_305)]",
                        rule.severity === "street" && "bg-white/85 text-black",
                      )}
                    >
                      {t.rules.severity[rule.severity]}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 p-3.5 sm:p-4">
                  <p className="text-[10px] tracking-[0.16em] text-violet-soft uppercase">
                    {t.rules.categories[rule.category]}
                  </p>
                  <h4 className="font-display text-[clamp(1.35rem,2.4vw,1.7rem)] leading-none tracking-[0.04em] text-white">
                    {loc(rule.title, locale)}
                  </h4>
                  <p className="line-clamp-3 text-[12px] leading-relaxed text-white/70 sm:text-[13px]">
                    {loc(rule.detail, locale)}
                  </p>
                  <p className="pt-1 text-[10px] tracking-[0.16em] text-white/40 uppercase">
                    {t.rules.openRule}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        <p className="ballas-rise py-3 text-center font-display text-[clamp(1.4rem,4vw,2.4rem)] tracking-[0.18em] text-white/20">
          {t.rules.footer}
        </p>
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
          <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[1.4rem] border border-white/15 bg-[oklch(0.1_0.05_305)] shadow-[0_40px_120px_-40px_oklch(0.45_0.25_305)] md:grid-cols-[1.05fr_0.95fr]">
            <div className="relative min-h-[220px] bg-black md:min-h-[420px]">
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
                    active.severity === "law" && "bg-violet-soft/90 text-[oklch(0.16_0.06_305)]",
                    active.severity === "street" && "bg-white/85 text-black",
                  )}
                >
                  {t.rules.severity[active.severity]}
                </span>
              </div>
              <h3 className="font-display mt-4 text-[clamp(2rem,4vw,3rem)] leading-none tracking-[0.05em] text-white">
                {loc(active.title, locale)}
              </h3>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-white/75 sm:text-base">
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
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] tracking-[0.08em] transition",
        active
          ? "border-primary/60 bg-primary/20 text-white shadow-[0_0_20px_oklch(0.64_0.28_305/0.25)]"
          : "border-white/12 bg-black/25 text-white/65 hover:border-white/25 hover:text-white",
      )}
    >
      <span>{label}</span>
      <span className={cn("tabular-nums", active ? "text-violet-soft" : "text-white/35")}>
        {count}
      </span>
    </button>
  );
}
