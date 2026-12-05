import type { GangRule, RuleCategory } from "@/data/site-types";

const CATEGORY_FALLBACK: Record<RuleCategory, string> = {
  leadership: "/shop/shop-clubhouse.jpg",
  discipline: "/shop/shop-streetwear.jpg",
  security: "/shop/shop-traphouse.jpg",
  field: "/shop/shop-garage.jpg",
  reputation: "/shop/shop-bandana.jpg",
};

/** Resolve a rule visual — CMS image first, then category mood shot. */
export function ruleImage(rule: GangRule) {
  if (rule.image?.trim()) return rule.image.trim();
  return CATEGORY_FALLBACK[rule.category] || "/og-cover.jpg";
}
