"use client";

import { isSupabaseConfigured } from "@/lib/supabase/client";
import { AlertTriangleIcon } from "lucide-react";

export function SetupBanner() {
  if (isSupabaseConfigured()) return null;

  return (
    <div
      role="alert"
      className="flex items-center gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200"
    >
      <AlertTriangleIcon className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <p>
        Setup not finished — add Supabase URL and anon key to{" "}
        <code className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-xs">
          .env.local
        </code>{" "}
        to save data.
      </p>
    </div>
  );
}
