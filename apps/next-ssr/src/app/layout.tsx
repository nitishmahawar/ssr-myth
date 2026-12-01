import type { Metadata } from 'next';
import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { fetchCart } from '@ssr-myth/api-client';
import { StoreFooter, StoreHeader } from '@ssr-myth/ui';
import { HudWrapper } from '@/components/hud-wrapper';
import { NextLinkAdapter } from '@/components/next-adapters';
import './globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'VELOCE | Next.js SSR Storefront',
  description: 'Next.js App Router RSC + Suspense Streaming benchmark storefront.',
};

const HeaderCartBadge = async () => {
  const cart = await fetchCart({ cache: 'no-store' }).catch(() => ({ totalQuantity: 0 }));
  return (
    <span
      className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
      data-testid="cart-count-badge"
    >
      {cart.totalQuantity}
    </span>
  );
};

export interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps) => (
  <html lang="en">
    <body className="bg-slate-50 text-slate-900 antialiased">
      <StoreHeader
        Link={NextLinkAdapter}
        stackId="next-ssr"
        stackLabel="Next.js SSR"
        cartCountSlot={
          <Suspense
            fallback={
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-600 tabular-nums">
                -
              </span>
            }
          >
            <HeaderCartBadge />
          </Suspense>
        }
      />
      <main className="mx-auto min-h-[calc(100vh-14rem)] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <StoreFooter Link={NextLinkAdapter} stackLabel="Next.js 15 App Router (RSC Streaming)" />
      <HudWrapper />
    </body>
  </html>
);

export default RootLayout;
