'use server';

import { revalidatePath } from 'next/cache';
import {
  addCartItem,
  removeCartItem,
  submitProductReview,
  updateCartItem,
} from '@ssr-myth/api-client';
import type { CreateReviewInput } from '@ssr-myth/api-client';

export const addToCartAction = async (productId: string, quantity = 1): Promise<void> => {
  await addCartItem({ productId, quantity });
  revalidatePath('/cart');
  revalidatePath('/', 'layout');
};

export const updateCartItemAction = async (productId: string, quantity: number): Promise<void> => {
  await updateCartItem(productId, { quantity });
  revalidatePath('/cart');
  revalidatePath('/', 'layout');
};

export const removeCartItemAction = async (productId: string): Promise<void> => {
  await removeCartItem(productId);
  revalidatePath('/cart');
  revalidatePath('/', 'layout');
};

export const submitReviewAction = async (
  slug: string,
  input: CreateReviewInput,
): Promise<void> => {
  await submitProductReview(slug, input);
  revalidatePath(`/products/${slug}`);
};
