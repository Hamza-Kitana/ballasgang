"use client";

import { useState } from "react";
import type { GalleryItem, GallerySpan, SiteData } from "@/data/site-types";
import { gallerySpans } from "@/data/site-types";
import {
  AdminSelect,
  Field,
  LocalizedFields,
  SectionCard,
  slugFromName,
} from "../fields";
import { ImageField } from "../ImageField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

type GallerySectionProps = {
  site: SiteData;
  onPatch: (patch: Partial<SiteData>) => void;
};

const SPAN_LABELS: Record<GallerySpan, string> = {
  normal: "عادي",
  wide: "عريض",
  tall: "طويل",
  hero: "بطل / كبير",
};

function emptyItem(): GalleryItem {
  return {
    id: "",
    title: { ar: "", en: "" },
    blurb: { ar: "", en: "" },
    image: "",
    featured: false,
    span: "normal",
  };
}

export function GallerySection({ site, onPatch }: GallerySectionProps) {
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const items = site.gallery ?? [];
  const current = editIndex !== null ? items[editIndex] : null;
  const open = editIndex !== null && Boolean(current);

  const updateItems = (next: GalleryItem[]) => onPatch({ gallery: next });

  const patchItem = (patch: Partial<GalleryItem>) => {
    if (editIndex === null || !current) return;
    const next = items.map((item, i) => {
      if (i !== editIndex) return item;
      const merged = { ...item, ...patch };
      if (patch.title !== undefined && !merged.id.trim()) {
        merged.id = slugFromName(merged.title.en || merged.title.ar || "shot");
      }
      return merged;
    });
    updateItems(next);
  };

  const addItem = () => {
    const next = [...items, emptyItem()];
    updateItems(next);
    setEditIndex(next.length - 1);
  };

  const removeAt = (index: number) => {
    const item = items[index];
    if (!item) return;
    const label = item.title.ar || item.title.en || item.id || "هالصورة";
    if (!confirm(`حذف ${label}؟`)) return;
    const next = items.filter((_, i) => i !== index);
    updateItems(next);
    if (editIndex === index) setEditIndex(null);
    else if (editIndex !== null && editIndex > index) setEditIndex(editIndex - 1);
  };

  return (
    <>
      <SectionCard
        title="بنر المعرض"
        subtitle="صورة عريضة فوق المعرض — بتختفي تدريجي من تحت بطريقة سينمائية"
      >
        <ImageField
          label="صورة البنر"
          value={site.galleryBanner ?? ""}
          onChange={(galleryBanner) => onPatch({ galleryBanner })}
          aspect="video"
          hint="مستطيل عريض يفضّل · إذا فاضي بياخد أول صورة مميزة"
        />
      </SectionCard>

      <SectionCard
        title="معرض العصابة"
        subtitle="صور الشارع — ارفع صورة واختار حجم العرض بالمعرض"
        actions={
          <Button type="button" size="sm" className="cms-btn-primary" onClick={addItem}>
            <Plus className="h-4 w-4" /> صورة جديدة
          </Button>
        }
      >
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-black/25 px-4 py-10 text-center">
            <p className="text-white/70">ما في صور بالمعرض بعد</p>
            <Button type="button" className="cms-btn-primary mt-4" onClick={addItem}>
              <Plus className="h-4 w-4" /> إضافة صورة
            </Button>
          </div>
        ) : (
          <div className="cms-table-wrap overflow-x-auto rounded-2xl border border-white/10">
            <table className="cms-table w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="w-16">صورة</th>
                  <th>العنوان</th>
                  <th>الحجم</th>
                  <th>مميز</th>
                  <th className="w-28 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr
                    key={item.id || i}
                    className={cn(
                      "cms-table-row",
                      editIndex === i && "cms-table-row-active",
                    )}
                    onClick={() => setEditIndex(i)}
                  >
                    <td>
                      <div className="h-12 w-12 overflow-hidden rounded-xl border border-white/10 bg-black/40">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[10px] text-white/35">
                            —
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <p className="font-semibold text-white">
                        {item.title.ar || item.title.en || "بدون عنوان"}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-white/45" dir="ltr">
                        {item.id || "—"}
                      </p>
                    </td>
                    <td>{SPAN_LABELS[item.span ?? "normal"]}</td>
                    <td>{item.featured ? "نعم" : "—"}</td>
                    <td>
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-white/70 hover:text-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditIndex(i);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-red-300/80 hover:text-red-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeAt(i);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setEditIndex(null);
        }}
      >
        <DialogContent className="cms-dialog max-h-[92dvh] overflow-y-auto border-white/12 bg-[oklch(0.14_0.05_305)] text-white sm:max-w-2xl">
          {current ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-3xl tracking-[0.06em]">
                  {current.title.ar || current.title.en || "تعديل الصورة"}
                </DialogTitle>
                <DialogDescription className="text-white/50" dir="ltr">
                  ID · {current.id || "سيتم توليده تلقائيًا"}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 py-2">
                <ImageField
                  label="صورة المعرض"
                  hint="ارفع صورة عالية الجودة — تظهر بحجم العرض اللي تختاره"
                  value={current.image}
                  onChange={(image) => patchItem({ image })}
                  aspect="video"
                />

                <LocalizedFields
                  label="العنوان"
                  value={current.title}
                  onChange={(title) => patchItem({ title })}
                />

                <LocalizedFields
                  label="الوصف"
                  multiline
                  value={current.blurb}
                  onChange={(blurb) => patchItem({ blurb })}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="حجم العرض بالمعرض">
                    <AdminSelect
                      value={current.span ?? "normal"}
                      onChange={(e) =>
                        patchItem({ span: e.target.value as GallerySpan })
                      }
                    >
                      {gallerySpans.map((span) => (
                        <option key={span} value={span}>
                          {SPAN_LABELS[span]}
                        </option>
                      ))}
                    </AdminSelect>
                  </Field>

                  <Field label="مميز؟">
                    <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 text-sm text-white/80">
                      <input
                        type="checkbox"
                        checked={Boolean(current.featured)}
                        onChange={(e) => patchItem({ featured: e.target.checked })}
                        className="accent-[oklch(0.64_0.28_305)]"
                      />
                      إظهار شارة مميز
                    </label>
                  </Field>
                </div>
              </div>

              <DialogFooter className="gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-red-300 hover:bg-red-500/10 hover:text-red-200"
                  onClick={() => {
                    if (editIndex !== null) removeAt(editIndex);
                  }}
                >
                  <Trash2 className="h-4 w-4" /> حذف
                </Button>
                <Button
                  type="button"
                  className="cms-btn-primary"
                  onClick={() => setEditIndex(null)}
                >
                  تم
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
