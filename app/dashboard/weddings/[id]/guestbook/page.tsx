import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { GuestbookManagerClient } from "@/components/guestbook/GuestbookManagerClient";

export default async function WeddingGuestbookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  const wedding = await prisma.wedding.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      title: true,
      slug: true,
      guestbookModeration: true,
      guestbookEntries: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          weddingId: true,
          guestName: true,
          message: true,
          status: true,
          createdAt: true,
        },
      },
    },
  });

  if (!wedding) notFound();

  if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <GuestbookManagerClient
      wedding={{
        id: wedding.id,
        title: wedding.title,
        slug: wedding.slug,
        guestbookModeration: wedding.guestbookModeration,
      }}
      initialEntries={wedding.guestbookEntries.map((e) => ({
        ...e,
        createdAt: e.createdAt.toISOString(),
      }))}
    />
  );
}
