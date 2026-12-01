'use client';

import { useTransition } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';

export interface CartItemControlsProps {
  productId: string;
  quantity: number;
  stock: number;
  onUpdateQuantity: (productId: string, nextQuantity: number) => Promise<void>;
  onRemove: (productId: string) => Promise<void>;
}

export const CartItemControls = ({
  productId,
  quantity,
  stock,
  onUpdateQuantity,
  onRemove,
}: CartItemControlsProps) => {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3">
      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
        <button
          type="button"
          disabled={isPending || quantity <= 1}
          onClick={() => startTransition(() => onUpdateQuantity(productId, quantity - 1))}
          aria-label="Decrease quantity"
          className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-8 text-center text-xs font-semibold text-slate-900 tabular-nums">
          {quantity}
        </span>
        <button
          type="button"
          disabled={isPending || quantity >= stock}
          onClick={() => startTransition(() => onUpdateQuantity(productId, quantity + 1))}
          aria-label="Increase quantity"
          className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => onRemove(productId))}
        aria-label="Remove item"
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span>Remove</span>
      </button>
    </div>
  );
};
