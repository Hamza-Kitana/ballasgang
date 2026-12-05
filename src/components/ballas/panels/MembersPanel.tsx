import { MemberCard } from "@/components/ballas/MemberCard";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { useSiteData } from "@/data/SiteDataProvider";
import { buildOrgTree, loc } from "@/data/site-types";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

export function MembersPanel() {
  const { t, locale } = useLanguage();
  const { data } = useSiteData();
  const members = data.members;
  const tree = buildOrgTree(members, data.orgSections);

  return (
    <div className="flex h-full w-full flex-col">
      <PanelChrome
        className="w-full"
        eyebrow={t.members.eyebrow}
        title={t.members.title}
        subtitle={t.members.treeSubtitle}
        end={
          <span className="rounded-full border border-primary/40 bg-primary/15 px-3.5 py-1.5 text-[10px] tracking-[0.16em] text-violet-soft">
            {String(members.length).padStart(2, "0")} {t.members.roster}
          </span>
        }
      />

      <div className="panel-scroll min-h-0 w-full flex-1 pb-2">
        {tree.length === 0 ? (
          <div className="rounded-[1.35rem] border border-white/15 bg-black/35 px-5 py-12 text-center">
            <p className="text-base font-bold text-white">{t.members.empty}</p>
            <p className="mt-2 text-sm text-white/60">{t.members.emptyHint}</p>
          </div>
        ) : (
          <div className="ballas-org-tree mx-auto flex w-full max-w-7xl flex-col items-center">
            {tree.map((level, levelIndex) => {
              const featured = (level.section.layout ?? (levelIndex === 0 ? "featured" : "compact")) === "featured";
              const count = level.members.length;

              return (
                <div key={level.section.id} className="ballas-org-level relative flex w-full flex-col items-center">
                  {levelIndex > 0 ? (
                    <div className="ballas-org-connector" aria-hidden>
                      <span className="ballas-org-trunk" />
                      <span className="ballas-org-node" />
                    </div>
                  ) : null}

                  <section
                    className={cn(
                      "ballas-org-branch ballas-rise relative w-full",
                      featured ? "ballas-org-branch-featured" : "ballas-org-branch-compact",
                    )}
                    style={{ animationDelay: `${levelIndex * 70}ms` }}
                  >
                    <div className="mb-4 flex w-full flex-col items-center gap-2">
                      <div className="flex w-full items-center gap-3">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/55 to-transparent" />
                        <div
                          className={cn(
                            "rounded-full border px-5 py-2 shadow-[0_0_24px_oklch(0.64_0.28_305/0.25)]",
                            featured
                              ? "border-primary/55 bg-primary/25"
                              : "border-white/25 bg-white/10",
                          )}
                        >
                          <p
                            className={cn(
                              "font-display text-center text-[clamp(1.35rem,4vw,1.85rem)] leading-none tracking-[0.08em] text-white",
                              featured && "text-glow",
                            )}
                          >
                            {loc(level.section.title, locale)}
                          </p>
                        </div>
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/55 to-transparent" />
                      </div>
                      {loc(level.section.hint, locale).trim() ? (
                        <p className="text-[11px] tracking-[0.22em] text-violet-soft uppercase">
                          {loc(level.section.hint, locale)}
                        </p>
                      ) : null}
                    </div>

                    <div
                      className={cn(
                        "mx-auto grid w-full justify-items-center gap-3",
                        featured && count === 1 && "max-w-3xl grid-cols-1",
                        featured && count === 2 && "max-w-5xl grid-cols-1 lg:grid-cols-2 lg:gap-6",
                        featured && count >= 3 && "max-w-6xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
                        !featured &&
                          "max-w-6xl grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
                      )}
                    >
                      {level.members.map((member, index) => (
                        <div
                          key={member.id}
                          className={cn(
                            "w-full",
                            featured && count === 1 && "max-w-xl",
                          )}
                        >
                          <MemberCard
                            member={member}
                            index={index}
                            featured={featured}
                            compact={!featured}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
