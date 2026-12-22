import type { StoredFileItem } from "@/lib/storage";

export interface AdminStatsDTO {
  totalUsers: number;
  totalWeddings: number;
  weddingsByStatus: {
    DRAFT: number;
    PUBLISHED: number;
    ARCHIVED: number;
  };
  suspendedWeddings: number;
  totalViews: number;
  storageMode: "s3" | "local";
  totalMediaFiles: number;
  totalMediaBytes: number;
}

export interface AdminUserRow {
  id: string;
  name: string | null;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  weddingCount: number;
}

export interface AdminWeddingRow {
  id: string;
  title: string;
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isSuspended: boolean;
  suspendedReason: string | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  owner: {
    id: string;
    name: string | null;
    email: string;
  };
  templateName: string;
  guestCount: number;
}

export interface AdminTemplateRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string | null;
  thumbnailUrl: string | null;
  previewUrl: string | null;
  isActive: boolean;
  isPremium: boolean;
  order: number;
  usageCount: number;
}

export interface AdminMusicRow {
  id: string;
  title: string;
  artist: string | null;
  url: string;
  duration: number | null;
  category: string | null;
  isActive: boolean;
  order: number;
}

export interface AdminWishRow {
  id: string;
  content: string;
  category: string | null;
  isActive: boolean;
  order: number;
}

export interface AdminOrphanReport {
  storageMode: "s3" | "local";
  totalFiles: number;
  totalBytes: number;
  referencedCount: number;
  orphanCount: number;
  orphanBytes: number;
  orphans: StoredFileItem[];
}
