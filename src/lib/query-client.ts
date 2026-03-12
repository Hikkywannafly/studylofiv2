import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

const isDev = process.env.NODE_ENV === "development";

function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        console.error(
          `[RQ] Query error — key: ${JSON.stringify(query.queryKey)}`,
          error,
        );
      },
      onSuccess: (_data, query) => {
        if (isDev) {
          console.warn(
            `[RQ] Query success — key: ${JSON.stringify(query.queryKey)}`,
          );
        }
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        console.error("[RQ] Mutation error:", error);
      },
      onSuccess: (_data, _variables, _context, mutation) => {
        if (isDev) {
          console.warn(
            `[RQ] Mutation success — key: ${JSON.stringify(mutation.options.mutationKey ?? "unnamed")}`,
          );
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 2,
        refetchOnWindowFocus: true,
      },
      mutations: {
        retry: 1,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (typeof window === "undefined") {
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}
