import type { ComponentType, ReactNode } from 'react';

export interface AppLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
  prefetch?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
  'data-testid'?: string;
}

export interface AppImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
  sizes?: string;
}

export interface StoreRenderAdapters {
  Link: ComponentType<AppLinkProps>;
  Image: ComponentType<AppImageProps>;
}

export interface StackMeta {
  stackId: 'next-ssr' | 'next-csr' | 'vite-csr';
  stackLabel: string;
  badgeClassName: string;
}
