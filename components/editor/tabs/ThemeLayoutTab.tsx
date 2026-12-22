"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Check, Sparkles, MailOpen } from "lucide-react";
import type {
  SectionConfig,
  TemplateDTO,
  ThemePalette,
  WeddingEditorData,
} from "@/types/wedding";
import {
  BACKGROUND_EFFECT_OPTIONS,
  FONT_PAIR_OPTIONS,
  PALETTE_PRESETS,
  SCROLL_EFFECT_OPTIONS,
} from "@/components/templates/registry";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface ThemeLayoutTabProps {
  wedding: WeddingEditorData;
  templates: TemplateDTO[];
  onChange: (updater: (prev: WeddingEditorData) => WeddingEditorData) => void;
}

function SortableSectionRow({
  section,
  onToggle,
}: {
  section: SectionConfig;
  onToggle: (enabled: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between gap-3 rounded-xl border bg-white px-3 py-2.5 ${
        isDragging ? "shadow-md border-rose-400 z-10" : "border-zinc-200"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          className="cursor-grab active:cursor-grabbing text-zinc-400 hover:text-zinc-700 touch-none"
          {...attributes}
          {...listeners}
          title="Kéo để thay đổi thứ tự"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <span
          className={`text-xs font-medium truncate ${
            section.enabled ? "text-zinc-900" : "text-zinc-400 line-through"
          }`}
        >
          {section.label}
        </span>
      </div>
      <Switch checked={section.enabled} onCheckedChange={onToggle} />
    </div>
  );
}

export function ThemeLayoutTab({
  wedding,
  templates,
  onChange,
}: ThemeLayoutTabProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleSelectTemplate(tpl: TemplateDTO) {
    onChange((prev) => ({
      ...prev,
      templateId: tpl.id,
      templateSlug: tpl.slug,
      themeConfig: {
        ...prev.themeConfig,
        palette: { ...tpl.defaultTheme.palette },
        fontPair: tpl.defaultTheme.fontPair,
        backgroundEffect: tpl.defaultTheme.backgroundEffect,
        scrollEffect: tpl.defaultTheme.scrollEffect,
      },
    }));
  }

  function handlePaletteChange(key: keyof ThemePalette, value: string) {
    onChange((prev) => ({
      ...prev,
      themeConfig: {
        ...prev.themeConfig,
        palette: {
          ...prev.themeConfig.palette,
          [key]: value,
        },
      },
    }));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    onChange((prev) => {
      const oldIndex = prev.themeConfig.sections.findIndex(
        (s) => s.id === active.id
      );
      const newIndex = prev.themeConfig.sections.findIndex(
        (s) => s.id === over.id
      );
      if (oldIndex === -1 || newIndex === -1) return prev;
      return {
        ...prev,
        themeConfig: {
          ...prev.themeConfig,
          sections: arrayMove(prev.themeConfig.sections, oldIndex, newIndex),
        },
      };
    });
  }

  return (
    <div className="space-y-6">
      {/* 1. Template Picker */}
      <div>
        <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          1. Chọn mẫu giao diện (Đổi mẫu không mất dữ liệu)
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2.5">
          {templates.map((tpl) => {
            const active = wedding.templateId === tpl.id;
            const palette = tpl.defaultTheme.palette;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                className={`relative rounded-xl border p-3 text-left transition cursor-pointer ${
                  active
                    ? "border-rose-600 ring-2 ring-rose-600/20 bg-rose-50/40"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
              >
                {active && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
                <div
                  className="h-14 rounded-lg border mb-2.5 flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: palette.background,
                    borderColor: palette.accent,
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: palette.primary }}
                  />
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: palette.secondary }}
                  />
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: palette.accent }}
                  />
                </div>
                <p className="text-xs font-semibold text-zinc-900">{tpl.name}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2">
                  {tpl.category || "Mẫu chuẩn"}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Palette Presets & Custom Colors */}
      <div className="space-y-3 pt-4 border-t border-zinc-100">
        <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          2. Bảng màu sắc
        </Label>
        <div className="flex flex-wrap gap-2">
          {PALETTE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  themeConfig: {
                    ...prev.themeConfig,
                    palette: { ...preset.palette },
                  },
                }))
              }
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs hover:border-rose-400 transition cursor-pointer"
            >
              <span className="flex -space-x-1">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white"
                  style={{ backgroundColor: preset.palette.primary }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white"
                  style={{ backgroundColor: preset.palette.accent }}
                />
              </span>
              <span className="text-zinc-700">{preset.name}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-1">
          {(
            [
              { key: "primary", label: "Màu chính" },
              { key: "secondary", label: "Màu phụ" },
              { key: "accent", label: "Viền & nhấn" },
              { key: "background", label: "Màu nền" },
              { key: "surface", label: "Nền thẻ" },
              { key: "text", label: "Màu chữ" },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs cursor-pointer"
            >
              <input
                type="color"
                value={wedding.themeConfig.palette[item.key]}
                onChange={(e) => handlePaletteChange(item.key, e.target.value)}
                className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
              />
              <span className="text-zinc-700 truncate">{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 3. Font Pair */}
      <div className="space-y-2.5 pt-4 border-t border-zinc-100">
        <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          3. Cặp Font chữ
        </Label>
        <div className="grid grid-cols-1 gap-2">
          {FONT_PAIR_OPTIONS.map((font) => {
            const active = wedding.themeConfig.fontPair === font.id;
            return (
              <button
                key={font.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    themeConfig: { ...prev.themeConfig, fontPair: font.id },
                  }))
                }
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
                  active
                    ? "border-rose-600 bg-rose-50/50"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-zinc-900">
                    {font.name}
                  </p>
                  <p className="text-[11px] text-zinc-500">{font.description}</p>
                </div>
                <span
                  className="text-lg text-zinc-800"
                  style={{ fontFamily: font.headingFont }}
                >
                  Aa Bb
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Background Effects & Envelope Cover */}
      <div className="space-y-4 pt-4 border-t border-zinc-100">
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            4. Hiệu ứng nền
          </Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
            {BACKGROUND_EFFECT_OPTIONS.map((opt) => {
              const active = wedding.themeConfig.backgroundEffect === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      themeConfig: {
                        ...prev.themeConfig,
                        backgroundEffect: opt.id,
                      },
                    }))
                  }
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border-rose-600 bg-rose-50 text-rose-700"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                  }`}
                >
                  {opt.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Hiệu ứng chuyển động khi cuộn trang
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            {SCROLL_EFFECT_OPTIONS.map((opt) => {
              const active =
                (wedding.themeConfig.scrollEffect ?? "flip-page") === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      themeConfig: {
                        ...prev.themeConfig,
                        scrollEffect: opt.id,
                      },
                    }))
                  }
                  className={`rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                    active
                      ? "border-rose-600 bg-rose-50 text-rose-800"
                      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                  }`}
                >
                  <p className="text-xs font-semibold">{opt.name}</p>
                  <p className="text-[10px] opacity-75 mt-0.5">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-3.5">
          <div className="flex items-start gap-2.5 pr-3">
            <MailOpen className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-zinc-900">
                Màn hình mở phong bì (Envelope Cover)
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Khuyên bật: giúp lấy thao tác chạm tay để phát nhạc nền mượt trên Safari iOS &amp; Zalo.
              </p>
            </div>
          </div>
          <Switch
            checked={wedding.envelopeEnabled}
            onCheckedChange={(checked) =>
              onChange((prev) => ({ ...prev, envelopeEnabled: checked }))
            }
          />
        </div>
      </div>

      {/* 5. Sortable Sections */}
      <div className="space-y-2.5 pt-4 border-t border-zinc-100">
        <Label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          5. Sắp xếp &amp; Ẩn/Hiện các mục (Kéo thả)
        </Label>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={wedding.themeConfig.sections.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2">
              {wedding.themeConfig.sections.map((section) => (
                <SortableSectionRow
                  key={section.id}
                  section={section}
                  onToggle={(enabled) =>
                    onChange((prev) => ({
                      ...prev,
                      themeConfig: {
                        ...prev.themeConfig,
                        sections: prev.themeConfig.sections.map((s) =>
                          s.id === section.id ? { ...s, enabled } : s
                        ),
                      },
                    }))
                  }
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
