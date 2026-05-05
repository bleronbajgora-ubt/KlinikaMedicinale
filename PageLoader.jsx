/** Shown while lazy-loaded routes are loading */
export default function PageLoader() {
  return (
    <div
      className="flex min-h-[40vh] items-center justify-center rounded-2xl border border-slate-800/60 bg-slate-900/40"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-400" />
    </div>
  );
}
