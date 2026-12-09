import { Database } from "lucide-react";

export function SetupBanner() {
  return (
    <div className="mx-auto my-4 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">
              Supabase connection not configured yet
            </p>
            <p className="mt-0.5 text-xs text-amber-800/90">
              Add <code className="rounded bg-amber-100 px-1 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">.env.local</code>, run the SQL migrations in{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">supabase/migrations/</code>, and optionally run{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5">npm run seed</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
