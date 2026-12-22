import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isS3Configured, listStoredFiles } from "@/lib/storage";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [
    totalUsers,
    statusGroups,
    suspendedCount,
    viewsAgg,
    storedFiles,
    users,
    weddings,
    templates,
    music,
    wishes,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.wedding.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.wedding.count({ where: { isSuspended: true } }),
    prisma.wedding.aggregate({ _sum: { viewCount: true } }),
    listStoredFiles(),
    prisma.user.findMany({
      include: { _count: { select: { weddings: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.wedding.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        template: { select: { name: true } },
        _count: { select: { guests: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    }),
    prisma.template.findMany({
      include: { _count: { select: { weddings: true } } },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    }),
    prisma.systemMusic.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
    prisma.systemWish.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const weddingsByStatus = { DRAFT: 0, PUBLISHED: 0, ARCHIVED: 0 };
  for (const row of statusGroups) {
    weddingsByStatus[row.status] = row._count._all;
  }

  const totalMediaBytes = storedFiles.reduce((sum, f) => sum + f.sizeBytes, 0);

  return (
    <AdminPortalClient
      currentAdminId={session.user.id}
      initialStats={{
        totalUsers,
        totalWeddings:
          weddingsByStatus.DRAFT +
          weddingsByStatus.PUBLISHED +
          weddingsByStatus.ARCHIVED,
        weddingsByStatus,
        suspendedWeddings: suspendedCount,
        totalViews: viewsAgg._sum.viewCount ?? 0,
        storageMode: isS3Configured() ? "s3" : "local",
        totalMediaFiles: storedFiles.length,
        totalMediaBytes,
      }}
      initialUsers={users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt.toISOString(),
        weddingCount: u._count.weddings,
      }))}
      initialWeddings={weddings.map((w) => ({
        id: w.id,
        title: w.title,
        slug: w.slug,
        status: w.status,
        isSuspended: w.isSuspended,
        suspendedReason: w.suspendedReason,
        viewCount: w.viewCount,
        createdAt: w.createdAt.toISOString(),
        updatedAt: w.updatedAt.toISOString(),
        owner: w.user,
        templateName: w.template.name,
        guestCount: w._count.guests,
      }))}
      initialTemplates={templates.map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
        description: t.description,
        category: t.category,
        thumbnailUrl: t.thumbnailUrl,
        previewUrl: t.previewUrl,
        isActive: t.isActive,
        isPremium: t.isPremium,
        order: t.order,
        usageCount: t._count.weddings,
      }))}
      initialMusic={music.map((m) => ({
        id: m.id,
        title: m.title,
        artist: m.artist,
        url: m.url,
        duration: m.duration,
        category: m.category,
        isActive: m.isActive,
        order: m.order,
      }))}
      initialWishes={wishes.map((w) => ({
        id: w.id,
        content: w.content,
        category: w.category,
        isActive: w.isActive,
        order: w.order,
      }))}
    />
  );
}
