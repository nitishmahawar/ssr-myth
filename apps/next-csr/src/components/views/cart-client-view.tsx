'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  cartQueryOptions,
  queryKeys,
  removeCartItem,
  updateCartItem,
} from '@ssr-myth/api-client';
import { CartItemControls, CartSkeleton, CartView } from '@ssr-myth/ui';
import { NextImageAdapter, NextLinkAdapter } from '@/components/next-adapters';

export const CartClientView = () => {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery(cartQueryOptions());

  const updateMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      updateCartItem(productId, { quantity }),
    onSuccess: (nextCart) => queryClient.setQueryData(queryKeys.cart, nextCart),
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => removeCartItem(productId),
    onSuccess: (nextCart) => queryClient.setQueryData(queryKeys.cart, nextCart),
  });

  if (isPending) {
    return <CartSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Failed to load cart.
      </div>
    );
  }

  return (
    <CartView
      cart={data}
      Link={NextLinkAdapter}
      Image={NextImageAdapter}
      renderItemControls={(item) => (
        <CartItemControls
          productId={item.productId}
          quantity={item.quantity}
          stock={item.stock}
          onUpdateQuantity={async (productId, nextQuantity) => {
            await updateMutation.mutateAsync({ productId, quantity: nextQuantity });
          }}
          onRemove={async (productId) => {
            await removeMutation.mutateAsync(productId);
          }}
        />
      )}
    />
  );
};
