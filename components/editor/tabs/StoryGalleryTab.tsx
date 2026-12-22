"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  Upload,
  Trash2,
  Edit3,
  GripVertical,
  Loader2,
  BookHeart,
  Images,
} from "lucide-react";
import type {
  GalleryImageDTO,
  LoveStoryDTO,
  WeddingEditorData,
} from "@/types/wedding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface StoryGalleryTabProps {
  wedding: WeddingEditorData;
  onChange: (updater: (prev: WeddingEditorData) => WeddingEditorData) => void;
}

function SortableStoryCard({
  story,
  onEdit,
  onDelete,
}: {
  story: LoveStoryDTO;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: story.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-start gap-2.5 rounded-xl border bg-white p-3 ${
        isDragging ? "shadow-md border-rose-400 z-10" : "border-zinc-200"
      }`}
    >
      <button
        type="button"
        className="mt-1 cursor-grab active:cursor-grabbing text-zinc-400 hover:text-zinc-700 touch-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {story.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={story.imageUrl}
          alt={story.title}
          className="w-12 h-12 rounded-lg object-cover border border-zinc-200 shrink-0"
        />
      )}

      <div className="flex-1 min-w-0">
        <span className="text-[11px] font-semibold text-rose-600">
          {story.dateLabel}
        </span>
        <p className="text-xs font-semibold text-zinc-900 truncate">
          {story.title}
        </p>
        {story.description && (
          <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">
            {story.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onEdit}
        >
          <Edit3 className="w-3.5 h-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-red-600 hover:bg-red-50"
          onClick={onDelete}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

function SortableGalleryTile({
  image,
  onCaptionSave,
  onDelete,
}: {
  image: GalleryImageDTO;
  onCaptionSave: (caption: string) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: image.id });
  const [caption, setCaption] = useState(image.caption || "");

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-xl border bg-white overflow-hidden flex flex-col ${
        isDragging ? "shadow-lg border-rose-500 z-10" : "border-zinc-200"
      }`}
    >
      <div className="relative aspect-square bg-zinc-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.thumbnailUrl || image.url}
          alt={caption || "Ảnh cưới"}
          className="w-full h-full object-cover"
        />
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="absolute top-1.5 left-1.5 rounded-md bg-black/55 p-1 text-white cursor-grab active:cursor-grabbing touch-none"
          title="Kéo để sắp xếp"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="absolute top-1.5 right-1.5 rounded-md bg-red-600/85 p-1 text-white hover:bg-red-700 cursor-pointer"
          title="Xóa ảnh"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="p-2">
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          onBlur={() => {
            if (caption !== (image.caption || "")) {
              onCaptionSave(caption);
            }
          }}
          placeholder="Chú thích ảnh..."
          className="w-full text-[11px] text-zinc-700 placeholder:text-zinc-400 focus:outline-none"
        />
      </div>
    </div>
  );
}

export function StoryGalleryTab({ wedding, onChange }: StoryGalleryTabProps) {
  const [subTab, setSubTab] = useState<"stories" | "gallery">("stories");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // Story form state
  const [storyFormOpen, setStoryFormOpen] = useState(false);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [dateLabel, setDateLabel] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [storyImageUrl, setStoryImageUrl] = useState("");
  const [storyUploading, setStoryUploading] = useState(false);
  const [storySaving, setStorySaving] = useState(false);

  // Gallery upload state
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [error, setError] = useState("");

  function openNewStory() {
    setEditingStoryId(null);
    setDateLabel("");
    setTitle("");
    setDescription("");
    setStoryImageUrl("");
    setStoryFormOpen(true);
  }

  function openEditStory(st: LoveStoryDTO) {
    setEditingStoryId(st.id);
    setDateLabel(st.dateLabel);
    setTitle(st.title);
    setDescription(st.description || "");
    setStoryImageUrl(st.imageUrl || "");
    setStoryFormOpen(true);
  }

  async function handleStoryImageUpload(file: File | undefined) {
    if (!file) return;
    setStoryUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "stories");
      const res = await fetch("/api/uploads/image", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Tải ảnh thất bại.");
        return;
      }
      if (data.files?.[0]?.url) setStoryImageUrl(data.files[0].url);
    } finally {
      setStoryUploading(false);
    }
  }

  async function handleSaveStory(e: React.FormEvent) {
    e.preventDefault();
    setStorySaving(true);
    setError("");
    try {
      const url = editingStoryId
        ? `/api/weddings/${wedding.id}/stories/${editingStoryId}`
        : `/api/weddings/${wedding.id}/stories`;
      const res = await fetch(url, {
        method: editingStoryId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateLabel,
          title,
          description: description || null,
          imageUrl: storyImageUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu mốc thời gian.");
        return;
      }
      const saved: LoveStoryDTO = data.story;
      onChange((prev) => ({
        ...prev,
        loveStories: editingStoryId
          ? prev.loveStories.map((s) => (s.id === saved.id ? saved : s))
          : [...prev.loveStories, saved],
      }));
      setStoryFormOpen(false);
    } finally {
      setStorySaving(false);
    }
  }

  async function handleDeleteStory(storyId: string) {
    if (!window.confirm("Xóa mốc câu chuyện này?")) return;
    const res = await fetch(`/api/weddings/${wedding.id}/stories/${storyId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onChange((prev) => ({
        ...prev,
        loveStories: prev.loveStories.filter((s) => s.id !== storyId),
      }));
    }
  }

  async function handleStoryDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = wedding.loveStories.findIndex((s) => s.id === active.id);
    const newIndex = wedding.loveStories.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(wedding.loveStories, oldIndex, newIndex);
    onChange((prev) => ({ ...prev, loveStories: reordered }));

    await fetch(`/api/weddings/${wedding.id}/stories/reorder`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
    });
  }

  async function handleMultiUploadGallery(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setGalleryUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("folder", "gallery");
      Array.from(fileList).forEach((file) => form.append("files", file));

      const uploadRes = await fetch("/api/uploads/image", {
        method: "POST",
        body: form,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        setError(uploadData.error || "Tải ảnh thất bại.");
        return;
      }

      const saveRes = await fetch(`/api/weddings/${wedding.id}/gallery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: uploadData.files.map(
            (f: { url: string; thumbnailUrl: string }) => ({
              url: f.url,
              thumbnailUrl: f.thumbnailUrl,
            })
          ),
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        setError(saveData.error || "Không thể lưu ảnh vào album.");
        return;
      }

      onChange((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...saveData.images],
      }));
    } catch {
      setError("Có lỗi xảy ra khi tải ảnh lên.");
    } finally {
      setGalleryUploading(false);
    }
  }

  async function handleCaptionSave(imageId: string, caption: string) {
    const res = await fetch(`/api/weddings/${wedding.id}/gallery/${imageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption }),
    });
    if (res.ok) {
      onChange((prev) => ({
        ...prev,
        galleryImages: prev.galleryImages.map((img) =>
          img.id === imageId ? { ...img, caption } : img
        ),
      }));
    }
  }

  async function handleDeleteGalleryImage(imageId: string) {
    const res = await fetch(`/api/weddings/${wedding.id}/gallery/${imageId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onChange((prev) => ({
        ...prev,
        galleryImages: prev.galleryImages.filter((img) => img.id !== imageId),
      }));
    }
  }

  async function handleGalleryDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = wedding.galleryImages.findIndex((i) => i.id === active.id);
    const newIndex = wedding.galleryImages.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(wedding.galleryImages, oldIndex, newIndex);
    onChange((prev) => ({ ...prev, galleryImages: reordered }));

    await fetch(`/api/weddings/${wedding.id}/gallery/reorder`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((i) => i.id) }),
    });
  }

  return (
    <div className="space-y-4">
      {/* Sub-tab switch */}
      <div className="grid grid-cols-2 rounded-xl bg-zinc-100 p-1">
        <button
          type="button"
          onClick={() => setSubTab("stories")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
            subTab === "stories"
              ? "bg-white text-zinc-900 shadow-xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <BookHeart className="w-3.5 h-3.5" />
          Câu chuyện ({wedding.loveStories.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab("gallery")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
            subTab === "gallery"
              ? "bg-white text-zinc-900 shadow-xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Images className="w-3.5 h-3.5" />
          Album ảnh ({wedding.galleryImages.length})
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {subTab === "stories" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-500">
              Kéo thả các mốc để thay đổi thứ tự hiển thị trên thiệp.
            </p>
            {!storyFormOpen && (
              <Button size="sm" onClick={openNewStory}>
                <Plus className="w-3.5 h-3.5" />
                Thêm mốc
              </Button>
            )}
          </div>

          {storyFormOpen && (
            <form
              onSubmit={handleSaveStory}
              className="rounded-xl border border-rose-200 bg-rose-50/30 p-4 space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Mốc thời gian *</Label>
                  <Input
                    required
                    placeholder="VD: Tháng 05/2021"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tiêu đề *</Label>
                  <Input
                    required
                    placeholder="VD: Lần đầu gặp gỡ"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Nội dung câu chuyện</Label>
                <Textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Kể lại kỷ niệm đáng nhớ của hai bạn..."
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {storyImageUrl && (
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={storyImageUrl}
                      alt="Story"
                      className="w-14 h-14 rounded-lg object-cover border border-zinc-200"
                    />
                  </div>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer">
                  {storyUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {storyImageUrl ? "Đổi ảnh minh họa" : "Ảnh minh họa (WebP)"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleStoryImageUpload(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                {storyImageUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => setStoryImageUrl("")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa ảnh
                  </Button>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStoryFormOpen(false)}
                >
                  Hủy
                </Button>
                <Button type="submit" size="sm" disabled={storySaving}>
                  {storySaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingStoryId ? "Cập nhật" : "Thêm mốc"}
                </Button>
              </div>
            </form>
          )}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleStoryDragEnd}
          >
            <SortableContext
              items={wedding.loveStories.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {wedding.loveStories.map((st) => (
                  <SortableStoryCard
                    key={st.id}
                    story={st}
                    onEdit={() => openEditStory(st)}
                    onDelete={() => handleDeleteStory(st.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      ) : (
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-white p-6 text-center hover:border-rose-400 transition cursor-pointer">
            {galleryUploading ? (
              <Loader2 className="w-6 h-6 animate-spin text-rose-600 mb-2" />
            ) : (
              <Upload className="w-6 h-6 text-rose-500 mb-2" />
            )}
            <p className="text-xs font-semibold text-zinc-900">
              {galleryUploading
                ? "Đang nén WebP & tải ảnh lên..."
                : "Chọn nhiều ảnh cưới để tải lên"}
            </p>
            <p className="text-[11px] text-zinc-500 mt-1">
              Tự động nén WebP siêu nhẹ qua Sharp &amp; tạo thumbnail. Kéo thả ảnh để sắp xếp.
            </p>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={galleryUploading}
              className="hidden"
              onChange={(e) => handleMultiUploadGallery(e.target.files)}
            />
          </label>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleGalleryDragEnd}
          >
            <SortableContext
              items={wedding.galleryImages.map((img) => img.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {wedding.galleryImages.map((img) => (
                  <SortableGalleryTile
                    key={img.id}
                    image={img}
                    onCaptionSave={(caption) => handleCaptionSave(img.id, caption)}
                    onDelete={() => handleDeleteGalleryImage(img.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}
