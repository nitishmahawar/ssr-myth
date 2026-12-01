import type { ComponentType, ReactNode } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { resolveAssetUrl } from '@ssr-myth/api-client';
import type { CartItem, CartResponse } from '@ssr-myth/api-client';
import { formatUsd } from '../formatters.ts';
import type { AppImageProps, AppLinkProps } from '../types.ts';

export interface CartViewProps {
  cart: CartResponse;
  Link: ComponentType<AppLinkProps>;
  Image: ComponentType<AppImageProps>;
  renderItemControls: (item: CartItem) => ReactNode;
}

export const CartView = ({
  cart,
  Link,
  Image,
  renderItemControls,
}: CartViewProps) => (
  <div data-primary-ready="true" data-full-ready="true" data-testid="cart-view">
    <div className="flex items-end justify-between border-b border-slate-200 pb-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Shopping Cart
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {cart.totalQuantity} {cart.totalQuantity === 1 ? 'item' : 'items'} synced with the shared
          API server.
        </p>
      </div>
      <Link
        href="/catalog"
        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        Continue shopping
      </Link>
    </div>

    {cart.items.length === 0 ? (
      <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
        <p className="mt-3 text-base font-semibold text-slate-900">Your cart is empty</p>
        <p className="mt-1 text-sm text-slate-500">
          Add studio hardware from the catalog to test mutations across stacks.
        </p>
        <Link
          href="/catalog"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Explore Catalog
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    ) : (
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {cart.items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <Link
                  href={`/products/${item.slug}`}
                  className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100"
                >
                  <Image
                    src={resolveAssetUrl(item.imageUrl)}
                    alt={item.title}
                    width={640}
                    height={480}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div>
                  <span className="text-xs font-medium text-slate-400">{item.categoryName}</span>
                  <Link
                    href={`/products/${item.slug}`}
                    className="block text-sm font-semibold text-slate-900 hover:text-blue-600"
                  >
                    {item.title}
                  </Link>
                  <div className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
                    {formatUsd(item.price)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                {renderItemControls(item)}
                <div className="w-20 text-right text-sm font-bold text-slate-900 tabular-nums">
                  {formatUsd(item.price * item.quantity)}
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">Order Summary</h2>
            <dl className="mt-4 space-y-3 border-b border-slate-100 pb-4 text-sm tabular-nums">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-semibold text-slate-900">{formatUsd(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Shipping</dt>
                <dd className="font-semibold text-emerald-700">
                  {cart.shipping === 0 ? 'Free' : formatUsd(cart.shipping)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-between text-base font-bold text-slate-900 tabular-nums">
              <span>Total</span>
              <span>{formatUsd(cart.total)}</span>
            </div>
            <button
              type="button"
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
            >
              Benchmark Checkout Ready
            </button>
          </div>
        </aside>
      </div>
    )}
  </div>
);
