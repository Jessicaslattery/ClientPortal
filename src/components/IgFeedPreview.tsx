import { prisma } from "@/lib/db";

// A small preview of the client's real Instagram feed, newest first.
export async function IgFeedPreview({ clientProfileId }: { clientProfileId: string }) {
  const media = await prisma.instagramMedia
    .findMany({
      where: { connection: { smsClient: { clientProfileId } } },
      orderBy: { timestamp: "desc" },
      take: 12,
      select: { id: true, thumbnailUrl: true, permalink: true, mediaType: true, timestamp: true },
    })
    .catch(() => []);
  return (
    <div className="rounded-2xl border border-[#EDEBE6] bg-white p-4">
      <p className="text-[10px] tracking-[0.15em] uppercase text-[#b0a89e] mb-3">Instagram feed</p>
      {media.length === 0 ? (
        <p className="text-xs text-[#b0a89e] leading-5">Instagram is not connected yet. Once it is, the latest posts show up here.</p>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {media.map((m) => (
            <a key={m.id} href={m.permalink ?? undefined} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/5] overflow-hidden rounded-md bg-[#F5F2ED]">
              {m.thumbnailUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              )}
              {m.timestamp && (
                <span className="absolute bottom-0.5 left-0.5 rounded bg-black/50 px-1 text-[8px] text-white">
                  {m.timestamp.toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                </span>
              )}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
