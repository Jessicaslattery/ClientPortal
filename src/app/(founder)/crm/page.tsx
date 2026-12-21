import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LeadDesk, type Lead } from "@/components/founder/LeadDesk";

export default async function CRMPage() {
  await requireAuth("founder");

  const rawLeads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });

  const leads: Lead[] = rawLeads.map((l) => ({
    id: l.id,
    name: l.name,
    businessName: l.businessName,
    email: l.email,
    phone: l.phone ?? undefined,
    instagram: l.instagram ?? undefined,
    industry: l.industry,
    source: l.source,
    status: l.status as Lead["status"],
    assignedTo: (l.assignedTo as "Jess" | "Lovisa") ?? "Jess",
    notes: l.notes,
    lastContactedAt: l.lastContactedAt?.toISOString() ?? undefined,
    nextFollowUp: l.nextFollowUp?.toISOString() ?? undefined,
    createdAt: l.createdAt.toISOString(),
  }));

  return <LeadDesk initialLeads={leads} />;
}
