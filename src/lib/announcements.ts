import { prisma } from "@/lib/db";

// Announcements a client should currently see (not cleared by them yet).
export async function getClientAnnouncements(clientProfileId: string, pkg: string | null, currentMonth: number | null) {
  const social = pkg === "sms" || pkg === "social";
  const audiences = ["all", social ? "social" : "consulting", pkg ?? "consulting", currentMonth === 1 ? "onboarding" : "active"];
  const dismissed = await prisma.announcementDismissal.findMany({ where: { clientProfileId }, select: { announcementId: true } }).catch(() => []);
  const rows = await prisma.announcement.findMany({
    where: { audience: { in: audiences }, id: { notIn: dismissed.map((d) => d.announcementId) } },
    orderBy: { publishedAt: "desc" },
    take: 5,
  });
  return rows.map((a) => ({ id: a.id, title: a.title, body: a.body, publishedAt: a.publishedAt.toISOString() }));
}
