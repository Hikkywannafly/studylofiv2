"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/hooks/use-auth-store";

/**
 * Floating debug panel — only rendered in development.
 * Shows auth state and React Query cache status.
 *
 * Helps diagnose "API calls not firing" by showing:
 * - Is user authenticated? (userId)
 * - Is auth initialized?
 * - Which queries are in cache and their states
 */
export function DebugOverlay() {
  if (process.env.NODE_ENV !== "development") return null;
  return <DebugOverlayInner />;
}

function DebugOverlayInner() {
  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);

  const { user, isInitialized, isLoading } = useAuthStore();
  const queryClient = useQueryClient();

  // Re-render every 2s to show live query states
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 2000);
    return () => clearInterval(id);
  }, []);

  const queries = queryClient
    .getQueryCache()
    .getAll()
    .map((q) => ({
      key: JSON.stringify(q.queryKey),
      state: q.state.status,
      fetchStatus: q.state.fetchStatus,
      dataUpdatedAt: q.state.dataUpdatedAt
        ? new Date(q.state.dataUpdatedAt).toLocaleTimeString()
        : null,
      error: q.state.error ? String((q.state.error as Error).message) : null,
    }));

  const statusColor = {
    pending: "text-yellow-400",
    success: "text-green-400",
    error: "text-red-400",
  };

  return (
    <div
      className="pointer-events-auto fixed bottom-16 left-3 z-[9999] font-mono text-[10px]"
      // biome-ignore lint/correctness/noUnusedVariables: tick is used to force re-render
      data-tick={tick}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 rounded-md bg-black/80 px-2 py-1 text-white/60 hover:text-white"
      >
        🔌 DEBUG {open ? "▲" : "▼"}
      </button>

      {open && (
        <div className="mt-1 max-h-[60vh] w-80 overflow-y-auto rounded-xl bg-black/90 p-3 text-white/80 shadow-2xl backdrop-blur">
          {/* Auth state */}
          <div className="mb-3 border-white/10 border-b pb-2">
            <div className="mb-1 font-bold text-white/50 text-xs uppercase tracking-wider">
              Auth
            </div>
            <div className="space-y-0.5">
              <Row
                label="initialized"
                value={isInitialized ? "✅ yes" : "⏳ no"}
              />
              <Row label="loading" value={isLoading ? "⏳ yes" : "✅ no"} />
              <Row
                label="userId"
                value={
                  user?.id ? `✅ ${user.id.slice(0, 8)}…` : "❌ not logged in"
                }
              />
              <Row label="email" value={user?.email ?? "—"} />
            </div>
          </div>

          {/* Query cache */}
          <div>
            <div className="mb-1 font-bold text-white/50 text-xs uppercase tracking-wider">
              Queries ({queries.length})
            </div>
            {queries.length === 0 ? (
              <p className="text-white/30">No queries in cache yet</p>
            ) : (
              <div className="space-y-1.5">
                {queries.map((q) => (
                  <div key={q.key} className="rounded bg-white/5 px-2 py-1">
                    <div className="truncate text-white/60">{q.key}</div>
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          statusColor[q.state as keyof typeof statusColor] ??
                          "text-white/40"
                        }
                      >
                        {q.state}
                      </span>
                      {q.fetchStatus !== "idle" && (
                        <span className="text-yellow-300">
                          ({q.fetchStatus})
                        </span>
                      )}
                      {q.dataUpdatedAt && (
                        <span className="text-white/30">
                          @ {q.dataUpdatedAt}
                        </span>
                      )}
                    </div>
                    {q.error && (
                      <div className="mt-0.5 text-red-400">{q.error}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 shrink-0 text-white/30">{label}</span>
      <span>{value}</span>
    </div>
  );
}
