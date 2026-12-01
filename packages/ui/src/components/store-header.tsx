import type { ComponentType, ReactNode } from 'react';
import { ShoppingBag, Zap } from 'lucide-react';
import type { AppLinkProps } from '../types.ts';
import { StackSwitcher } from './stack-switcher.tsx';

export interface StoreHeaderProps {
  Link: ComponentType<AppLinkProps>;
  stackId: 'next-ssr' | 'next-csr' | 'vite-csr';
  stackLabel: string;
  cartCountSlot: ReactNode;
}

const STACK_BADGE_STYLES: Record<'next-ssr' | 'next-csr' | 'vite-csr', string> = {
  'next-ssr': 'border-blue-200 bg-blue-50 text-blue-700',
  'next-csr': 'border-violet-200 bg-violet-50 text-violet-700',
  'vite-csr': 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export const StoreHeader = ({
  Link,
  stackId,
  stackLabel,
  cartCountSlot,
}: StoreHeaderProps) => (
  <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
          data-testid="nav-brand"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Zap className="h-4 w-4" />
          </span>
          <span>VELOCE</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
          <Link
            href="/"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            data-testid="nav-home"
          >
            Home
          </Link>
          <Link
            href="/catalog"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            data-testid="nav-catalog"
          >
            Catalog
          </Link>
          <Link
            href="/products/aurora-pro-headphones"
            className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
            data-testid="nav-flagship"
          >
            Flagship
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STACK_BADGE_STYLES[stackId]}`}
          data-testid="stack-badge"
        >
          {stackLabel}
        </span>

        <StackSwitcher currentStackId={stackId} />

        <Link
          href="/cart"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 shadow-2xs transition-colors hover:bg-slate-50"
          data-testid="nav-cart"
        >
          <ShoppingBag className="h-4 w-4 text-slate-700" />
          <span>Cart</span>
          {cartCountSlot}
        </Link>
      </div>
    </div>
  </header>
);
