import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function SmsMeetingsPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const calls = await prisma.call.findMany({
    where: { clientProfileId: session.clientProfileId },
    orderBy: { scheduledAt: "desc" },
  });

  const now = new Date();
  const upcoming = calls.filter((c) => c.scheduledAt >= now);
  const past = calls.filter((c) => c.scheduledAt < now);

  const bookingUrl = "https://calendar.app.google/FbQgWUjAyyQ5t53b9";

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[9px] tracking-[0.22em] uppercase text-[#b0a89e]">Strategy</p>
          <h1 className="mt-1 text-3xl font-[200] text-[#1A1917] tracking-tight">Strategy Calls</h1>
          <p className="mt-2 text-sm text-[#7a7268] font-[300]">Your monthly strategy sessions.</p>
        </div>
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] uppercase hover:bg-[#2C2520] transition-colors"
        >
          Book a call
        </a>
      </div>

      {upcoming.length > 0 && (
        <div>
          <h2 className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-3">Upcoming</h2>
          <div className="rounded-2xl border border-[#C8B89A]/20 divide-y divide-[#C8B89A]/10">
            {upcoming.map((call) => (
              <div key={call.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#1A1917]">{call.title}</p>
                  <p className="text-xs text-[#7a7268] mt-0.5">
                    Recurs monthly — same day and time
                  </p>
                </div>
                <p className="text-xs text-[#C8B89A] tabular-nums shrink-0">
                  {new Date(call.scheduledAt).toLocaleDateString("en-AU", {
                    weekday: "long", day: "numeric", month: "long",
                  })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <h2 className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-3">Session History</h2>
          <div className="space-y-3">
            {past.map((call) => (
              <div key={call.id} className="rounded-2xl border border-[#EDEBE6]">
                <div className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm text-[#1A1917]">{call.title}</p>
                    <p className="text-xs text-[#7a7268] mt-0.5">
                      {new Date(call.scheduledAt).toLocaleDateString("en-AU", {
                        day: "numeric", month: "long", year: "numeric",
                      })}
                    </p>
                  </div>
                  {call.summaryStatus === "approved" && (
                    <span className="text-[10px] tracking-[0.1em] uppercase text-[#2D6A4F]">Summary available</span>
                  )}
                </div>
                {call.summaryStatus === "approved" && call.summaryContent && (
                  <div className="border-t border-[#EDEBE6] px-5 py-4">
                    <p className="text-xs text-[#7a7268] leading-6 whitespace-pre-wrap">{call.summaryContent}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {calls.length === 0 && (
        <div className="rounded-2xl border border-[#EDEBE6] px-8 py-16 text-center">
          <p className="text-2xl font-[200] text-[#1A1917]">No sessions yet</p>
          <p className="mt-2 text-sm text-[#7a7268]">Book your first strategy call to get started.</p>
          <a
            href={bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block px-6 py-2.5 rounded-2xl bg-[#1A1917] text-[#FAFAF8] text-xs tracking-[0.12em] uppercase hover:bg-[#2C2520] transition-colors"
          >
            Book a call
          </a>
        </div>
      )}
    </div>
  );
}
