export default function Loading() {
  return (
    <div className="max-w-5xl space-y-12 animate-pulse">
      <div className="border-b border-[#EDEBE6] pb-6">
        <div className="h-2.5 w-16 bg-[#EDEBE6] rounded mb-2" />
        <div className="h-12 w-24 bg-[#EDEBE6] rounded" />
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-[#EDEBE6]/60" />
        ))}
      </div>
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 rounded-xl bg-[#EDEBE6]/60" />
        ))}
      </div>
    </div>
  );
}
