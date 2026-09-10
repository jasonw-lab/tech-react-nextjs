export default function DashboardLoading() {
  return (
    <div className="space-y-6 p-6" aria-busy="true" aria-label="読み込み中">
      <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="h-14 w-full animate-pulse rounded-md bg-muted" />
      <div className="h-80 w-full animate-pulse rounded-md bg-muted" />
    </div>
  );
}
