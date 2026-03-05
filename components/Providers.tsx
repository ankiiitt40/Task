/**
 * components/Providers.tsx
 *
 * Client-side providers wrapper.
 * TanStack Query requires a QueryClientProvider at the root.
 * We create the QueryClient with sensible defaults here.
 */

'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  // useState ensures a single QueryClient instance per component lifecycle
  // (avoids sharing state between server renders in Next.js)
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Don't refetch on window focus in development (less noise)
            refetchOnWindowFocus: false,
            // Retry failed requests once before showing an error
            retry: 1,
            // Consider data stale after 30 seconds
            staleTime: 30_000,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Shows TanStack Query devtools in development mode only */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
