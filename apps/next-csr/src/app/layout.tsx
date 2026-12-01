import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StoreFooter, StoreHeader } from '@ssr-myth/ui';
import { CartBadgeClient } from '@/components/cart-badge-client';
import { HudWrapper } from '@/components/hud-wrapper';
import { NextLinkAdapter } from '@/components/next-adapters';
import { QueryProvider } from '@/providers/query-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'VELOCE | Next.js CSR Storefront',
  description: 'Next.js App Router static shell + TanStack Query CSR benchmark storefront.',
};

export interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps) => (
  <html lang="en">
    <body className="bg-slate-50 text-slate-900 antialiased">
      <QueryProvider>
        <StoreHeader
          Link={NextLinkAdapter}
          stackId="next-csr"
          stackLabel="Next.js CSR"
          cartCountSlot={<CartBadgeClient />}
        />
        <main className="mx-auto min-h-[calc(100vh-14rem)] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
        <StoreFooter Link={NextLinkAdapter} stackLabel="Next.js 15 + TanStack Query (CSR)" />
        <HudWrapper />
      </QueryProvider>
    </body>
  </html>
);

export default RootLayout;
