export default function DashboardSkeleton() {
  return (
    <div className="relative min-h-screen w-full bg-background text-foreground animate-pulse">
      <div className="space-y-16 max-w-6xl mx-auto pb-24 p-8 sm:p-12 lg:p-16">
        {/* Header Skeleton */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 border-b border-border/50 pb-10">
          <div>
            <div className="h-10 w-48 bg-muted rounded-lg mb-4" />
            <div className="h-4 w-80 bg-muted rounded" />
          </div>
          <div className="flex items-center gap-10">
            <div>
              <div className="h-3 w-16 bg-muted rounded mb-2" />
              <div className="h-7 w-12 bg-muted rounded" />
            </div>
            <div>
              <div className="h-3 w-12 bg-muted rounded mb-2" />
              <div className="h-7 w-16 bg-muted rounded" />
            </div>
          </div>
        </div>

        {/* Subject Cards Skeleton */}
        <div>
          <div className="h-4 w-32 bg-muted rounded mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-xl bg-card border border-border p-6 min-h-[220px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="h-12 w-12 rounded-xl bg-muted" />
                  <div className="h-6 w-20 rounded-full bg-muted" />
                </div>
                <div className="h-6 w-36 bg-muted rounded mb-2" />
                <div className="h-4 w-full bg-muted rounded mb-8" />
                <div className="mt-auto">
                  <div className="flex justify-between mb-2">
                    <div className="h-3 w-16 bg-muted rounded" />
                    <div className="h-3 w-8 bg-muted rounded" />
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Section Skeleton */}
        <div>
          <div className="h-4 w-56 bg-muted rounded mb-6" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-muted" />
                <div>
                  <div className="h-3 w-20 bg-muted rounded mb-2" />
                  <div className="h-6 w-16 bg-muted rounded" />
                </div>
              </div>
            ))}
          </div>
          <div className="bg-card border border-border rounded-xl p-6 h-48" />
        </div>
      </div>
    </div>
  );
}
