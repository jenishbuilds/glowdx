export default function ReportSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 py-10 sm:py-16 animate-pulse">
      {/* Header skeleton */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-black/10 mb-8">
        <div>
          <div className="h-3 w-40 bg-[#E6E4DE] rounded-full mb-3" />
          <div className="h-9 w-64 bg-[#E6E4DE] rounded-lg" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-36 bg-[#E6E4DE] rounded-full" />
          <div className="h-10 w-32 bg-[#E6E4DE] rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: photo + score */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-4">
            <div className="w-full aspect-[4/5] rounded-xl bg-[#E6E4DE]" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-black/5">
                <div className="h-2.5 w-16 bg-[#E6E4DE] rounded-full mb-2" />
                <div className="h-6 w-24 bg-[#E6E4DE] rounded-md" />
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-black/5">
                <div className="h-2.5 w-20 bg-[#E6E4DE] rounded-full mb-2" />
                <div className="h-6 w-20 bg-[#E6E4DE] rounded-md" />
              </div>
            </div>
          </div>

          <div className="bg-[#0F3D2E]/90 rounded-2xl p-6 flex items-center justify-between gap-4">
            <div>
              <div className="h-2.5 w-28 bg-white/20 rounded-full mb-3" />
              <div className="h-9 w-32 bg-white/25 rounded-lg mb-2" />
              <div className="h-2.5 w-40 bg-white/15 rounded-full" />
            </div>
            <div className="w-20 h-20 rounded-full border-8 border-white/15 border-t-[#FF5A36]" />
          </div>
        </div>

        {/* Right column: overview + concerns + ritual/notes */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6 sm:p-7">
            <div className="h-2.5 w-32 bg-[#E6E4DE] rounded-full mb-4" />
            <div className="space-y-2.5">
              <div className="h-3.5 w-full bg-[#E6E4DE] rounded-full" />
              <div className="h-3.5 w-11/12 bg-[#E6E4DE] rounded-full" />
              <div className="h-3.5 w-9/12 bg-[#E6E4DE] rounded-full" />
            </div>
          </div>

          <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6 sm:p-7 space-y-5">
            <div className="h-2.5 w-44 bg-[#E6E4DE] rounded-full" />
            {[80, 65, 50, 40].map((w, i) => (
              <div key={i}>
                <div className="flex justify-between mb-2">
                  <div className="h-3.5 w-40 bg-[#E6E4DE] rounded-full" />
                  <div className="h-3 w-24 bg-[#E6E4DE] rounded-full" />
                </div>
                <div className="h-2 w-full bg-white rounded-full overflow-hidden border border-black/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0F3D2E] to-[#FF5A36] opacity-40"
                    style={{ width: `${w}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6">
              <div className="h-2.5 w-28 bg-[#E6E4DE] rounded-full mb-4" />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 mb-3">
                  <div className="w-5 h-5 rounded-full bg-[#E6E4DE] shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-full bg-[#E6E4DE] rounded-full" />
                    <div className="h-3 w-8/12 bg-[#E6E4DE] rounded-full" />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#FAF9F6] rounded-2xl border border-black/[0.08] p-6">
              <div className="h-2.5 w-36 bg-[#E6E4DE] rounded-full mb-4" />
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 mb-3">
                  <div className="h-3 w-5 bg-[#E6E4DE] rounded-full shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 w-full bg-[#E6E4DE] rounded-full" />
                    <div className="h-3 w-7/12 bg-[#E6E4DE] rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}