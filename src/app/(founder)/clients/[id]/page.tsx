import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PhaseControls } from "@/components/founder/PhaseControls";
import { OnboardingTab } from "@/components/founder/OnboardingTab";
import { ClientProfileTabs } from "@/components/founder/ClientProfileTabs";
import { SendInviteButton } from "@/components/founder/SendInviteButton";
import { FeatureToggles } from "@/components/founder/FeatureToggles";
import { ClientActivityTab } from "@/components/founder/ClientActivityTab";
import { ClientCallsSection } from "@/components/founder/ClientCallsSection";
import { MonthlySnapshot } from "@/components/founder/MonthlySnapshot";
import { QuickAddTaskButton } from "@/components/founder/QuickAddTaskButton";
import { computeHealthScore } from "@/lib/health-score";
import Link from "next/link";
import { DeleteClientButton, CancelClientButton } from "@/components/founder/DeleteClientButton";
import { ClientDataTab } from "@/components/founder/ClientDataTab";
import { getStepLabels } from "@/lib/content";
import { syncOnboardingSteps } from "@/lib/onboarding";
import { makeIntakeToken } from "@/lib/intakeToken";
import { ClientCredentials } from "@/components/founder/ClientCredentials";

export default async function ClientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth("founder");
  const { id } = await params;

  const [client, socialPlans, smsProfile] = await Promise.all([
    prisma.clientProfile.findUnique({
      where: { id },
      include: {
        tasks: { orderBy: { createdAt: "desc" } },
        goals: { include: { progressNotes: { orderBy: { createdAt: "desc" }, take: 1 } } },
        checkIns: { orderBy: { createdAt: "desc" }, take: 5 },
        calls: { orderBy: { scheduledAt: "desc" }, take: 20 },
        deliverables: { orderBy: { deliveredAt: "desc" } },
        businessContext_: true,
        socialMediaIntake: true,
        onboardingSteps: { orderBy: { step: "asc" } },
        wins: { orderBy: { celebratedAt: "desc" }, take: 20 },
        messages: { orderBy: { createdAt: "desc" }, take: 20 },
        credentials: { orderBy: { createdAt: "asc" } },
      },
    }),
    prisma.socialPlan.findMany({
      where: { clientProfileId: id, status: "published" },
      orderBy: [{ year: "desc" }, { monthNumber: "desc" }],
      select: {
        id: true, monthNumber: true, year: true,
        storyOutlines: true, businessAudit: true, socialAudit: true,
        competitorAudit: true, analyticReport: true, contentPillars: true,
      },
    }),
    prisma.smsClientProfile.findUnique({
      where: { clientProfileId: id },
      select: {
        igHandle: true,
        instagramConnection: { select: { igUsername: true, connected: true, lastSyncAt: true } },
        accountInsights: { orderBy: { date: "desc" }, take: 60 },
      },
    }),
  ]);

  if (!client) notFound();
  const activity = await prisma.activityLog.findMany({ where: { clientProfileId: id }, orderBy: { createdAt: "desc" }, take: 200 }).catch(() => []);
  const myNotes = await prisma.clientNote.findMany({ where: { clientProfileId: id }, orderBy: { createdAt: "desc" }, take: 50 }).catch(() => []);
  if (await syncOnboardingSteps(id).catch(() => false)) {
    client.onboardingSteps = await prisma.onboardingStep.findMany({ where: { clientProfileId: id }, orderBy: { step: "asc" } });
  }

  const openTasks = client.tasks.filter((t) => !t.completed);
  const intake = client.businessContext_ ?? null;

  const health = computeHealthScore({
    checkIns: client.checkIns.map((c) => ({ createdAt: new Date(c.createdAt) })),
    goals: client.goals.map((g) => ({ progressPercent: g.progressPercent, status: g.status })),
    tasks: client.tasks.map((t) => ({ completed: t.completed, assignedTo: t.assignedTo, createdAt: new Date(t.createdAt) })),
    messages: client.messages.map((m) => ({ createdAt: new Date(m.createdAt) })),
    wins: client.wins.map((w) => ({ createdAt: new Date(w.createdAt) })),
    startDate: new Date(client.startDate),
  });

  const profileContent = (
    <div className="grid grid-cols-3 gap-6">
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-4">My notes (private)</h3>
          {myNotes.length === 0 ? (
            <p className="text-xs text-[#b0a89e]">No notes yet. Add them from the Check-ins screen.</p>
          ) : (
            <div className="space-y-3">
              {myNotes.map((n) => (
                <div key={n.id} className="text-sm text-[#1A1917] whitespace-pre-wrap">
                  {n.body}
                  <span className="block text-[10px] text-[#b0a89e]">{new Date(n.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-4">Contact</h3>
          <div className="space-y-3">
            {[
              { label: "Email", value: client.email },
              { label: "Phone", value: client.phone || "" },
              { label: "Address", value: client.address || "" },
              { label: "Website", value: client.website || "" },
              {
                label: "Birthday",
                value: client.birthday
                  ? new Date(client.birthday).toLocaleDateString("en-AU", { day: "numeric", month: "long" })
                  : "-",
              },
              {
                label: "Start date",
                value: new Date(client.startDate).toLocaleDateString("en-AU", {
                  day: "numeric", month: "long", year: "numeric",
                }),
              },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[10px] tracking-[0.1em] text-[#b0a89e]">{label}</p>
                <p className="text-xs text-[#1A1917] mt-0.5">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-[#EDEBE6]">
            <p className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-2">Portal access</p>
            <SendInviteButton clientProfileId={client.id} />
          </div>
        </div>
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Billing</h3>
            <Link href={`/clients/${client.id}/edit`} className="text-[10px] text-[#b0a89e] hover:text-[#8C735A] transition-colors">Edit</Link>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-[10px] tracking-[0.1em] text-[#b0a89e]">Weekly</p>
              <p className="text-xs text-[#1A1917] mt-0.5">
                {client.monthlyInvestment ? `$${Math.round(client.monthlyInvestment / 4).toLocaleString("en-AU")}/wk` : "-"}
              </p>
            </div>
            {client.nextBillingDate && (
              <div>
                <p className="text-[10px] tracking-[0.1em] text-[#b0a89e]">Next billing</p>
                <p className="text-xs text-[#1A1917] mt-0.5">
                  {new Date(client.nextBillingDate).toLocaleDateString("en-AU", { day: "numeric", month: "long" })}
                </p>
              </div>
            )}
            {client.billingNotes && (
              <div>
                <p className="text-[10px] tracking-[0.1em] text-[#b0a89e]">Notes</p>
                <p className="text-xs text-[#7a7268] mt-0.5">{client.billingNotes}</p>
              </div>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <p className="text-[10px] tracking-[0.1em] text-[#b0a89e]">Package</p>
          <p className="text-xs text-[#1A1917] mt-0.5">{client.tier}</p>
        </div>
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-1">Portal Features</h3>
          <p className="text-[11px] text-[#b0a89e] mb-5">Control what this client can see in their portal.</p>
          <FeatureToggles
            clientProfileId={client.id}
            hiddenTabs={client.hiddenTabs}
          />
        </div>
        <PhaseControls
          clientProfileId={client.id}
          currentMonth={client.currentMonth}
          currentWeek={client.currentWeek}
          startDate={client.startDate}
        />
      </div>
      <div className="col-span-2 space-y-6">
        {client.nextSessionFocus && (
          <div className="rounded-2xl border border-[#EDEBE6] p-5">
            <p className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1">Next Session Focus</p>
            <p className="text-sm text-[#1A1917]">{client.nextSessionFocus}</p>
          </div>
        )}
        {client.businessContext && (
          <div className="rounded-2xl border border-[#EDEBE6] p-5">
            <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Business Context</h3>
            <p className="text-sm text-[#7a7268] leading-6 whitespace-pre-wrap">{client.businessContext}</p>
          </div>
        )}
        {(client.personalityNotes || client.communicationStyle) && (
          <div className="rounded-2xl border border-[#EDEBE6] p-5">
            <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-3">Founder Notes</h3>
            {client.personalityNotes && (
              <div className="mb-3">
                <p className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1">Personality</p>
                <p className="text-sm text-[#7a7268] leading-6">{client.personalityNotes}</p>
              </div>
            )}
            {client.communicationStyle && (
              <div>
                <p className="text-[10px] tracking-[0.1em] text-[#b0a89e] mb-1">Communication style</p>
                <p className="text-sm text-[#7a7268] leading-6">{client.communicationStyle}</p>
              </div>
            )}
          </div>
        )}
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-4">Goals</h3>
          {client.goals.length === 0 ? (
            <p className="text-sm text-[#b0a89e]">No goals set yet.</p>
          ) : (
            <div className="space-y-4">
              {client.goals.map((goal) => (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-sm text-[#1A1917]">{goal.title}</p>
                    <span className="text-xs text-[#b0a89e] tabular-nums">{goal.progressPercent}%</span>
                  </div>
                  <div className="h-px bg-[#EDEBE6]">
                    <div className="h-px bg-[#8C735A] transition-all" style={{ width: `${goal.progressPercent}%` }} />
                  </div>
                  {goal.baselineNote && (
                    <p className="text-xs text-[#b0a89e] mt-1">{goal.baselineNote}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <MonthlySnapshot
          currentMonth={client.currentMonth}
          checkIns={client.checkIns.map((c) => ({ monthNumber: c.monthNumber, energyScore: c.energyScore, createdAt: new Date(c.createdAt) }))}
          goals={client.goals.map((g) => ({ title: g.title, progressPercent: g.progressPercent, status: g.status }))}
          wins={client.wins.map((w) => ({ title: w.title, celebratedAt: new Date(w.celebratedAt) }))}
          tasks={client.tasks.map((t) => ({ completed: t.completed, completedAt: t.completedAt, monthNumber: t.monthNumber }))}
        />

        {(
          <div className="rounded-2xl border border-[#EDEBE6] p-5">
            <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-4">Client wins</h3>
            {client.wins.length === 0 && <p className="text-xs text-[#b0a89e]">No wins yet. Wins from their check-ins and anything they log show up here.</p>}
            <div className="space-y-2">
              {client.wins.slice(0, 20).map((win) => (
                <div key={win.id} className="flex items-start gap-2">
                  <span className="text-[10px] mt-0.5 text-[#8C735A]">✦</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#1A1917]">{win.title}{win.category === "check-in" && <span className="ml-1.5 text-[9px] text-[#b0a89e]">from check-in</span>}</p>
                    {win.description && <p className="text-[10px] text-[#b0a89e] mt-0.5">{win.description}</p>}
                  </div>
                  <span className="text-[10px] text-[#b0a89e] shrink-0">
                    {new Date(win.celebratedAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e]">Open Tasks ({openTasks.length})</h3>
            <QuickAddTaskButton clientProfileId={client.id} />
          </div>
          {openTasks.length === 0 ? (
            <p className="text-sm text-[#b0a89e]">No open tasks.</p>
          ) : (
            <div className="space-y-2">
              {openTasks.slice(0, 6).map((task) => (
                <div key={task.id} className="flex items-center justify-between py-2 border-b border-[#EDEBE6] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-1 h-1 rounded-full ${task.priority === "high" ? "bg-[#9B2335]" : task.priority === "medium" ? "bg-[#8C735A]" : "bg-[#2D6A4F]"}`} />
                    <p className="text-xs text-[#1A1917]">{task.title}</p>
                  </div>
                  <span className="text-[10px] text-[#b0a89e]">{task.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <ClientCallsSection
          clientId={client.id}
          recurring={{ weekday: client.callWeekday, time: client.callTime, cadence: client.callCadence, meetUrl: client.callMeetUrl, bookingUrl: client.callBookingUrl, isSocial: client.package === "sms" || client.package === "social" }}
          calls={client.calls.map((c) => ({
            id: c.id,
            title: c.title,
            scheduledAt: c.scheduledAt.toISOString(),
            completedAt: c.completedAt?.toISOString() ?? null,
            granolaUrl: c.granolaUrl ?? null,
            notesUrl: c.notesUrl ?? null,
            transcript: c.transcript ?? null,
          }))}
        />
        <div className="rounded-2xl border border-[#EDEBE6] p-5">
          <h3 className="text-[10px] tracking-[0.15em] text-[#b0a89e] mb-4">Recent Check-ins</h3>
          {client.checkIns.length === 0 ? (
            <p className="text-sm text-[#b0a89e]">No check-ins submitted yet.</p>
          ) : (
            <div className="space-y-4">
              {client.checkIns.map((checkin) => (
                <div key={checkin.id} className="border-b border-[#EDEBE6] pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-[#b0a89e]">Month {checkin.monthNumber}, Week {checkin.weekNumber}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#b0a89e]">Energy</span>
                      <span className="text-xs text-[#1A1917] tabular-nums">{checkin.energyScore}/10</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#7a7268] line-clamp-2">{checkin.completed}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  const stepLabels = await getStepLabels(client.package);
  const onboardingContent = (
    <OnboardingTab
      clientId={client.id}
      steps={client.onboardingSteps}
      intake={intake}
      firstCallNotes={null}
      welcomeVideoUrl={client.welcomeVideoUrl ?? null}
      kickoffCallUrl={client.kickoffCallUrl ?? null}
      packageType={client.package}
      socialMediaIntake={client.socialMediaIntake ?? null}
      stepLabels={stepLabels}
      intakeToken={makeIntakeToken(client.id)}
    />
  );

  const socialPlanContent = (
    <div className="space-y-6">
      {socialPlans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-10 text-center">
          <p className="text-sm text-[#b0a89e]">No published social plans yet.</p>
          <Link href={`/social-planning/${client.id}`} className="mt-3 inline-block text-xs text-[#8C735A] hover:opacity-70 transition-opacity">
            Go to Content Planner →
          </Link>
        </div>
      ) : (
        socialPlans.map((plan) => (
          <details key={plan.id} className="group rounded-2xl border border-[#EDEBE6] overflow-hidden" open={socialPlans.indexOf(plan) === 0}>
            <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none bg-[#FAFAF8] hover:bg-[#F5F2ED] transition-colors">
              <span className="text-sm text-[#1A1917] font-medium">{MONTHS[plan.monthNumber - 1]} {plan.year}</span>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-[#b0a89e] group-open:rotate-180 transition-transform">
                <path d="M2 3.5l3 3 3-3" />
              </svg>
            </summary>
            <div className="border-t border-[#EDEBE6] p-5 space-y-5">
              {plan.storyOutlines && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-2">Story Outlines</p>
                  <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{plan.storyOutlines}</p>
                </div>
              )}
              {plan.contentPillars && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-2">Content Pillars</p>
                  <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{plan.contentPillars}</p>
                </div>
              )}
              {plan.socialAudit && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-2">Account Audit</p>
                  <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{plan.socialAudit}</p>
                </div>
              )}
              {plan.competitorAudit && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-2">Competitor Audit</p>
                  <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{plan.competitorAudit}</p>
                </div>
              )}
              {plan.businessAudit && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-2">Business Audit</p>
                  <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{plan.businessAudit}</p>
                </div>
              )}
              {plan.analyticReport && (
                <div>
                  <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e] mb-2">Analytics Report</p>
                  <p className="text-sm text-[#7a7268] leading-7 whitespace-pre-wrap">{plan.analyticReport}</p>
                </div>
              )}
              {!plan.storyOutlines && !plan.businessAudit && !plan.analyticReport && (
                <p className="text-sm text-[#b0a89e] italic">No content added for this month yet.</p>
              )}
            </div>
          </details>
        ))
      )}
      <div className="flex justify-end">
        <Link href={`/social-planning/${client.id}`}
          className="text-xs text-[#8C735A] tracking-[0.1em] hover:opacity-70 transition-opacity">
          Edit in Content Planner →
        </Link>
      </div>
    </div>
  );

  const igInsights = smsProfile?.accountInsights ?? [];
  const igConnection = smsProfile?.instagramConnection;

  const igContent = (
    <div className="space-y-6">
      {!igConnection?.connected ? (
        <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-10 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-[#F5F3EF] flex items-center justify-center mx-auto">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b0a89e" strokeWidth="1.5">
              <rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="#b0a89e" stroke="none" />
            </svg>
          </div>
          <p className="text-sm text-[#1A1917]">Instagram not connected</p>
          <p className="text-xs text-[#b0a89e]">Client needs to connect their Instagram account from their portal.</p>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-[#EDEBE6] bg-[#FAFAF8] p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#E5F2EC] flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#2D6A4F" strokeWidth="1.3"><path d="M2.5 7l3 3 6-6" /></svg>
            </div>
            <div>
              <p className="text-sm text-[#1A1917]">@{igConnection.igUsername}</p>
              <p className="text-xs text-[#7a7268]">Connected
                {igConnection.lastSyncAt && (
                  <span className="text-[#b0a89e]"> · synced {new Date(igConnection.lastSyncAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}</span>
                )}
              </p>
            </div>
          </div>
          {igInsights.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#EDEBE6] p-8 text-center">
              <p className="text-sm text-[#b0a89e]">No insight data synced yet.</p>
            </div>
          ) : (
            (() => {
              const metricMap = new Map<string, { date: Date; value: number }[]>();
              for (const ins of igInsights) {
                const list = metricMap.get(ins.metric) ?? [];
                list.push({ date: ins.date, value: ins.value });
                metricMap.set(ins.metric, list);
              }
              const latest = (m: string) => {
                const l = metricMap.get(m);
                if (!l?.length) return null;
                return l.sort((a, b) => b.date.getTime() - a.date.getTime())[0].value;
              };
              const sum30 = (m: string) => {
                const c = new Date(); c.setDate(c.getDate() - 30);
                return (metricMap.get(m) ?? []).filter(r => r.date >= c).reduce((s, r) => s + r.value, 0);
              };
              const stats = [
                { label: "Followers", val: latest("followers"), sub: "current" },
                { label: "Reach", val: sum30("reach"), sub: "30 days" },
                { label: "Impressions", val: sum30("impressions"), sub: "30 days" },
                { label: "New Followers", val: sum30("followers_gained"), sub: "30 days", prefix: "+" },
              ];
              return (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {stats.map(s => (
                    <div key={s.label} className="rounded-2xl border border-[#EDEBE6] p-4 space-y-1">
                      <p className="text-[9px] tracking-[0.18em] uppercase text-[#b0a89e]">{s.label}</p>
                      <p className="text-xl font-[200] text-[#1A1917]">{s.val != null ? `${s.prefix ?? ""}${s.val.toLocaleString()}` : "-"}</p>
                      <p className="text-[10px] text-[#b0a89e]">{s.sub}</p>
                    </div>
                  ))}
                </div>
              );
            })()
          )}
        </>
      )}
    </div>
  );

  const deliverablesContent = (
    <div className="space-y-4">
      <p className="text-xs text-[#7a7268]">Deliverable checklist for this client. Use this to track what has been completed each cycle.</p>
      {(() => {
        const pkg = client.package ?? "consulting";
        const isConsulting = pkg !== "sms";
        const isSocial = true; // All clients get social deliverables

        const deliverables = [
          { label: "Social Plan", cycle: "Monthly", show: isSocial },
          { label: "Story Outlines", cycle: "Monthly", show: isSocial },
          { label: "Analytics Report", cycle: "Monthly", show: isSocial },
          { label: "Strategy Call", cycle: "Monthly", show: isSocial },
          { label: "Weekly Calls", cycle: "Weekly", show: isConsulting },
          { label: "Health Check", cycle: "Weekly", show: isConsulting },
          { label: "Account Audit", cycle: "Quarterly", show: true },
          { label: "Competitor Audit", cycle: "Quarterly", show: true },
          { label: "90 Day Roadmap", cycle: "Quarterly", show: isConsulting },
          { label: "Business Audit", cycle: "Quarterly", show: isConsulting },
        ].filter(d => d.show);

        const cycleColor: Record<string, string> = {
          Monthly: "#E5F2EC",
          Weekly: "#FFF8E1",
          Quarterly: "#F5EFE5",
        };
        const cycleText: Record<string, string> = {
          Monthly: "#2D6A4F",
          Weekly: "#B7791F",
          Quarterly: "#8C735A",
        };

        return (
          <div className="rounded-2xl border border-[#EDEBE6] divide-y divide-[#EDEBE6]">
            {deliverables.map(d => (
              <div key={d.label} className="flex items-center justify-between px-5 py-3.5">
                <span className="text-sm text-[#1A1917]">{d.label}</span>
                <span className="text-[9px] tracking-[0.14em] uppercase px-2.5 py-1 rounded-full font-medium"
                  style={{ background: cycleColor[d.cycle], color: cycleText[d.cycle] }}>
                  {d.cycle}
                </span>
              </div>
            ))}
          </div>
        );
      })()}
      {client.deliverables.length > 0 && (
        <div>
          <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-3 mt-6">Uploaded Files</p>
          <div className="rounded-2xl border border-[#EDEBE6] divide-y divide-[#EDEBE6]">
            {client.deliverables.map(d => (
              <div key={d.id} className="px-5 py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#1A1917]">{d.title}</p>
                  <p className="text-xs text-[#b0a89e]">{d.phase}</p>
                </div>
                {d.fileUrl && (
                  <a href={d.fileUrl} target="_blank" rel="noopener noreferrer"
                    className="text-xs text-[#8C735A] hover:opacity-70 transition-opacity">
                    Download →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Client logins / credentials */}
      <div className="mt-6">
        <ClientCredentials clientProfileId={client.id} credentials={client.credentials} />
      </div>
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link href="/clients" className="text-xs text-[#b0a89e] hover:text-[#7a7268] transition-colors">
              Clients
            </Link>
            <span className="text-[#EDEBE6]">/</span>
            <span className="text-xs text-[#7a7268]">{client.founderName}</span>
          </div>
          <h1 className="text-4xl font-[300] text-[#1A1917]">
            {client.founderName}
          </h1>
          <p className="mt-1 text-sm text-[#7a7268]">{client.businessName}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap justify-end">
          {client.package !== "sms" && (
            <Link
              href={`/clients/${client.id}/roadmap`}
              className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.12em] hover:border-[#8C735A]/40 transition-colors"
            >
              Roadmap
            </Link>
          )}
          <Link
            href={`/social-planning/${client.id}`}
            className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.12em] hover:border-[#8C735A]/40 transition-colors"
          >
            Content Calendar
          </Link>
          <Link
            href={`/clients/${client.id}/questionnaires`}
            className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.12em] hover:border-[#8C735A]/40 transition-colors"
          >
            Questionnaires
          </Link>
          <Link
            href={`/clients/${client.id}/edit`}
            className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.12em] hover:border-[#8C735A]/40 transition-colors"
          >
            Edit details
          </Link>
          <CancelClientButton clientProfileId={client.id} clientName={client.founderName} isActive={client.isActive} />
          <DeleteClientButton clientProfileId={client.id} clientName={client.founderName} />
          <a
            href={`/api/founder/preview-client/${client.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl border border-[#EDEBE6] text-[#7a7268] text-[10px] tracking-[0.12em] hover:border-[#8C735A]/40 transition-colors"
          >
            View portal ↗
          </a>
          <span
            className="px-3 py-1.5 rounded-xl text-[10px] tracking-[0.12em] font-medium"
            style={{ color: health.color, background: health.color + "15", border: `1px solid ${health.color}30` }}
          >
            {health.label} · {health.total}
          </span>
          <StatusBadge label={client.tier === "GROWTH" ? "Consulting Partnership" : client.tier} status="gold" />
          <StatusBadge label={`Month ${client.currentMonth}, Week ${client.currentWeek}`} status="active" />
        </div>
      </div>

      <ClientProfileTabs
        tabs={[
          { key: "profile", label: "Profile", content: profileContent },
          { key: "onboarding", label: "Onboarding", content: onboardingContent, alert: !client.businessContext_?.submittedAt },
          { key: "social-plan", label: "Social Plan", content: socialPlanContent },
          { key: "deliverables", label: "Deliverables", content: deliverablesContent },
          { key: "instagram", label: "Instagram", content: igContent },
          { key: "data", label: "Goals & Data", content: <ClientDataTab clientId={client.id} /> },
          { key: "activity", label: "Activity", content: <ClientActivityTab entries={activity} /> },
        ]}
      />
    </div>
  );
}
