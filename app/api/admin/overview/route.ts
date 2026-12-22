import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth-helpers";
import { isS3Configured, listStoredFiles } from "@/lib/storage";

export async function GET(req: Request) {
  const { error } = await requireAdminSession();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";

  const [
    totalUsers,
    statusGroups,
    suspendedCount,
    viewsAgg,
    storedFiles,
    users,
    weddings,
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
      where: q
        ? {
            OR: [
              { email: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: { _count: { select: { weddings: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.wedding.findMany({
      where: q
        ? {
            OR: [
              { slug: { contains: q, mode: "insensitive" } },
              { title: { contains: q, mode: "insensitive" } },
              { user: { email: { contains: q, mode: "insensitive" } } },
            ],
          }
        : undefined,
      include: {
        user: { select: { id: true, name: true, email: true } },
        template: { select: { name: true } },
        _count: { select: { guests: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    }),
  ]);

  const weddingsByStatus = { DRAFT: 0, PUBLISHED: 0, ARCHIVED: 0 };
  for (const row of statusGroups) {
    weddingsByStatus[row.status] = row._count._all;
  }

  const totalMediaBytes = storedFiles.reduce((acc, f) => acc + f.sizeBytes, 0);

  return NextResponse.json({
    stats: {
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
    },
    users: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
      weddingCount: u._count.weddings,
    })),
    weddings: weddings.map((w) => ({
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
    })),
  });
}
