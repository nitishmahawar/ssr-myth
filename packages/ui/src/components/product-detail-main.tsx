import type { ComponentType, ReactNode } from 'react';
import { ArrowLeft, ShieldCheck, Star, Truck } from 'lucide-react';
import { resolveAssetUrl } from '@ssr-myth/api-client';
import type { Product } from '@ssr-myth/api-client';
import { formatUsd } from '../formatters.ts';
import type { AppImageProps, AppLinkProps } from '../types.ts';

export interface ProductDetailMainProps {
  product: Product;
  Link: ComponentType<AppLinkProps>;
  Image: ComponentType<AppImageProps>;
  actionSlot: ReactNode;
}

export const ProductDetailMain = ({
  product,
  Link,
  Image,
  actionSlot,
}: ProductDetailMainProps) => (
  <div data-primary-ready="true" data-testid="product-detail-primary">
    <div className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-500">
      <Link href="/catalog" className="inline-flex items-center gap-1 hover:text-slate-900">
        <ArrowLeft className="h-3.5 w-3.5" />
        Catalog
      </Link>
      <span>/</span>
      <Link
        href={`/catalog?category=${encodeURIComponent(product.category)}`}
        className="hover:text-slate-900"
      >
        {product.categoryName}
      </Link>
      <span>/</span>
      <span className="truncate text-slate-900">{product.title}</span>
    </div>

    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <Image
            src={resolveAssetUrl(product.imageUrl)}
            alt={product.title}
            width={640}
            height={480}
            priority={true}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
      </div>

      <div className="flex flex-col lg:col-span-6">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {product.categoryName}
          </span>
          {product.badge ? (
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              {product.badge}
            </span>
          ) : null}
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {product.title}
        </h1>

        <div className="mt-3 flex items-center gap-3 text-sm">
          <div className="inline-flex items-center gap-1 font-semibold text-slate-900">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
          <span className="text-slate-400">|</span>
          <span className="text-slate-600">{product.reviewCount} verified reviews</span>
          <span className="text-slate-400">|</span>
          <span className="font-medium text-emerald-700">{product.stock} in stock</span>
        </div>

        <div className="mt-6 flex items-baseline gap-3 tabular-nums">
          <span className="text-3xl font-bold text-slate-900">{formatUsd(product.price)}</span>
          {product.originalPrice ? (
            <span className="text-lg text-slate-400 line-through">
              {formatUsd(product.originalPrice)}
            </span>
          ) : null}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-600">{product.description}</p>

        <div className="mt-7 flex flex-wrap items-center gap-4">{actionSlot}</div>

        <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-blue-600" />
            <span>Free express shipping over $250</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>2-year hardware replacement</span>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Technical Specifications
          </div>
          <dl className="divide-y divide-slate-100">
            {product.specs.map((spec) => (
              <div key={spec.label} className="grid grid-cols-2 px-4 py-2.5 text-sm">
                <dt className="font-medium text-slate-500">{spec.label}</dt>
                <dd className="text-right font-semibold text-slate-900">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  </div>
);
