import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { WeekCalendar, type CalendarCall, type ClientOption } from "@/components/founder/WeekCalendar";

function getWeekRange(weekOffset: number): { start: Date; end: Date } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7) + weekOffset * 7);
  monday.setHours(0, 0, 0, 0);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return { start: monday, end: sunday };
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  await requireAuth("founder");

  const params = await searchParams;
  const weekOffset = parseInt(params.week ?? "0", 10) || 0;
  const { start, end } = getWeekRange(weekOffset);

  const [calls, clients] = await Promise.all([
    prisma.call.findMany({
      where: { scheduledAt: { gte: start, lte: end } },
      include: { clientProfile: { select: { businessName: true, founderName: true } } },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.clientProfile.findMany({
      where: { isActive: true },
      select: { id: true, founderName: true, businessName: true },
      orderBy: { founderName: "asc" },
    }),
  ]);

  const calendarCalls: CalendarCall[] = calls.map((c) => ({
    id: c.id,
    title: c.title,
    scheduledAt: c.scheduledAt.toISOString(),
    clientProfileId: c.clientProfileId,
    clientName: c.clientProfile.founderName ?? "",
    businessName: c.clientProfile.businessName ?? "",
    completedAt: c.completedAt?.toISOString() ?? null,
  }));

  const clientOptions = clients.map((c) => ({
    id: c.id,
    name: c.founderName ?? c.businessName ?? "Unknown",
    businessName: c.businessName ?? "",
  }));

  const now = new Date();
  const dateLabel = now
    .toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" })
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between border-b border-[#EDEBE6] pb-6">
        <div>
          <p className="text-[9px] tracking-[0.22em] text-[#7a7268] mb-1">{dateLabel}</p>
          <h1 className="text-5xl font-[300] text-[#1A1917]">Calendar</h1>
        </div>
      </div>

      <WeekCalendar calls={calendarCalls} weekOffset={weekOffset} clients={clientOptions} />
    </div>
  );
}
