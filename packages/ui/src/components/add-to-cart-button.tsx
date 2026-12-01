'use client';

import { useState, useTransition } from 'react';
import { Check, Loader2, ShoppingCart } from 'lucide-react';

export interface AddToCartButtonProps {
  onAdd: () => Promise<void>;
  compact?: boolean;
  label?: string;
}

export const AddToCartButton = ({
  onAdd,
  compact = false,
  label = 'Add to Cart',
}: AddToCartButtonProps) => {
  const [isPending, startTransition] = useTransition();
  const [justAdded, setJustAdded] = useState(false);

  const handleClick = () => {
    startTransition(async () => {
      await onAdd();
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={
        compact
          ? 'inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-60'
          : 'inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60 sm:w-auto'
      }
      data-testid="add-to-cart-button"
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : justAdded ? (
        <Check className="h-4 w-4" />
      ) : (
        <ShoppingCart className="h-4 w-4" />
      )}
      <span>{justAdded ? 'Added' : label}</span>
    </button>
  );
};
