"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  closestCorners,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type {
  GangMember,
  MemberRank,
  OrgSection,
  OrgSectionLayout,
  SiteData,
} from "@/data/site-types";
import { defaultOrgSections, resolveOrgSectionId } from "@/data/site-types";
import {
  AdminSelect,
  Field,
  LocalizedFields,
  SectionCard,
  adminFieldClass,
  slugFromName,
} from "../fields";
import { ImageField } from "../ImageField";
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
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const RANKS: MemberRank[] = [
  "Boss",
  "OG",
  "Shot Caller",
  "Enforcer",
  "Soldier",
  "Prospect",
];
const STATUSES: GangMember["status"][] = ["online", "offline", "live"];

const secKey = (id: string) => `sec:${id}`;
const colKey = (id: string) => `col:${id}`;
const parseSec = (id: UniqueIdentifier) => {
  const value = String(id);
  return value.startsWith("sec:") ? value.slice(4) : null;
};
const parseCol = (id: UniqueIdentifier) => {
  const value = String(id);
  return value.startsWith("col:") ? value.slice(4) : null;
};

type MembersSectionProps = {
  site: SiteData;
  onPatch: (patch: Partial<SiteData>) => void;
};

type BoardMap = Record<string, string[]>;

function emptyMember(sectionId: string, sortOrder: number): GangMember {
  return {
    id: `m-${crypto.randomUUID().slice(0, 8)}`,
    name: "",
    alias: "",
    rank: "Soldier",
    role: { ar: "", en: "" },
    bio: { ar: "", en: "" },
    joined: new Date().getFullYear().toString(),
    status: "offline",
    accent: "#c084fc",
    image: "",
    bgVideo: "/videos/gta-1.mp4",
    stats: { reps: 50, wars: 0, respect: 50 },
    badges: [],
    sectionId,
    sortOrder,
  };
}

function emptySection(sortOrder: number): OrgSection {
  return {
    id: `tier-${crypto.randomUUID().slice(0, 6)}`,
    title: { ar: "قسم جديد", en: "New tier" },
    hint: { ar: "", en: "" },
    sortOrder,
    layout: sortOrder === 0 ? "featured" : "compact",
  };
}

function normalizeSections(list: OrgSection[]): OrgSection[] {
  return list.map((section, index) => ({
    ...section,
    sortOrder: index,
    id:
      section.id.trim() ||
      slugFromName(section.title.en || section.title.ar || `tier-${index + 1}`),
  }));
}

function buildBoard(sections: OrgSection[], members: GangMember[]): BoardMap {
  const board: BoardMap = {};
  for (const section of sections) board[section.id] = [];

  const sorted = [...members].sort((a, b) => {
    const ao = a.sortOrder ?? 9999;
    const bo = b.sortOrder ?? 9999;
    if (ao !== bo) return ao - bo;
    return (a.name || a.id).localeCompare(b.name || b.id);
  });

  for (const member of sorted) {
    if (!member.id?.trim()) continue;
    const target = resolveOrgSectionId(member, sections);
    if (!target || !board[target]) continue;
    board[target].push(member.id);
  }

  return board;
}

function applyBoardToMembers(
  members: GangMember[],
  sections: OrgSection[],
  board: BoardMap,
): GangMember[] {
  const byId = new Map(members.map((m) => [m.id, m]));
  const next: GangMember[] = [];
  const seen = new Set<string>();

  for (const section of sections) {
    const ids = board[section.id] ?? [];
    ids.forEach((id, index) => {
      const member = byId.get(id);
      if (!member || seen.has(id)) return;
      seen.add(id);
      next.push({ ...member, sectionId: section.id, sortOrder: index });
    });
  }

  for (const member of members) {
    if (!member.id || seen.has(member.id)) continue;
    next.push(member);
  }

  return next;
}

/** Fix missing ids + Boss/OG section placement without rewriting stable rows. */
function normalizeMemberPlacement(
  sections: OrgSection[],
  members: GangMember[],
): GangMember[] | null {
  let dirty = false;

  const withSections = members.map((member, index) => {
    const id = member.id?.trim() || `m-${index}-${slugFromName(member.name || "member")}`;
    const sectionId = resolveOrgSectionId({ ...member, id }, sections);
    if (!sectionId) {
      if (member.id === id) return member;
      dirty = true;
      return { ...member, id };
    }
    if (member.id !== id || member.sectionId !== sectionId) {
      dirty = true;
      return { ...member, id, sectionId };
    }
    return member;
  });

  if (!dirty) return null;
  return applyBoardToMembers(withSections, sections, buildBoard(sections, withSections));
}

function boardFingerprint(board: BoardMap, sectionIds: string[]) {
  return sectionIds.map((id) => `${id}:${(board[id] ?? []).join(",")}`).join("|");
}

const boardCollision: CollisionDetection = (args) => {
  const type = args.active.data.current?.type;
  if (type === "section") {
    return closestCenter({
      ...args,
      droppableContainers: args.droppableContainers.filter(
        (container) => container.data.current?.type === "section",
      ),
    });
  }

  const pointer = pointerWithin(args);
  const useful = pointer.filter((hit) => {
    const t = hit.data.droppableContainer.data.current?.type;
    return t === "member" || t === "container";
  });
  if (useful.length > 0) return useful;

  return closestCorners({
    ...args,
    droppableContainers: args.droppableContainers.filter((container) => {
      const t = container.data.current?.type;
      return t === "member" || t === "container";
    }),
  });
};

function findMemberContainer(board: BoardMap, memberId: UniqueIdentifier) {
  const id = String(memberId);
  return Object.keys(board).find((sectionId) => board[sectionId]?.includes(id));
}

export function MembersSection({ site, onPatch }: MembersSectionProps) {
  const [editId, setEditId] = useState<string | null>(null);
  const [openSettings, setOpenSettings] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<{
    type: "section" | "member";
    id: string;
  } | null>(null);
  const [board, setBoard] = useState<BoardMap>({});
  const boardRef = useRef<BoardMap>({});
  const draggingRef = useRef(false);
  const placementSyncRef = useRef<string>("");

  const sections = useMemo(() => {
    const list =
      site.orgSections && site.orgSections.length > 0
        ? [...site.orgSections]
        : defaultOrgSections();
    return normalizeSections(list.sort((a, b) => a.sortOrder - b.sortOrder));
  }, [site.orgSections]);

  const members = site.members;
  const sectionIds = sections.map((s) => s.id);
  const sortableSectionIds = sectionIds.map(secKey);

  const memberById = useMemo(() => {
    const map = new Map<string, GangMember>();
    for (const member of members) {
      if (member.id) map.set(member.id, member);
    }
    return map;
  }, [members]);

  // Keep local board in sync unless mid-drag.
  useEffect(() => {
    if (draggingRef.current) return;
    const ids = sections.map((s) => s.id);
    const next = buildBoard(sections, members);
    const nextFp = boardFingerprint(next, ids);
    const prevFp = boardFingerprint(boardRef.current, ids);
    boardRef.current = next;
    if (nextFp !== prevFp) setBoard(next);
  }, [sections, members]);

  // One-shot persist for Boss/OG placement — guarded so it cannot loop.
  useEffect(() => {
    if (draggingRef.current) return;
    if (sections.length === 0 || members.length === 0) return;
    const fixed = normalizeMemberPlacement(sections, members);
    if (!fixed) return;
    const key = fixed.map((m) => `${m.id}:${m.sectionId}`).join("|");
    const currentKey = members.map((m) => `${m.id}:${m.sectionId}`).join("|");
    if (key === currentKey || key === placementSyncRef.current) return;
    placementSyncRef.current = key;
    onPatch({ members: fixed });
  }, [sections, members, onPatch]);

  const editIndex = editId ? members.findIndex((m) => m.id === editId) : -1;
  const current = editIndex >= 0 ? members[editIndex]! : null;
  const open = Boolean(current);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const updateSections = (next: OrgSection[]) => {
    onPatch({ orgSections: normalizeSections(next) });
  };

  const updateMembers = (next: GangMember[]) => onPatch({ members: next });

  const commitBoard = (nextBoard: BoardMap) => {
    boardRef.current = nextBoard;
    setBoard(nextBoard);
    updateMembers(applyBoardToMembers(members, sections, nextBoard));
  };

  const patchMember = (patch: Partial<GangMember>) => {
    if (!current || editIndex < 0) return;
    const next = members.map((m, i) => {
      if (i !== editIndex) return m;
      const merged = { ...m, ...patch };
      if (patch.name !== undefined && !merged.id.trim()) {
        merged.id = slugFromName(merged.name);
      }
      if (patch.rank !== undefined) {
        const sectionId = resolveOrgSectionId(merged, sections);
        if (sectionId) merged.sectionId = sectionId;
      }
      return merged;
    });
    updateMembers(next);
    if (patch.id && patch.id !== editId) setEditId(patch.id);
  };

  const patchStats = (key: keyof GangMember["stats"], value: number) => {
    if (!current) return;
    patchMember({ stats: { ...current.stats, [key]: value } });
  };

  const addSection = () => {
    const created = emptySection(sections.length);
    updateSections([...sections, created]);
    setOpenSettings(created.id);
  };

  const removeSection = (sectionId: string) => {
    if (sections.length <= 1) {
      alert("لازم يبقى قسم واحد على الأقل");
      return;
    }
    const section = sections.find((s) => s.id === sectionId);
    if (!section) return;
    if (
      !confirm(
        `حذف قسم «${section.title.ar || section.title.en || section.id}»؟\nالأعضاء ينتقلوا لآخر قسم.`,
      )
    ) {
      return;
    }
    const remaining = sections.filter((s) => s.id !== sectionId);
    const fallback = remaining[remaining.length - 1]!.id;
    const nextBoard: BoardMap = {};
    for (const s of remaining) nextBoard[s.id] = [...(board[s.id] ?? [])];
    nextBoard[fallback] = [...(nextBoard[fallback] ?? []), ...(board[sectionId] ?? [])];
    setBoard(nextBoard);
    onPatch({
      orgSections: normalizeSections(remaining),
      members: applyBoardToMembers(members, remaining, nextBoard),
    });
    if (openSettings === sectionId) setOpenSettings(null);
  };

  const patchSection = (sectionId: string, patch: Partial<OrgSection>) => {
    if (patch.id !== undefined) {
      const nextId =
        patch.id.trim() ||
        slugFromName(
          (patch.title?.en || patch.title?.ar ||
            sections.find((s) => s.id === sectionId)?.title.en ||
            sections.find((s) => s.id === sectionId)?.title.ar ||
            sectionId),
        );
      if (nextId !== sectionId && sections.some((s) => s.id === nextId)) {
        alert("معرّف القسم مستخدم");
        return;
      }
      const finalSections = normalizeSections(
        sections.map((section) =>
          section.id === sectionId ? { ...section, ...patch, id: nextId } : section,
        ),
      );
      const nextMembers = members.map((m) =>
        m.sectionId === sectionId ? { ...m, sectionId: nextId } : m,
      );
      onPatch({ orgSections: finalSections, members: nextMembers });
      if (openSettings === sectionId) setOpenSettings(nextId);
      return;
    }

    updateSections(
      sections.map((section) =>
        section.id === sectionId ? { ...section, ...patch } : section,
      ),
    );
  };

  const addMemberTo = (sectionId: string) => {
    const sortOrder = board[sectionId]?.length ?? 0;
    const member = emptyMember(sectionId, sortOrder);
    updateMembers([...members, member]);
    setEditId(member.id);
  };

  const removeMember = (memberId: string) => {
    const item = memberById.get(memberId);
    if (!item) return;
    const label = item.name || item.alias || item.id || "هذا العضو";
    if (!confirm(`حذف ${label}؟`)) return;
    updateMembers(members.filter((m) => m.id !== memberId));
    if (editId === memberId) setEditId(null);
  };

  const addBadge = () => {
    if (!current) return;
    patchMember({ badges: [...current.badges, { ar: "", en: "" }] });
  };

  const patchBadge = (index: number, badge: GangMember["badges"][number]) => {
    if (!current) return;
    patchMember({ badges: current.badges.map((b, i) => (i === index ? badge : b)) });
  };

  const removeBadge = (index: number) => {
    if (!current) return;
    patchMember({ badges: current.badges.filter((_, i) => i !== index) });
  };

  const seedDefaults = () => {
    if (!confirm("إعادة الأقسام الافتراضية (بوس + كو بوس + أعضاء)؟")) return;
    const defaults = defaultOrgSections();
    const fixed =
      normalizeMemberPlacement(defaults, members) ??
      applyBoardToMembers(members, defaults, buildBoard(defaults, members));
    onPatch({ orgSections: defaults, members: fixed });
    setOpenSettings(null);
  };

  const resolveOverContainer = (
    map: BoardMap,
    overId: UniqueIdentifier,
    overType: string | undefined,
  ) => {
    if (overType === "member") return findMemberContainer(map, overId);
    if (overType === "container") return parseCol(overId);
    return findMemberContainer(map, overId) || parseCol(overId);
  };

  const onDragStart = (event: DragStartEvent) => {
    const type = event.active.data.current?.type as "section" | "member" | undefined;
    if (!type) return;
    const rawId =
      type === "section" ? parseSec(event.active.id) : String(event.active.id);
    if (!rawId) return;
    draggingRef.current = true;
    setActiveDrag({ type, id: rawId });
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.data.current?.type !== "member") return;

    const activeId = String(active.id);

    setBoard((prev) => {
      const activeContainer = findMemberContainer(prev, activeId);
      const overContainer = resolveOverContainer(
        prev,
        over.id,
        over.data.current?.type as string | undefined,
      );

      if (!activeContainer || !overContainer || activeContainer === overContainer) {
        return prev;
      }

      const activeItems = [...(prev[activeContainer] ?? [])];
      const overItems = [...(prev[overContainer] ?? [])];
      const activeIndex = activeItems.indexOf(activeId);
      if (activeIndex < 0) return prev;

      let overIndex = overItems.indexOf(String(over.id));
      if (overIndex < 0) overIndex = overItems.length;

      activeItems.splice(activeIndex, 1);
      overItems.splice(overIndex, 0, activeId);

      const next = {
        ...prev,
        [activeContainer]: activeItems,
        [overContainer]: overItems,
      };
      boardRef.current = next;
      return next;
    });
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const activeType = active.data.current?.type as "section" | "member" | undefined;
    setActiveDrag(null);
    draggingRef.current = false;

    if (activeType === "section") {
      if (!over) return;
      const fromId = parseSec(active.id);
      const toId = parseSec(over.id);
      if (!fromId || !toId || fromId === toId) return;
      const oldIndex = sectionIds.indexOf(fromId);
      const newIndex = sectionIds.indexOf(toId);
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
      updateSections(arrayMove(sections, oldIndex, newIndex));
      return;
    }

    if (activeType !== "member") return;

    let next = boardRef.current;
    if (over) {
      const activeId = String(active.id);
      const activeContainer = findMemberContainer(next, activeId);
      const overType = over.data.current?.type as string | undefined;
      const overContainer = resolveOverContainer(next, over.id, overType);

      if (activeContainer && overContainer && activeContainer === overContainer) {
        const items = [...(next[activeContainer] ?? [])];
        const oldIndex = items.indexOf(activeId);
        const newIndex =
          overType === "member" ? items.indexOf(String(over.id)) : items.length - 1;
        if (oldIndex >= 0 && newIndex >= 0 && oldIndex !== newIndex) {
          next = {
            ...next,
            [activeContainer]: arrayMove(items, oldIndex, newIndex),
          };
        }
      }
    }

    commitBoard(next);
  };

  const onDragCancel = () => {
    draggingRef.current = false;
    setActiveDrag(null);
    const reset = buildBoard(sections, members);
    boardRef.current = reset;
    setBoard(reset);
  };

  const activeMember =
    activeDrag?.type === "member" ? memberById.get(activeDrag.id) : null;
  const activeSection =
    activeDrag?.type === "section"
      ? sections.find((s) => s.id === activeDrag.id)
      : null;

  return (
    <>
      <SectionCard
        title="شجرة الأعضاء"
        subtitle="اسحب الأقسام فوق/تحت، واسحب الأعضاء بين الأقسام أو رتّبهم جوّات القسم"
        actions={
          <>
            <Button type="button" size="sm" variant="secondary" onClick={seedDefaults}>
              أقسام افتراضية
            </Button>
            <Button type="button" size="sm" className="cms-btn-primary" onClick={addSection}>
              <Plus className="h-4 w-4" /> قسم
            </Button>
          </>
        }
      >
        <DndContext
          sensors={sensors}
          collisionDetection={boardCollision}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
          onDragCancel={onDragCancel}
        >
          <SortableContext
            items={sortableSectionIds}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {sections.map((section, index) => (
                <SortableSectionCard
                  key={section.id}
                  section={section}
                  index={index}
                  memberIds={board[section.id] ?? []}
                  membersById={memberById}
                  dragType={activeDrag?.type ?? null}
                  settingsOpen={openSettings === section.id}
                  onToggleSettings={() =>
                    setOpenSettings((prev) =>
                      prev === section.id ? null : section.id,
                    )
                  }
                  onPatchSection={(patch) => patchSection(section.id, patch)}
                  onRemoveSection={() => removeSection(section.id)}
                  onAddMember={() => addMemberTo(section.id)}
                  onEditMember={(id) => setEditId(id)}
                  onRemoveMember={removeMember}
                />
              ))}
            </div>
          </SortableContext>

          <DragOverlay dropAnimation={null}>
            {activeSection ? (
              <div className="cms-dnd-section cms-dnd-section-overlay rounded-2xl border border-violet-400/40 bg-[oklch(0.16_0.06_305)] px-4 py-3 shadow-2xl">
                <p className="text-[10px] tracking-[0.16em] text-violet-soft uppercase">
                  قسم #{(sectionIds.indexOf(activeSection.id) + 1) || "—"}
                </p>
                <p className="font-display text-lg tracking-[0.04em] text-white">
                  {activeSection.title.ar ||
                    activeSection.title.en ||
                    activeSection.id}
                </p>
              </div>
            ) : activeMember ? (
              <MemberRowVisual member={activeMember} overlay />
            ) : null}
          </DragOverlay>
        </DndContext>

        <p className="mt-4 text-xs leading-relaxed text-white/45">
          مسكة القسم = ترتيب الشجرة من فوق لتحت. مسكة العضو = مكانه جوّات القسم أو نقله لقسم ثاني.
        </p>
      </SectionCard>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setEditId(null);
        }}
      >
        <DialogContent className="cms-dialog max-h-[90dvh] overflow-y-auto border-white/12 bg-[oklch(0.14_0.06_305)] text-white sm:max-w-3xl">
          {current ? (
            <>
              <DialogHeader className="text-start">
                <DialogTitle className="font-display text-3xl tracking-[0.06em]">
                  {current.name || "تعديل العضو"}
                </DialogTitle>
                <DialogDescription className="text-white/50" dir="ltr">
                  ID · {current.id || "سيتم توليده من الاسم"}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 py-2">
                <div className="grid gap-5 lg:grid-cols-2">
                  <ImageField
                    label="صورة العضو"
                    value={current.image}
                    onChange={(image) => patchMember({ image })}
                    aspect="portrait"
                  />
                  <ImageField
                    label="صورة البث (اختياري)"
                    value={current.liveImage ?? ""}
                    onChange={(liveImage) =>
                      patchMember({ liveImage: liveImage || undefined })
                    }
                    aspect="video"
                    hint="تظهر في قسم الستيرمر"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="المعرّف">
                    <Input
                      className={adminFieldClass}
                      value={current.id}
                      onChange={(e) => patchMember({ id: e.target.value })}
                    />
                  </Field>
                  <Field label="الاسم">
                    <Input
                      className={adminFieldClass}
                      value={current.name}
                      onChange={(e) => patchMember({ name: e.target.value })}
                    />
                  </Field>
                  <Field label="اللقب">
                    <Input
                      className={adminFieldClass}
                      value={current.alias}
                      onChange={(e) => patchMember({ alias: e.target.value })}
                    />
                  </Field>
                  <Field label="الرتبة">
                    <AdminSelect
                      value={current.rank}
                      onChange={(e) =>
                        patchMember({ rank: e.target.value as MemberRank })
                      }
                    >
                      {RANKS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </AdminSelect>
                  </Field>
                  <Field label="القسم" hint="أو اسحبه باليد على اللوحة">
                    <AdminSelect
                      value={current.sectionId || sections[0]?.id || "crew"}
                      onChange={(e) => patchMember({ sectionId: e.target.value })}
                    >
                      {sections.map((section) => (
                        <option key={section.id} value={section.id}>
                          {section.title.ar || section.title.en || section.id}
                        </option>
                      ))}
                    </AdminSelect>
                  </Field>
                  <Field label="الحالة">
                    <AdminSelect
                      value={current.status}
                      onChange={(e) =>
                        patchMember({
                          status: e.target.value as GangMember["status"],
                        })
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </AdminSelect>
                  </Field>
                  <Field label="سنة الانضمام">
                    <Input
                      className={adminFieldClass}
                      value={current.joined}
                      onChange={(e) => patchMember({ joined: e.target.value })}
                    />
                  </Field>
                  <Field label="لون التمييز">
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        className="h-10 w-14 cursor-pointer rounded-xl border border-white/15 bg-transparent p-1"
                        value={current.accent}
                        onChange={(e) => patchMember({ accent: e.target.value })}
                      />
                      <Input
                        className={adminFieldClass}
                        value={current.accent}
                        onChange={(e) => patchMember({ accent: e.target.value })}
                      />
                    </div>
                  </Field>
                  <Field label="رابط البث" hint="يوتيوب / Kick / Twitch / TikTok">
                    <Input
                      className={adminFieldClass}
                      dir="ltr"
                      value={current.streamUrl ?? ""}
                      onChange={(e) =>
                        patchMember({ streamUrl: e.target.value || undefined })
                      }
                      placeholder="https://..."
                    />
                  </Field>
                  <Field label="فيديو خلفية الملف">
                    <Input
                      className={adminFieldClass}
                      dir="ltr"
                      value={current.bgVideo}
                      onChange={(e) => patchMember({ bgVideo: e.target.value })}
                      placeholder="/videos/gta-1.mp4"
                    />
                  </Field>
                </div>

                <LocalizedFields
                  label="الدور"
                  value={current.role}
                  onChange={(role) => patchMember({ role })}
                />
                <LocalizedFields
                  label="السيرة"
                  multiline
                  value={current.bio}
                  onChange={(bio) => patchMember({ bio })}
                />

                <div className="grid gap-4 sm:grid-cols-3">
                  {(["reps", "wars", "respect"] as const).map((key) => (
                    <Field key={key} label={key}>
                      <Input
                        type="number"
                        className={adminFieldClass}
                        value={current.stats[key]}
                        onChange={(e) =>
                          patchStats(key, Number(e.target.value) || 0)
                        }
                      />
                    </Field>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold tracking-wide text-violet-soft">
                      الشارات
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={addBadge}
                    >
                      <Plus className="h-4 w-4" /> شارة
                    </Button>
                  </div>
                  {current.badges.map((badge, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-white/10 bg-black/25 p-3"
                    >
                      <div className="mb-2 flex justify-end">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeBadge(i)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <LocalizedFields
                        label={`شارة ${i + 1}`}
                        value={badge}
                        onChange={(next) => patchBadge(i, next)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter className="gap-2 sm:justify-between">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    if (current.id) removeMember(current.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" /> حذف
                </Button>
                <Button
                  type="button"
                  className="cms-btn-primary"
                  onClick={() => setEditId(null)}
                >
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

type SortableSectionCardProps = {
  section: OrgSection;
  index: number;
  memberIds: string[];
  membersById: Map<string, GangMember>;
  dragType: "section" | "member" | null;
  settingsOpen: boolean;
  onToggleSettings: () => void;
  onPatchSection: (patch: Partial<OrgSection>) => void;
  onRemoveSection: () => void;
  onAddMember: () => void;
  onEditMember: (id: string) => void;
  onRemoveMember: (id: string) => void;
};

function SortableSectionCard({
  section,
  index,
  memberIds,
  membersById,
  dragType,
  settingsOpen,
  onToggleSettings,
  onPatchSection,
  onRemoveSection,
  onAddMember,
  onEditMember,
  onRemoveMember,
}: SortableSectionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: secKey(section.id),
    data: { type: "section", sectionId: section.id },
    disabled: dragType === "member",
  });

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: colKey(section.id),
    data: { type: "container", sectionId: section.id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={cn(
        "cms-dnd-section rounded-2xl border border-white/10 bg-black/30",
        isDragging && "cms-dnd-section-dragging opacity-40",
        isOver && "cms-dnd-section-over",
      )}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-white/8 px-3 py-3 sm:px-4">
        <button
          type="button"
          ref={setActivatorNodeRef}
          className="cms-dnd-handle inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/55 hover:text-white"
          aria-label="سحب القسم"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] tracking-[0.16em] text-violet-soft uppercase">
            #{index + 1} · {section.layout === "featured" ? "قيادة" : "طاقم"}
          </p>
          <h3 className="truncate font-display text-xl tracking-[0.04em] text-white">
            {section.title.ar || section.title.en || section.id}
          </h3>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/60">
          <Users className="h-3.5 w-3.5" />
          {memberIds.length}
        </span>

        <Button type="button" size="sm" variant="secondary" onClick={onToggleSettings}>
          {settingsOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
          إعدادات
        </Button>
        <Button type="button" size="sm" className="cms-btn-primary" onClick={onAddMember}>
          <Plus className="h-4 w-4" /> عضو
        </Button>
      </header>

      {settingsOpen ? (
        <div className="space-y-3 border-b border-white/8 px-3 py-3 sm:px-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="معرّف القسم">
              <Input
                className={adminFieldClass}
                dir="ltr"
                value={section.id}
                onChange={(e) => onPatchSection({ id: e.target.value })}
              />
            </Field>
            <Field label="شكل العرض">
              <AdminSelect
                value={section.layout ?? "compact"}
                onChange={(e) =>
                  onPatchSection({ layout: e.target.value as OrgSectionLayout })
                }
              >
                <option value="featured">كبير / قيادة</option>
                <option value="compact">مضغوط / طاقم</option>
              </AdminSelect>
            </Field>
          </div>
          <LocalizedFields
            label="عنوان القسم"
            value={section.title}
            onChange={(title) => onPatchSection({ title })}
          />
          <LocalizedFields
            label="وصف قصير"
            value={section.hint}
            onChange={(hint) => onPatchSection({ hint })}
          />
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onRemoveSection}
            >
              <Trash2 className="h-4 w-4" /> حذف القسم
            </Button>
          </div>
        </div>
      ) : null}

      <div ref={setDropRef} className="min-h-[4.5rem] space-y-2 p-3 sm:p-4">
        <SortableContext items={memberIds} strategy={verticalListSortingStrategy}>
          {memberIds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-black/20 px-4 py-8 text-center text-sm text-white/40">
              اسحب أعضاء لهون أو أضف عضو جديد
            </div>
          ) : (
            memberIds.map((id) => {
              const member = membersById.get(id);
              if (!member) return null;
              return (
                <SortableMemberRow
                  key={id}
                  member={member}
                  sectionId={section.id}
                  disabled={dragType === "section"}
                  onEdit={() => onEditMember(id)}
                  onRemove={() => onRemoveMember(id)}
                />
              );
            })
          )}
        </SortableContext>
      </div>
    </article>
  );
}

function SortableMemberRow({
  member,
  sectionId,
  disabled,
  onEdit,
  onRemove,
}: {
  member: GangMember;
  sectionId: string;
  disabled?: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: member.id,
    data: { type: "member", sectionId },
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className={cn(isDragging && "opacity-30")}>
      <MemberRowVisual
        member={member}
        handleRef={setActivatorNodeRef}
        handleProps={{ ...attributes, ...listeners }}
        onEdit={onEdit}
        onRemove={onRemove}
      />
    </div>
  );
}

function MemberRowVisual({
  member,
  handleRef,
  handleProps,
  onEdit,
  onRemove,
  overlay,
}: {
  member: GangMember;
  handleRef?: (node: HTMLElement | null) => void;
  handleProps?: Record<string, unknown>;
  onEdit?: () => void;
  onRemove?: () => void;
  overlay?: boolean;
}) {
  return (
    <div
      className={cn(
        "cms-dnd-member flex items-center gap-3 rounded-xl border border-white/10 bg-[oklch(0.15_0.05_305)] px-2.5 py-2",
        overlay && "cms-dnd-member-overlay shadow-2xl ring-1 ring-violet-400/40",
      )}
    >
      <button
        type="button"
        ref={handleRef}
        className="cms-dnd-handle inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/45 hover:bg-white/5 hover:text-white"
        aria-label="سحب العضو"
        {...handleProps}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/10 bg-black/40">
        {member.image ? (
          <img src={member.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-[9px] text-white/30">
            —
          </div>
        )}
      </div>

      <button type="button" className="min-w-0 flex-1 text-start" onClick={onEdit}>
        <p className="truncate font-semibold text-white">
          {member.name || "عضو بدون اسم"}
        </p>
        <p className="truncate text-[11px] text-white/40">
          {member.alias || "—"} · {member.rank}
        </p>
      </button>

      <span
        className="hidden rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] text-white sm:inline"
        style={{ background: member.accent || "#7c3aed" }}
      >
        {member.rank}
      </span>

      <span
        className={cn(
          "rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em]",
          member.status === "live" && "bg-red-500/25 text-red-100",
          member.status === "online" && "bg-emerald-500/25 text-emerald-100",
          member.status === "offline" && "bg-zinc-600/40 text-zinc-200",
        )}
      >
        {member.status}
      </span>

      {!overlay ? (
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-white/70 hover:text-white"
            onClick={onEdit}
            aria-label="تعديل"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-red-300/80 hover:text-red-200"
            onClick={onRemove}
            aria-label="حذف"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
