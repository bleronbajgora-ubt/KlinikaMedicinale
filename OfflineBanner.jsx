import { WifiOff } from "lucide-react";
import { Button } from "./Button";

/**
 * Shown when the app is using localStorage / demo data instead of a live API response.
 * Optional "Try again" re-runs the parent load function (after clearing failed state).
 */
export default function OfflineBanner({ onRetry, children }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-950/40 px-4 py-3 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2">
        <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <strong className="text-amber-50">Offline / demo mode.</strong>{" "}
          {children ||
            "Using data stored in this browser. When the API is available, lists sync automatically."}
        </div>
      </div>
      {onRetry ? (
        <Button type="button" size="sm" variant="secondary" className="shrink-0 border-amber-500/40" onClick={onRetry}>
          Try API again
        </Button>
      ) : null}
    </div>
  );
}
