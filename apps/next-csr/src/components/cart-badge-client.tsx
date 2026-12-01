'use client';

import { useQuery } from '@tanstack/react-query';
import { cartQueryOptions } from '@ssr-myth/api-client';

export const CartBadgeClient = () => {
  const { data } = useQuery(cartQueryOptions());

  return (
    <span
      className="rounded-full bg-violet-600 px-2 py-0.5 text-xs font-bold text-white tabular-nums"
      data-testid="cart-count-badge"
    >
      {data?.totalQuantity ?? '-'}
    </span>
  );
};
