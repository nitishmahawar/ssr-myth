'use client';

import { useEffect, useState } from 'react';
import { APP_URLS } from '@ssr-myth/api-client';

export interface StackSwitcherProps {
  currentStackId: 'next-ssr' | 'next-csr' | 'vite-csr';
}

const STACK_OPTIONS: Array<{
  id: 'next-ssr' | 'next-csr' | 'vite-csr';
  label: string;
  baseUrl: string;
}> = [
  { id: 'next-ssr', label: 'Next SSR', baseUrl: APP_URLS.nextSsr },
  { id: 'next-csr', label: 'Next CSR', baseUrl: APP_URLS.nextCsr },
  { id: 'vite-csr', label: 'Vite CSR', baseUrl: APP_URLS.viteCsr },
];

export const StackSwitcher = ({ currentStackId }: StackSwitcherProps) => {
  const [currentPath, setCurrentPath] = useState('/');

  useEffect(() => {
    setCurrentPath(`${window.location.pathname}${window.location.search}`);
  }, []);

  return (
    <div className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-100 p-1 lg:flex">
      {STACK_OPTIONS.map((item) => {
        const active = item.id === currentStackId;
        return (
          <a
            key={item.id}
            href={`${item.baseUrl}${currentPath}`}
            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-white hover:text-slate-900'
            }`}
          >
            {item.label}
          </a>
        );
      })}
    </div>
  );
};
