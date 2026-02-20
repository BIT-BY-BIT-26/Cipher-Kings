'use client';

/** Generic full-page loading skeleton shown during lazy-loaded route hydration */
export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-6 p-4 lg:p-6">
      {/* Page header */}
      <div className="space-y-2">
        <div className="bg-secondary h-7 w-56 rounded-lg" />
        <div className="bg-secondary h-4 w-96 rounded-md" />
      </div>

      {/* Stat cards row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-card border-border space-y-3 rounded-xl border p-4">
            <div className="flex items-center justify-between">
              <div className="bg-secondary h-9 w-9 rounded-lg" />
              <div className="bg-secondary h-4 w-12 rounded" />
            </div>
            <div className="bg-secondary h-7 w-20 rounded-md" />
            <div className="bg-secondary h-3 w-28 rounded" />
          </div>
        ))}
      </div>

      {/* Content area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="bg-card border-border space-y-3 rounded-xl border p-5 lg:col-span-2">
          <div className="bg-secondary h-5 w-36 rounded" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="border-border flex items-center gap-3 border-b py-2 last:border-0"
            >
              <div className="bg-secondary h-8 w-8 shrink-0 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <div className="bg-secondary h-3.5 w-48 rounded" />
                <div className="bg-secondary h-3 w-32 rounded" />
              </div>
              <div className="bg-secondary h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="bg-card border-border h-40 space-y-3 rounded-xl border p-4">
            <div className="bg-secondary h-4 w-28 rounded" />
            <div className="bg-secondary h-24 rounded-lg" />
          </div>
          <div className="bg-card border-border h-32 space-y-3 rounded-xl border p-4">
            <div className="bg-secondary h-4 w-36 rounded" />
            <div className="bg-secondary h-16 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
