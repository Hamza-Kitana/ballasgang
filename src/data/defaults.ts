import { members as seedMembers, gangRules, joinSteps, GANG } from "@/data/gang";
import { shopProducts as seedShop } from "@/data/shop";
import { defaultOrgSections, type SiteData } from "@/data/site-types";

export function buildDefaultSiteData(): SiteData {
  const orgSections = defaultOrgSections();
  const members = structuredClone(seedMembers).map((member, index) => {
    const sectionId =
      member.rank === "Boss" ? "leadership" : member.rank === "OG" ? "command" : "crew";
    return {
      ...member,
      sectionId,
      sortOrder:
        member.rank === "Boss" ? 0 : member.rank === "OG" ? 0 : index,
    };
  });

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    gang: {
      name: GANG.name,
      tagline: GANG.tagline,
      city: GANG.city,
      discord: GANG.discord,
      discordUrl: GANG.discordUrl,
      game: GANG.game,
      turf: GANG.turf,
    },
    members,
    orgSections,
    rules: structuredClone(gangRules),
    joinSteps: structuredClone(joinSteps),
    shopProducts: structuredClone(seedShop),
    videos: [
      {
        id: "purple-dynasty-reel",
        youtubeUrl: "https://www.youtube.com/watch?v=-v1nh3KeKAM",
        title: {
          ar: "ريل السلالة البنفسجية",
          en: "Purple Dynasty Reel",
        },
        blurb: {
          ar: "أجواء Ballas في الشارع — المشهد الرسمي للعصابة.",
          en: "Ballas street atmosphere — the official set reel.",
        },
        featured: true,
      },
    ],
    gallery: [
      {
        id: "purple-crown",
        title: { ar: "تاج البنفسج", en: "Purple Crown" },
        blurb: {
          ar: "الليلة الأولى تحت تاج Ballas — الشارع بيحكي.",
          en: "First night under the Ballas crown — the street talks.",
        },
        image: "/og-cover.jpg",
        featured: true,
        span: "hero",
      },
      {
        id: "garage-night",
        title: { ar: "كراج الليل", en: "Night Garage" },
        blurb: {
          ar: "محركات، دخان بنفسجي، وأوامر من البوس.",
          en: "Engines, purple smoke, and orders from the boss.",
        },
        image: "/shop/shop-garage.jpg",
        span: "tall",
      },
      {
        id: "clubhouse",
        title: { ar: "النادي السري", en: "The Clubhouse" },
        blurb: {
          ar: "غرفة القرار — وين الولاء بيتختبر.",
          en: "The war room — where loyalty gets tested.",
        },
        image: "/shop/shop-clubhouse.jpg",
        span: "wide",
      },
      {
        id: "traphouse",
        title: { ar: "البيت البنفسجي", en: "Purple Trap" },
        blurb: {
          ar: "زاوية Davis اللي ما حدا بدخلها بدون إذن.",
          en: "The Davis corner nobody enters without permission.",
        },
        image: "/shop/shop-traphouse.jpg",
        span: "normal",
      },
      {
        id: "streetwear",
        title: { ar: "لبس الشارع", en: "Street Fit" },
        blurb: {
          ar: "بنفسجي على الجلد — هذا الزي مش موضة، هو هوية.",
          en: "Purple on skin — this fit isn't fashion, it's identity.",
        },
        image: "/shop/shop-streetwear.jpg",
        span: "normal",
      },
      {
        id: "sultan-run",
        title: { ar: "رن السلطان", en: "Sultan Run" },
        blurb: {
          ar: "لفّة سريعة على التيرف قبل ما تغيب الشمس.",
          en: "A quick turf lap before the sun drops.",
        },
        image: "/shop/shop-sultan.jpg",
        span: "wide",
      },
      {
        id: "buffalo-block",
        title: { ar: "بلوك البافلو", en: "Buffalo Block" },
        blurb: {
          ar: "محرك ثقيل، حضور أثقل.",
          en: "Heavy engine. Heavier presence.",
        },
        image: "/shop/shop-buffalo.jpg",
        span: "normal",
      },
      {
        id: "elegy-flare",
        title: { ar: "وميض إليجي", en: "Elegy Flare" },
        blurb: {
          ar: "سرعة بنفسجية تقطع East LS.",
          en: "Purple speed cutting through East LS.",
        },
        image: "/shop/shop-elegy.jpg",
        span: "tall",
      },
    ],
    galleryBanner: "/og-cover.jpg",
    settings: {
      bgVideoId: "-v1nh3KeKAM",
      musicTrackId: "7j06hETnyzc",
      themeColor: "#6b21a8",
    },
    content: {
      powerWord: {
        ar: "الثقة نادرة، والخيانة شائعة",
        en: "Trust is Rare, Betrayal is Common",
      },
      loadingLabel: {
        ar: "جاري دخول المدينة…",
        en: "Entering the city…",
      },
      loadingSub: {
        ar: "GTA V · FiveM · Los Santos",
        en: "GTA V · FiveM · Los Santos",
      },
      homeWelcome: {
        ar: "نرحب بكم في عصابة الـ BALLAS",
        en: "Welcome to the BALLAS gang",
      },
      homePitch: {
        ar: "موقع Ballas الرسمي — الشارع، الطاقم، والقانون تحت تاج واحد.",
        en: "The official Ballas site — streets, crew, and law under one crown.",
      },
      homeMission: {
        ar: "الولاء · السيطرة · البنفسجي أولًا",
        en: "Loyalty · turf · purple first",
      },
      homeCtaCrew: {
        ar: "ادخل على العصابة",
        en: "Enter the set",
      },
      homeCtaJoin: {
        ar: "قدّم الآن",
        en: "Apply now",
      },
    },
  };
}
