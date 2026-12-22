"use client";

import { useState } from "react";
import { Upload, Loader2, Trash2 } from "lucide-react";
import type { CoupleInfo, WeddingEditorData } from "@/types/wedding";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface CoupleFamilyTabProps {
  wedding: WeddingEditorData;
  onChange: (updater: (prev: WeddingEditorData) => WeddingEditorData) => void;
}

export function CoupleFamilyTab({ wedding, onChange }: CoupleFamilyTabProps) {
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const c = wedding.coupleInfo;

  function updateCouple<K extends keyof CoupleInfo>(key: K, value: CoupleInfo[K]) {
    onChange((prev) => ({
      ...prev,
      coupleInfo: {
        ...prev.coupleInfo,
        [key]: value,
      },
    }));
  }

  async function handleImageUpload(
    field: "heroImage" | "groomAvatar" | "brideAvatar",
    file: File | undefined
  ) {
    if (!file) return;
    setUploadError("");
    setUploadingField(field);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "couple");

      const res = await fetch("/api/uploads/image", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Không thể tải ảnh lên.");
        return;
      }
      const url = data.files?.[0]?.url;
      if (url) {
        updateCouple(field, url);
      }
    } catch {
      setUploadError("Lỗi kết nối khi tải ảnh lên.");
    } finally {
      setUploadingField(null);
    }
  }

  return (
    <div className="space-y-6">
      {uploadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {uploadError}
        </div>
      )}

      {/* General Wedding Header Info */}
      <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Thông tin bìa thiệp
        </h3>

        <div className="space-y-1.5">
          <Label>Tên thiệp (hiển thị trong Dashboard)</Label>
          <Input
            value={wedding.title}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, title: e.target.value }))
            }
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Tiêu đề lời mời</Label>
            <Input
              value={c.invitationTitle}
              onChange={(e) => updateCouple("invitationTitle", e.target.value)}
              placeholder="Trân Trọng Kính Mời"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Ngày cưới chính (Đếm ngược)</Label>
            <Input
              type="date"
              value={c.weddingDate}
              onChange={(e) => updateCouple("weddingDate", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Câu trích dẫn / Lời ngỏ</Label>
          <Textarea
            rows={2}
            value={c.weddingQuote}
            onChange={(e) => updateCouple("weddingQuote", e.target.value)}
            placeholder="VD: Hạnh phúc không phải là điểm đến, mà là hành trình chúng ta nắm tay nhau đi qua."
          />
        </div>

        <div className="space-y-1.5">
          <Label>Ảnh bìa chính (Hero)</Label>
          <div className="flex items-center gap-3">
            {c.heroImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={c.heroImage}
                alt="Hero"
                className="w-16 h-16 rounded-lg object-cover border border-zinc-200"
              />
            )}
            <label className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer">
              {uploadingField === "heroImage" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              Tải ảnh bìa (tự nén WebP)
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  handleImageUpload("heroImage", e.target.files?.[0])
                }
              />
            </label>
            {c.heroImage && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-600"
                onClick={() => updateCouple("heroImage", "")}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Groom & Family */}
      <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600">
          Chú rể &amp; Gia đình Nhà Trai
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          {c.groomAvatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={c.groomAvatar}
              alt="Chú rể"
              className="w-14 h-14 rounded-full object-cover border border-zinc-200"
            />
          )}
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer">
            {uploadingField === "groomAvatar" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {c.groomAvatar ? "Đổi ảnh Chú rể" : "Ảnh đại diện Chú rể"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleImageUpload("groomAvatar", e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {c.groomAvatar && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => updateCouple("groomAvatar", "")}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa ảnh
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Họ và tên Chú rể</Label>
            <Input
              value={c.groomName}
              onChange={(e) => updateCouple("groomName", e.target.value)}
              placeholder="VD: Nguyễn Minh Khang"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tên gọi ngắn (Bìa)</Label>
            <Input
              value={c.groomShortName}
              onChange={(e) => updateCouple("groomShortName", e.target.value)}
              placeholder="VD: Minh Khang"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Thứ bậc trong gia đình</Label>
          <Input
            value={c.groomRank}
            onChange={(e) => updateCouple("groomRank", e.target.value)}
            placeholder="VD: Trưởng nam, Thứ nam, Út nam"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Giới thiệu ngắn về Chú rể</Label>
          <Textarea
            rows={2}
            value={c.groomBio}
            onChange={(e) => updateCouple("groomBio", e.target.value)}
            placeholder="Viết vài dòng giới thiệu ngắn về chú rể (bỏ trống nếu không muốn hiển thị)"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Bố Chú rể</Label>
            <Input
              value={c.groomFather}
              onChange={(e) => updateCouple("groomFather", e.target.value)}
              placeholder="VD: Ông Nguyễn Văn A"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mẹ Chú rể</Label>
            <Input
              value={c.groomMother}
              onChange={(e) => updateCouple("groomMother", e.target.value)}
              placeholder="VD: Bà Trần Thị B"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Địa chỉ Nhà Trai</Label>
          <Input
            value={c.groomAddress}
            onChange={(e) => updateCouple("groomAddress", e.target.value)}
            placeholder="VD: Quận Cầu Giấy, Hà Nội"
          />
        </div>
      </div>

      {/* Bride & Family */}
      <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-600">
          Cô dâu &amp; Gia đình Nhà Gái
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          {c.brideAvatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={c.brideAvatar}
              alt="Cô dâu"
              className="w-14 h-14 rounded-full object-cover border border-zinc-200"
            />
          )}
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer">
            {uploadingField === "brideAvatar" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {c.brideAvatar ? "Đổi ảnh Cô dâu" : "Ảnh đại diện Cô dâu"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleImageUpload("brideAvatar", e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {c.brideAvatar && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => updateCouple("brideAvatar", "")}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa ảnh
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Họ và tên Cô dâu</Label>
            <Input
              value={c.brideName}
              onChange={(e) => updateCouple("brideName", e.target.value)}
              placeholder="VD: Lê Ngọc Hà"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tên gọi ngắn (Bìa)</Label>
            <Input
              value={c.brideShortName}
              onChange={(e) => updateCouple("brideShortName", e.target.value)}
              placeholder="VD: Ngọc Hà"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Thứ bậc trong gia đình</Label>
          <Input
            value={c.brideRank}
            onChange={(e) => updateCouple("brideRank", e.target.value)}
            placeholder="VD: Trưởng nữ, Thứ nữ, Út nữ"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Giới thiệu ngắn về Cô dâu</Label>
          <Textarea
            rows={2}
            value={c.brideBio}
            onChange={(e) => updateCouple("brideBio", e.target.value)}
            placeholder="Viết vài dòng giới thiệu ngắn về cô dâu (bỏ trống nếu không muốn hiển thị)"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Bố Cô dâu</Label>
            <Input
              value={c.brideFather}
              onChange={(e) => updateCouple("brideFather", e.target.value)}
              placeholder="VD: Ông Lê Hoàng C"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mẹ Cô dâu</Label>
            <Input
              value={c.brideMother}
              onChange={(e) => updateCouple("brideMother", e.target.value)}
              placeholder="VD: Bà Phạm Thu D"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Địa chỉ Nhà Gái</Label>
          <Input
            value={c.brideAddress}
            onChange={(e) => updateCouple("brideAddress", e.target.value)}
            placeholder="VD: Quận Ba Đình, Hà Nội"
          />
        </div>
      </div>
    </div>
  );
}
