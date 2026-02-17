"use client";

import { QueryClient } from "@tanstack/react-query";
import {
  PersistQueryClientProvider,
  type Persister,
  type PersistedClient,
} from "@tanstack/react-query-persist-client";
import { ReactNode, useState } from "react";

type ProvidersProps = {
  children: ReactNode;
};

const ONE_DAY_MS = 1000 * 60 * 60 * 24;
const CACHE_KEY = "tanstack-query-demo-cache";

export default function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            gcTime: ONE_DAY_MS,
          },
        },
      })
  );

  const [persister] = useState<Persister>(() => ({
    persistClient: async (client: PersistedClient) => {
      if (typeof window === "undefined") {
        return;
      }

      window.localStorage.setItem(CACHE_KEY, JSON.stringify(client));
    },
    restoreClient: async () => {
      if (typeof window === "undefined") {
        return undefined;
      }

      const cache = window.localStorage.getItem(CACHE_KEY);
      if (!cache) {
        return undefined;
      }

      try {
        return JSON.parse(cache) as PersistedClient;
      } catch {
        window.localStorage.removeItem(CACHE_KEY);
        return undefined;
      }
    },
    removeClient: async () => {
      if (typeof window === "undefined") {
        return;
      }

      window.localStorage.removeItem(CACHE_KEY);
    },
  })
  );

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ maxAge: ONE_DAY_MS, persister }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
