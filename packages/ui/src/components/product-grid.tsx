import type { ComponentType, ReactNode } from 'react';
import type { Product } from '@ssr-myth/api-client';
import type { AppImageProps, AppLinkProps } from '../types.ts';
import { ProductCard } from './product-card.tsx';

export interface ProductGridProps {
  products: Product[];
  Link: ComponentType<AppLinkProps>;
  Image: ComponentType<AppImageProps>;
  prioritizeFirst?: boolean;
  renderProductAction?: (product: Product) => ReactNode;
}

export const ProductGrid = ({
  products,
  Link,
  Image,
  prioritizeFirst = false,
  renderProductAction,
}: ProductGridProps) => {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <p className="text-base font-semibold text-slate-900">No matching products found</p>
        <p className="mt-1 text-sm text-slate-500">
          Try clearing your search query or adjusting category and price filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          Link={Link}
          Image={Image}
          priority={prioritizeFirst && index < 2}
          actionSlot={renderProductAction ? renderProductAction(product) : undefined}
        />
      ))}
    </div>
  );
};
