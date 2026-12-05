"use client";

import { useMemo, useState } from "react";
import type { OrgSection, OrgSectionLayout, SiteData } from "@/data/site-types";
import { defaultOrgSections } from "@/data/site-types";
import {
  AdminSelect,
  Field,
  LocalizedFields,
  SectionCard,
  adminFieldClass,
  slugFromName,
} from "../fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

type OrgTreeSectionProps = {
  site: SiteData;
  onPatch: (patch: Partial<SiteData>) => void;
};

function emptySection(sortOrder: number): OrgSection {
  return {
    id: "",
    title: { ar: "", en: "" },
    hint: { ar: "", en: "" },
    sortOrder,
    layout: sortOrder === 0 ? "featured" : "compact",
  };
}

export function OrgTreeSection({ site, onPatch }: OrgTreeSectionProps) {
  const sections = useMemo(() => {
    const list =
      site.orgSections && site.orgSections.length > 0
        ? [...site.orgSections]
        : defaultOrgSections();
    return list.sort((a, b) => a.sortOrder - b.sortOrder);
  }, [site.orgSections]);

  const [selected, setSelected] = useState(0);
  const current = sections[selected] ?? null;

  const updateSections = (next: OrgSection[]) => {
    const normalized = next.map((section, index) => ({
      ...section,
      sortOrder: index,
      id: section.id.trim() || slugFromName(section.title.en || section.title.ar || `tier-${index + 1}`),
    }));
    onPatch({ orgSections: normalized });
  };

  const patchCurrent = (patch: Partial<OrgSection>) => {
    if (!current) return;
    const next = sections.map((section, index) =>
      index === selected ? { ...section, ...patch } : section,
    );
    updateSections(next);
  };

  const addSection = () => {
    const next = [...sections, emptySection(sections.length)];
    updateSections(next);
    setSelected(next.length - 1);
  };

  const removeSection = () => {
    if (!current || sections.length <= 1) {
      alert("لازم يبقى قسم واحد على الأقل");
      return;
    }
    if (!confirm(`حذف قسم «${current.title.ar || current.title.en || current.id}»؟`)) return;
    const next = sections.filter((_, i) => i !== selected);
    updateSections(next);
    setSelected(Math.max(0, selected - 1));
  };

  const move = (dir: -1 | 1) => {
    const target = selected + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const temp = next[selected]!;
    next[selected] = next[target]!;
    next[target] = temp;
    updateSections(next);
    setSelected(target);
  };

  const seedDefaults = () => {
    if (!confirm("إعادة الأقسام الافتراضية (قيادة + أعضاء)؟")) return;
    onPatch({ orgSections: defaultOrgSections() });
    setSelected(0);
  };

  return (
    <SectionCard
      title="شجرة العصابة · الأقسام"
      subtitle="رتّب الأقسام من فوق لتحت — البوس فوق أو تحت براحتك، وقدّر تضيف أقسام جديدة"
      actions={
        <>
          <Button type="button" size="sm" variant="secondary" onClick={seedDefaults}>
            افتراضي
          </Button>
          <Button type="button" size="sm" className="cms-btn-primary" onClick={addSection}>
            <Plus className="h-4 w-4" /> قسم جديد
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        {sections.map((section, index) => (
          <button
            key={section.id || index}
            type="button"
            onClick={() => setSelected(index)}
            className={cn(
              "rounded-xl border px-3 py-2 text-start text-sm transition",
              index === selected
                ? "border-primary bg-primary/20 text-white"
                : "border-white/10 bg-black/25 text-white/65 hover:border-white/25 hover:text-white",
            )}
          >
            <span className="block text-[10px] tracking-[0.14em] text-violet-soft">
              #{index + 1}
            </span>
            <span className="font-semibold">
              {section.title.ar || section.title.en || section.id || "قسم"}
            </span>
          </button>
        ))}
      </div>

      {current ? (
        <div className="mt-4 space-y-4 rounded-2xl border border-white/10 bg-black/25 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => move(-1)}>
              <ArrowUp className="h-4 w-4" /> فوق
            </Button>
            <Button type="button" size="sm" variant="secondary" onClick={() => move(1)}>
              <ArrowDown className="h-4 w-4" /> تحت
            </Button>
            <Button type="button" size="sm" variant="destructive" onClick={removeSection}>
              <Trash2 className="h-4 w-4" /> حذف القسم
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="معرّف القسم">
              <Input
                className={adminFieldClass}
                dir="ltr"
                value={current.id}
                onChange={(e) => patchCurrent({ id: e.target.value })}
                placeholder="leadership"
              />
            </Field>
            <Field label="شكل العرض">
              <AdminSelect
                value={current.layout ?? "compact"}
                onChange={(e) =>
                  patchCurrent({ layout: e.target.value as OrgSectionLayout })
                }
              >
                <option value="featured">كبير / قيادة</option>
                <option value="compact">مضغوط / طاقم</option>
              </AdminSelect>
            </Field>
          </div>

          <LocalizedFields
            label="عنوان القسم"
            value={current.title}
            onChange={(title) => patchCurrent({ title })}
          />
          <LocalizedFields
            label="وصف قصير تحت العنوان"
            value={current.hint}
            onChange={(hint) => patchCurrent({ hint })}
          />
        </div>
      ) : null}

      <p className="mt-3 text-xs leading-relaxed text-white/45">
        بعد ما تعمل الأقسام، افتح أي عضو وحدد «القسم في الشجرة» + ترتيب الظهور. الأعلى رقمًا أصغر يظهر أول.
      </p>
    </SectionCard>
  );
}
