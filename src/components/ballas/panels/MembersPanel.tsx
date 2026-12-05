import { MemberCard } from "@/components/ballas/MemberCard";
import { PanelChrome } from "@/components/ballas/PanelChrome";
import { useSiteData } from "@/data/SiteDataProvider";
import { buildOrgTree, loc, type GangMember } from "@/data/site-types";
import { useLanguage } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

function SectionLabel({
  title,
  hint,
  featured,
}: {
  title: string;
  hint?: string;
  featured?: boolean;
}) {
  return (
    <div className="mb-4 flex w-full flex-col items-center gap-2">
      <div className="flex w-full items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/55 to-transparent" />
        <div
          className={cn(
            "rounded-full border px-5 py-2 shadow-[0_0_24px_oklch(0.64_0.28_305/0.25)]",
            featured ? "border-primary/55 bg-primary/25" : "border-white/25 bg-white/10",
          )}
        >
          <p
            className={cn(
              "font-display text-center text-[clamp(1.35rem,4vw,1.85rem)] leading-none tracking-[0.08em] text-white",
              featured && "text-glow",
            )}
          >
            {title}
          </p>
        </div>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/55 to-transparent" />
      </div>
      {hint ? (
        <p className="text-[11px] tracking-[0.22em] text-violet-soft uppercase">{hint}</p>
      ) : null}
    </div>
  );
}

function TreeFork({ childrenCount }: { childrenCount: number }) {
  return (
    <div className="ballas-org-fork" aria-hidden data-count={childrenCount}>
      <span className="ballas-org-fork-stem" />
      <span className="ballas-org-fork-bar" />
    </div>
  );
}

function FeaturedTree({ members }: { members: GangMember[] }) {
  const crown = members[0];
  const under = members.slice(1);
  if (!crown) return null;

  return (
    <div className="ballas-org-pyramid flex w-full flex-col items-center">
      <div className="ballas-org-crown w-full max-w-md sm:max-w-lg">
        <MemberCard member={crown} index={0} featured />
      </div>

      {under.length > 0 ? (
        <>
          <TreeFork childrenCount={under.length} />
          <div
            className={cn(
              "ballas-org-under mx-auto grid w-full justify-items-center gap-3",
              under.length === 1 && "max-w-md grid-cols-1",
              under.length === 2 && "max-w-4xl grid-cols-1 sm:grid-cols-2",
              under.length >= 3 && "max-w-5xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {under.map((member, index) => (
              <div key={member.id} className="ballas-org-under-slot w-full max-w-sm">
                <span className="ballas-org-under-drop" aria-hidden />
                <MemberCard member={member} index={index + 1} />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function CompactRow({ members }: { members: GangMember[] }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-2 justify-items-center gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {members.map((member, index) => (
        <div key={member.id} className="w-full">
          <MemberCard member={member} index={index} compact />
        </div>
      ))}
    </div>
  );
}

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
          <div className="ballas-org-tree mx-auto flex w-full max-w-6xl flex-col items-center">
            {tree.map((level, levelIndex) => {
              const featured =
                (level.section.layout ?? (levelIndex === 0 ? "featured" : "compact")) ===
                "featured";
              const hint = loc(level.section.hint, locale).trim();

              return (
                <div
                  key={level.section.id}
                  className="ballas-org-level relative flex w-full flex-col items-center"
                >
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
                    <SectionLabel
                      title={loc(level.section.title, locale)}
                      hint={hint || undefined}
                      featured={featured}
                    />

                    {featured ? (
                      <FeaturedTree members={level.members} />
                    ) : (
                      <CompactRow members={level.members} />
                    )}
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
