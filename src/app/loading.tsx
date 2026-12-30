export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-56 rounded-2xl bg-[#EAE0D2]" />
        <div className="h-4 w-80 rounded-xl bg-[#F0E8DC]" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[#E8DFD1] bg-white"
            >
              <div className="aspect-[4/3] bg-[#EFE7DA]" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-1/2 rounded-lg bg-[#EAE0D2]" />
                <div className="h-4 w-3/4 rounded-lg bg-[#F0E8DC]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
