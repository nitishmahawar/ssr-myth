import type { ComponentType, ReactNode } from 'react';
import { Star } from 'lucide-react';
import { resolveAssetUrl } from '@ssr-myth/api-client';
import type { Product } from '@ssr-myth/api-client';
import { formatUsd } from '../formatters.ts';
import type { AppImageProps, AppLinkProps } from '../types.ts';

export interface ProductCardProps {
  product: Product;
  Link: ComponentType<AppLinkProps>;
  Image: ComponentType<AppImageProps>;
  priority?: boolean;
  actionSlot?: ReactNode;
}

export const ProductCard = ({
  product,
  Link,
  Image,
  priority = false,
  actionSlot,
}: ProductCardProps) => {
  const productHref = `/products/${product.slug}`;

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:border-slate-300 hover:shadow-md"
      data-testid={`product-card-${product.slug}`}
    >
      <Link href={productHref} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <Image
          src={resolveAssetUrl(product.imageUrl)}
          alt={product.title}
          width={640}
          height={480}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            {product.badge}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-slate-400">({product.reviewCount})</span>
          </span>
        </div>

        <Link
          href={productHref}
          className="mt-1.5 line-clamp-1 font-semibold text-slate-900 hover:text-blue-600"
        >
          {product.title}
        </Link>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {product.shortDescription}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-bold text-slate-900">{formatUsd(product.price)}</span>
            {product.originalPrice ? (
              <span className="text-xs text-slate-400 line-through">
                {formatUsd(product.originalPrice)}
              </span>
            ) : null}
          </div>
          {actionSlot}
        </div>
      </div>
    </article>
  );
};
