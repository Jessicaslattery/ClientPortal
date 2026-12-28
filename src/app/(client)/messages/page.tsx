import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { MarkMessagesRead } from "@/components/client/MarkMessagesRead";
import { MessageThread } from "@/components/client/MessageThread";

export default async function MessagesPage() {
  const session = await requireAuth("client");
  if (!session.clientProfileId) redirect("/login");

  const messages = await prisma.message.findMany({
    where: { clientProfileId: session.clientProfileId },
    orderBy: { createdAt: "asc" },
  });

  const hadUnread = messages.some((m) => m.senderRole === "founder" && !m.read);

  // Mark all founder messages as read
  await prisma.message.updateMany({
    where: {
      clientProfileId: session.clientProfileId,
      senderRole: "founder",
      read: false,
    },
    data: { read: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-[200] text-[#1A1917]">Messages</h1>
        <MarkMessagesRead hasUnread={hadUnread} />
      </div>

      <MessageThread
        messages={messages.map((m) => ({
          id: m.id,
          content: m.content,
          senderRole: m.senderRole,
          createdAt: m.createdAt,
          attachmentUrl: m.attachmentUrl,
          attachmentName: m.attachmentName,
          reactions: (m.reactions ?? {}) as Record<string, string[]>,
          editedAt: m.editedAt,
        }))}
        clientProfileId={session.clientProfileId}
      />
    </div>
  );
}
