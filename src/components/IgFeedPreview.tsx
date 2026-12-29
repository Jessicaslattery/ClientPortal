import { prisma } from "@/lib/db";

// The client's Instagram feed inside a phone, newest first. Placeholder tiles show until Instagram is connected.
export async function IgFeedPreview({ clientProfileId }: { clientProfileId: string }) {
  const [media, profile] = await Promise.all([
    prisma.instagramMedia
      .findMany({
        where: { connection: { smsClient: { clientProfileId } } },
        orderBy: { timestamp: "desc" },
        take: 18,
        select: { id: true, thumbnailUrl: true, permalink: true },
      })
      .catch(() => []),
    prisma.clientProfile.findUnique({ where: { id: clientProfileId }, select: { instagram: true, founderName: true } }).catch(() => null),
  ]);
  const handle = (profile?.instagram ?? "").replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/.*$/, "");
  const tiles = Array.from({ length: 18 }, (_, i) => media[i] ?? null);
  return (
    <div className="xl:sticky xl:top-6 mx-auto w-[270px]">
      <div className="rounded-[44px] bg-[#1A1917] p-[9px] shadow-[0_18px_40px_rgba(26,25,23,0.25)]">
        <div className="relative rounded-[36px] bg-white overflow-hidden h-[540px] flex flex-col">
          <div className="absolute top-2 left-1/2 -translate-x-1/2 h-[22px] w-[78px] rounded-full bg-[#1A1917] z-10" />
          <div className="pt-9 px-4 pb-2 flex items-center justify-between border-b border-[#EDEBE6] bg-white">
            <p className="text-[13px] font-semibold text-[#1A1917] truncate">{handle ? `@${handle}` : (profile?.founderName ?? "Instagram")}</p>
            <span className="text-[#1A1917] text-lg leading-none">+</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-3 gap-[1px] bg-[#EDEBE6]">
              {tiles.map((m, i) =>
                m ? (
                  <a key={m.id} href={m.permalink ?? undefined} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/5] bg-[#F5F2ED]">
                    {m.thumbnailUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    )}
                  </a>
                ) : (
                  <div key={`p${i}`} className="aspect-[4/5] bg-[#F5F2ED]" />
                )
              )}
            </div>
          </div>
          <div className="h-11 border-t border-[#EDEBE6] bg-white flex items-center justify-around text-[#1A1917]">
            {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-4 w-4 rounded-[5px] border ${i === 4 ? "bg-[#1A1917] border-[#1A1917] rounded-full" : "border-[#1A1917]"}`} />)}
          </div>
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-24 rounded-full bg-[#1A1917]/80" />
        </div>
      </div>
      {media.length === 0 && <p className="text-[11px] text-[#b0a89e] text-center mt-3 leading-4">Instagram is not connected yet. The latest posts show here once it is.</p>}
    </div>
  );
}
