export default function Loading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="border-b border-[#EDEBE6] pb-6 flex items-end justify-between">
        <div>
          <div className="h-2.5 w-16 bg-[#EDEBE6] rounded mb-2" />
          <div className="h-10 w-32 bg-[#EDEBE6] rounded" />
        </div>
        <div className="h-8 w-28 bg-[#EDEBE6] rounded-xl" />
      </div>
      <div className="space-y-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-14 rounded-xl bg-[#EDEBE6]/60" />
        ))}
      </div>
    </div>
  );
}
