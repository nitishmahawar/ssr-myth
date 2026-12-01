import type { ComponentType } from 'react';
import type { AppLinkProps } from '../types.ts';

export interface StoreFooterProps {
  Link: ComponentType<AppLinkProps>;
  stackLabel: string;
}

export const StoreFooter = ({ Link, stackLabel }: StoreFooterProps) => (
  <footer className="mt-16 border-t border-slate-200 bg-white">
    <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
      <div>
        <span className="font-semibold text-slate-900">VELOCE Benchmark Store</span>
        <span className="mx-2 text-slate-300">|</span>
        <span>Running on {stackLabel}</span>
      </div>
      <div className="flex items-center gap-5">
        <Link href="/" className="hover:text-slate-900">
          Home
        </Link>
        <Link href="/catalog" className="hover:text-slate-900">
          Catalog
        </Link>
        <Link href="/cart" className="hover:text-slate-900">
          Cart
        </Link>
      </div>
    </div>
  </footer>
);
