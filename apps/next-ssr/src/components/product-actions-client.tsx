'use client';

import type { CreateReviewInput } from '@ssr-myth/api-client';
import { AddToCartButton, CartItemControls, ReviewForm } from '@ssr-myth/ui';
import {
  addToCartAction,
  removeCartItemAction,
  submitReviewAction,
  updateCartItemAction,
} from '@/actions/store-actions';

export interface SsrAddToCartProps {
  productId: string;
  compact?: boolean;
}

export const SsrAddToCartButton = ({ productId, compact = false }: SsrAddToCartProps) => (
  <AddToCartButton
    compact={compact}
    onAdd={async () => {
      await addToCartAction(productId, 1);
    }}
  />
);

export interface SsrReviewFormProps {
  slug: string;
}

export const SsrReviewForm = ({ slug }: SsrReviewFormProps) => (
  <ReviewForm
    onSubmitReview={async (input: CreateReviewInput) => {
      await submitReviewAction(slug, input);
    }}
  />
);

export interface SsrCartItemControlsProps {
  productId: string;
  quantity: number;
  stock: number;
}

export const SsrCartItemControls = ({
  productId,
  quantity,
  stock,
}: SsrCartItemControlsProps) => (
  <CartItemControls
    productId={productId}
    quantity={quantity}
    stock={stock}
    onUpdateQuantity={async (id, nextQuantity) => {
      await updateCartItemAction(id, nextQuantity);
    }}
    onRemove={async (id) => {
      await removeCartItemAction(id);
    }}
  />
);
