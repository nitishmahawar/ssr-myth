import type { ComponentType } from 'react';
import type { Product } from '@ssr-myth/api-client';
import type { AppImageProps, AppLinkProps } from '../types.ts';
import { ProductGrid } from './product-grid.tsx';

export interface ProductRecommendationsSectionProps {
  items: Product[];
  Link: ComponentType<AppLinkProps>;
  Image: ComponentType<AppImageProps>;
}

export const ProductRecommendationsSection = ({
  items,
  Link,
  Image,
}: ProductRecommendationsSectionProps) => (
  <section
    className="mt-14 border-t border-slate-200 pt-10"
    data-recommendations-ready="true"
    data-testid="product-recommendations-section"
  >
    <div className="mb-5">
      <h2 className="text-xl font-bold tracking-tight text-slate-900">Recommended Hardware</h2>
      <p className="mt-1 text-sm text-slate-500">
        Complementary gear fetched from the recommendations endpoint.
      </p>
    </div>
    <ProductGrid products={items} Link={Link} Image={Image} />
  </section>
);
