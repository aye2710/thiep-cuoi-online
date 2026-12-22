import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { GuestsWorkspaceClient } from "@/components/guests/GuestsWorkspaceClient";

export default async function WeddingGuestsPage({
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
      events: {
        orderBy: [{ order: "asc" }, { eventDate: "asc" }],
        select: {
          id: true,
          title: true,
          eventDate: true,
          startTime: true,
          venueName: true,
        },
      },
      guests: {
        orderBy: { createdAt: "desc" },
        include: {
          group: {
            select: {
              id: true,
              name: true,
              visibleEventIds: true,
              visibleBankSides: true,
            },
          },
        },
      },
    },
  });

  if (!wedding) notFound();

  if (wedding.userId !== session.user.id && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <GuestsWorkspaceClient
      wedding={{
        id: wedding.id,
        title: wedding.title,
        slug: wedding.slug,
      }}
      events={wedding.events.map((ev) => ({
        id: ev.id,
        title: ev.title,
        eventDate: ev.eventDate.toISOString().slice(0, 10),
        startTime: ev.startTime,
        venueName: ev.venueName,
      }))}
      initialGuests={wedding.guests.map((g) => ({
        id: g.id,
        weddingId: g.weddingId,
        groupId: g.groupId,
        uniqueCode: g.uniqueCode,
        salutation: g.salutation,
        name: g.name,
        companion: g.companion,
        status: g.status,
        openedAt: g.openedAt ? g.openedAt.toISOString() : null,
        rsvpStatus: g.rsvpStatus,
        attendingCount: g.attendingCount,
        attendingEventIds: g.attendingEventIds,
        note: g.note,
        createdAt: g.createdAt.toISOString(),
        group: g.group,
      }))}
      defaultBaseUrl={
        process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000"
      }
    />
  );
}
