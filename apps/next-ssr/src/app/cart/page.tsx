import { Suspense } from 'react';
import { fetchCart } from '@ssr-myth/api-client';
import { CartSkeleton, CartView } from '@ssr-myth/ui';
import { NextImageAdapter, NextLinkAdapter } from '@/components/next-adapters';
import { SsrCartItemControls } from '@/components/product-actions-client';

export const dynamic = 'force-dynamic';

const CartContent = async () => {
  const cart = await fetchCart({ cache: 'no-store' });

  return (
    <CartView
      cart={cart}
      Link={NextLinkAdapter}
      Image={NextImageAdapter}
      renderItemControls={(item) => (
        <SsrCartItemControls
          productId={item.productId}
          quantity={item.quantity}
          stock={item.stock}
        />
      )}
    />
  );
};

const CartPage = () => (
  <Suspense fallback={<CartSkeleton />}>
    <CartContent />
  </Suspense>
);

export default CartPage;
