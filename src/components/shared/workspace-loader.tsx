import { Skeleton } from "@/components/ui/skeleton";

export function WorkspaceLoader() {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="space-y-6 py-2"
    >
      <div className="rounded-2xl border border-hairline bg-surface p-5 sm:p-6 flex items-center justify-between gap-4">
        <div className="space-y-2 w-full max-w-md">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="hidden sm:flex gap-2">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-hairline bg-surface p-5 space-y-3"
          >
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
