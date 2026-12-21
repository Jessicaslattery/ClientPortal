export default function Loading() {
  return (
    <div className="flex h-[calc(100vh-120px)] gap-0 overflow-hidden animate-pulse">
      <div className="w-64 shrink-0 border-r border-[#EDEBE6] flex flex-col bg-[#FAFAF8]">
        <div className="px-4 py-4 border-b border-[#EDEBE6]">
          <div className="h-2.5 w-24 bg-[#EDEBE6] rounded" />
        </div>
        <div className="flex-1 p-3 space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 rounded-lg bg-[#EDEBE6]/60" />
          ))}
        </div>
      </div>
      <div className="flex-1 bg-[#FAFAF8]" />
    </div>
  );
}
