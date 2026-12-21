export default function Loading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="border-b border-[#EDEBE6] pb-6 flex items-start justify-between">
        <div>
          <div className="h-2.5 w-24 bg-[#EDEBE6] rounded mb-3" />
          <div className="h-10 w-48 bg-[#EDEBE6] rounded" />
          <div className="h-3 w-32 bg-[#EDEBE6] rounded mt-2" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-24 bg-[#EDEBE6] rounded-xl" />
          <div className="h-8 w-24 bg-[#EDEBE6] rounded-xl" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="h-48 rounded-2xl bg-[#EDEBE6]/60" />
          <div className="h-32 rounded-2xl bg-[#EDEBE6]/60" />
        </div>
        <div className="col-span-2 space-y-4">
          <div className="h-10 rounded-xl bg-[#EDEBE6]/60" />
          <div className="h-64 rounded-2xl bg-[#EDEBE6]/60" />
        </div>
      </div>
    </div>
  );
}
