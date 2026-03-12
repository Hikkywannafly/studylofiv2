"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ReactNode, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { useAuthInit } from "@/hooks/use-auth-store";
import { getQueryClient } from "@/lib/query-client";

interface AppProvidersProps {
  children: ReactNode;
}

/** Mounts useAuthInit() once at the app root. */
function AuthInitializer({ children }: { children: ReactNode }) {
  useAuthInit();
  return <>{children}</>;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(() => getQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <AuthInitializer>
          {children}
          <Toaster />
        </AuthInitializer>
      </NextThemesProvider>
      <ReactQueryDevtools
        initialIsOpen={process.env.NODE_ENV === "development"}
      />
    </QueryClientProvider>
  );
}
