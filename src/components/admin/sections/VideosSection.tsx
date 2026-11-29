"use client";

import { useState } from "react";
import type { GangVideo, SiteData } from "@/data/site-types";
import {
  Field,
  LocalizedFields,
  SectionCard,
  adminFieldClass,
  slugFromName,
} from "../fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { extractYoutubeId, youtubeEmbedUrl, youtubeThumbUrl } from "@/lib/youtube";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

type VideosSectionProps = {
  site: SiteData;
  onPatch: (patch: Partial<SiteData>) => void;
};

function emptyVideo(): GangVideo {
  return {
    id: "",
    youtubeUrl: "",
    title: { ar: "", en: "" },
    blurb: { ar: "", en: "" },
    featured: false,
  };
}

export function VideosSection({ site, onPatch }: VideosSectionProps) {
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const videos = site.videos ?? [];
  const current = editIndex !== null ? videos[editIndex] : null;
  const open = editIndex !== null && Boolean(current);

  const updateVideos = (next: GangVideo[]) => onPatch({ videos: next });

  const patchVideo = (patch: Partial<GangVideo>) => {
    if (editIndex === null || !current) return;
    const next = videos.map((v, i) => {
      if (i !== editIndex) return v;
      const merged = { ...v, ...patch };
      if ((patch.title || patch.youtubeUrl) && !merged.id.trim()) {
        merged.id = slugFromName(merged.title.en || merged.title.ar || extractYoutubeId(merged.youtubeUrl) || "video");
      }
      return merged;
    });
    updateVideos(next);
  };

  const addVideo = () => {
    const next = [...videos, emptyVideo()];
    updateVideos(next);
    setEditIndex(next.length - 1);
  };

  const removeAt = (index: number) => {
    const item = videos[index];
    if (!item) return;
    const label = item.title.ar || item.title.en || item.id || "هذا الفيديو";
    if (!confirm(`حذف ${label}؟`)) return;
    const next = videos.filter((_, i) => i !== index);
    updateVideos(next);
    if (editIndex === index) setEditIndex(null);
    else if (editIndex !== null && editIndex > index) setEditIndex(editIndex - 1);
  };

  const previewId = current ? extractYoutubeId(current.youtubeUrl) : null;
  const previewEmbed = current ? youtubeEmbedUrl(current.youtubeUrl) : null;

  return (
    <>
      <SectionCard
        title="فيديوهات العصابة"
        subtitle="أضف روابط يوتيوب — تظهر في صفحة الفيديوهات"
        actions={
          <Button type="button" size="sm" className="cms-btn-primary" onClick={addVideo}>
            <Plus className="h-4 w-4" /> فيديو جديد
          </Button>
        }
      >
        {videos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-black/25 px-4 py-10 text-center">
            <p className="text-white/70">ما في فيديوهات بعد</p>
            <Button type="button" className="cms-btn-primary mt-4" onClick={addVideo}>
              <Plus className="h-4 w-4" /> إضافة فيديو
            </Button>
          </div>
        ) : (
          <div className="cms-table-wrap overflow-x-auto rounded-2xl border border-white/10">
            <table className="cms-table w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="w-24">معاينة</th>
                  <th>العنوان</th>
                  <th>الرابط</th>
                  <th>مميز</th>
                  <th className="w-28 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((v, i) => {
                  const thumb = youtubeThumbUrl(v.youtubeUrl);
                  return (
                    <tr
                      key={v.id || i}
                      className={cn("cms-table-row", editIndex === i && "cms-table-row-active")}
                      onClick={() => setEditIndex(i)}
                    >
                      <td>
                        <div className="h-12 w-20 overflow-hidden rounded-lg border border-white/10 bg-black/40">
                          {thumb ? (
                            <img src={thumb} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[9px] text-white/30">
                              —
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <p className="font-semibold text-white">
                          {v.title.ar || v.title.en || "فيديو بدون عنوان"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-white/40" dir="ltr">
                          {v.id || "no-id"}
                        </p>
                      </td>
                      <td>
                        <p className="max-w-[240px] truncate text-[11px] text-white/55" dir="ltr">
                          {v.youtubeUrl || "—"}
                        </p>
                      </td>
                      <td>
                        {v.featured ? (
                          <span className="text-violet-soft">نعم</span>
                        ) : (
                          <span className="text-white/30">لا</span>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center justify-center gap-1">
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
                  );
                })}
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
        <DialogContent className="cms-dialog max-h-[90dvh] overflow-y-auto border-white/12 bg-[oklch(0.14_0.06_305)] text-white sm:max-w-3xl">
          {current ? (
            <>
              <DialogHeader className="text-start">
                <DialogTitle className="font-display text-3xl tracking-[0.06em]">
                  {current.title.ar || current.title.en || "تعديل الفيديو"}
                </DialogTitle>
                <DialogDescription className="text-white/50" dir="ltr">
                  ID · {current.id || "سيتم توليده تلقائيًا"}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 py-2">
                <Field
                  label="رابط يوتيوب"
                  hint="رابط يوتيوب كامل. مهم: خلّي التضمين مسموح من إعدادات يوتيوب عشان يشتغل داخل الموقع."
                >
                  <Input
                    className={adminFieldClass}
                    dir="ltr"
                    value={current.youtubeUrl}
                    onChange={(e) => patchVideo({ youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </Field>

                {previewEmbed && previewId ? (
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                    <div className="aspect-video">
                      <iframe
                        title="preview"
                        src={previewEmbed}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                ) : current.youtubeUrl.trim() ? (
                  <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
                    الرابط مش واضح — تأكد إنه رابط يوتيوب صحيح.
                  </p>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="المعرّف">
                    <Input
                      className={adminFieldClass}
                      value={current.id}
                      onChange={(e) => patchVideo({ id: e.target.value })}
                    />
                  </Field>
                  <Field label="مميز">
                    <label className="flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-black/35 px-3 text-sm text-white/80">
                      <input
                        type="checkbox"
                        checked={!!current.featured}
                        onChange={(e) => patchVideo({ featured: e.target.checked })}
                        className="h-4 w-4 rounded border-white/30"
                      />
                      تشغيله أول ما تفتح الصفحة
                    </label>
                  </Field>
                </div>

                <LocalizedFields
                  label="العنوان"
                  value={current.title}
                  onChange={(title) => patchVideo({ title })}
                />
                <LocalizedFields
                  label="وصف قصير"
                  multiline
                  value={current.blurb}
                  onChange={(blurb) => patchVideo({ blurb })}
                />
              </div>

              <DialogFooter className="gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    if (editIndex !== null) removeAt(editIndex);
                  }}
                >
                  <Trash2 className="h-4 w-4" /> حذف
                </Button>
                <Button type="button" className="cms-btn-primary" onClick={() => setEditIndex(null)}>
                  تم · إغلاق
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
