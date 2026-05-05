import { cn } from "../../utils/cn";

// Reusable Skeleton - shimmery loading placeholders
// Usage: <Skeleton className="h-12 w-12 rounded-full" />
export default function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 bg-[length:200%_100%] p-1',
        className
      )}
      {...props}
    />
  );
}

