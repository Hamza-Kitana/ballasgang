export type Localized = { ar: string; en: string };

export type MemberRank =
  | "Boss"
  | "OG"
  | "Shot Caller"
  | "Enforcer"
  | "Soldier"
  | "Prospect";

export type OrgSectionLayout = "featured" | "compact";

export type OrgSection = {
  id: string;
  title: Localized;
  hint: Localized;
  sortOrder: number;
  layout?: OrgSectionLayout;
};

export type GangMember = {
  id: string;
  name: string;
  alias: string;
  rank: MemberRank;
  role: Localized;
  bio: Localized;
  joined: string;
  status: "online" | "offline" | "live";
  streamUrl?: string;
  accent: string;
  image: string;
  liveImage?: string;
  bgVideo: string;
  stats: {
    reps: number;
    wars: number;
    respect: number;
  };
  badges: Localized[];
  /** Which org-tree section this member sits in (admin-controlled). */
  sectionId?: string;
  /** Order inside the section (lower = higher / first). */
  sortOrder?: number;
};

export type RuleCategory =
  | "leadership"
  | "discipline"
  | "security"
  | "field"
  | "reputation";

export type GangRule = {
  id: string;
  code: string;
  title: Localized;
  detail: Localized;
  severity: "law" | "blood" | "street";
  category: RuleCategory;
  image?: string;
};

export type JoinStep = {
  step: number;
  title: Localized;
  detail: Localized;
};

export type ShopCategory = "cars" | "clothes";
export type ShopBadge = "hot" | "new" | "limited";

export type ShopProduct = {
  id: string;
  category: ShopCategory;
  badge?: ShopBadge;
  featured?: boolean;
  name: Localized;
  blurb: Localized;
  price: string;
  image: string;
  meta: Localized;
};

export type GangVideo = {
  id: string;
  youtubeUrl: string;
  title: Localized;
  blurb: Localized;
  featured?: boolean;
};

export type GallerySpan = "normal" | "wide" | "tall" | "hero";

export type GalleryItem = {
  id: string;
  title: Localized;
  blurb: Localized;
  image: string;
  featured?: boolean;
  span?: GallerySpan;
};

export type SiteContent = {
  powerWord: Localized;
  loadingLabel: Localized;
  loadingSub: Localized;
  homeWelcome: Localized;
  homePitch: Localized;
  homeMission: Localized;
  homeCtaCrew: Localized;
  homeCtaJoin: Localized;
};

export type SiteSettings = {
  bgVideoId: string;
  musicTrackId: string;
  themeColor: string;
};

export type GangInfo = {
  name: string;
  tagline: string;
  city: string;
  discord: string;
  discordUrl: string;
  game: string;
  turf: string;
};

export type SiteData = {
  version: number;
  updatedAt: string;
  gang: GangInfo;
  members: GangMember[];
  /** Custom hierarchy tiers for the public org tree (top → bottom). */
  orgSections: OrgSection[];
  rules: GangRule[];
  joinSteps: JoinStep[];
  shopProducts: ShopProduct[];
  videos: GangVideo[];
  gallery: GalleryItem[];
  /** Full-bleed banner at the top of the public gallery (fades out at the bottom). */
  galleryBanner: string;
  settings: SiteSettings;
  content: SiteContent;
};

export const gallerySpans: GallerySpan[] = ["normal", "wide", "tall", "hero"];

export const ruleCategories: RuleCategory[] = [
  "leadership",
  "discipline",
  "security",
  "field",
  "reputation",
];

export const shopCategories: ShopCategory[] = ["cars", "clothes"];

export function loc(value: Localized, locale: "ar" | "en") {
  return value[locale];
}

export function getLiveMembers(members: GangMember[]) {
  return members.filter((m) => m.status === "live");
}

export function getOnlineMembers(members: GangMember[]) {
  return members.filter((m) => m.status === "online" || m.status === "live");
}

export function memberInitials(member: GangMember) {
  return member.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function defaultOrgSections(): OrgSection[] {
  return [
    {
      id: "leadership",
      title: { ar: "البوس", en: "Boss" },
      hint: { ar: "تاج الشجرة", en: "Crown of the tree" },
      sortOrder: 0,
      layout: "featured",
    },
    {
      id: "command",
      title: { ar: "الكو بوس", en: "Co-Boss" },
      hint: { ar: "تحت التاج مباشرة", en: "Directly under the crown" },
      sortOrder: 1,
      layout: "featured",
    },
    {
      id: "crew",
      title: { ar: "الأعضاء", en: "Crew" },
      hint: { ar: "طاقم الشارع", en: "Street crew" },
      sortOrder: 2,
      layout: "compact",
    },
  ];
}

/** Default org section for a member when CMS has no sectionId yet. */
export function fallbackSectionId(member: GangMember) {
  if (member.rank === "Boss") return "leadership";
  if (member.rank === "OG") return "command";
  return "crew";
}

export type OrgTreeLevel = {
  section: OrgSection;
  members: GangMember[];
};

/** Build top→bottom org tree from CMS sections + member placement. */
export function buildOrgTree(
  members: GangMember[],
  orgSections: OrgSection[] | undefined,
): OrgTreeLevel[] {
  const sections =
    orgSections && orgSections.length > 0
      ? [...orgSections].sort((a, b) => a.sortOrder - b.sortOrder)
      : defaultOrgSections();

  const sectionIds = new Set(sections.map((s) => s.id));
  const buckets = new Map<string, GangMember[]>();
  for (const section of sections) buckets.set(section.id, []);

  members.forEach((member, index) => {
    const raw = member.sectionId?.trim();
    const sectionId =
      raw && sectionIds.has(raw) ? raw : fallbackSectionId(member);
    const target = sectionIds.has(sectionId)
      ? sectionId
      : sections[sections.length - 1]?.id;
    if (!target) return;
    const list = buckets.get(target) ?? [];
    list.push({ ...member, sectionId: target, sortOrder: member.sortOrder ?? index });
    buckets.set(target, list);
  });

  return sections
    .map((section) => {
      const rankWeight = (rank: GangMember["rank"]) => {
        if (rank === "Boss") return 0;
        if (rank === "OG") return 1;
        if (rank === "Shot Caller") return 2;
        if (rank === "Enforcer") return 3;
        if (rank === "Soldier") return 4;
        return 5;
      };
      const list = [...(buckets.get(section.id) ?? [])].sort((a, b) => {
        const ao = a.sortOrder ?? 9999;
        const bo = b.sortOrder ?? 9999;
        if (ao !== bo) return ao - bo;
        const rw = rankWeight(a.rank) - rankWeight(b.rank);
        if (rw !== 0) return rw;
        return a.name.localeCompare(b.name);
      });
      return { section, members: list };
    })
    .filter((level) => level.members.length > 0);
}
