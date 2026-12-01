import type { ReactNode } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import type { ProductReview } from '@ssr-myth/api-client';
import { formatDateShort } from '../formatters.ts';

export interface ProductReviewsSectionProps {
  averageRating: number;
  totalCount: number;
  reviews: ProductReview[];
  formSlot?: ReactNode;
}

export const ProductReviewsSection = ({
  averageRating,
  totalCount,
  reviews,
  formSlot,
}: ProductReviewsSectionProps) => (
  <section
    className="mt-14 border-t border-slate-200 pt-10"
    data-reviews-ready="true"
    data-testid="product-reviews-section"
  >
    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Customer Reviews</h2>
        <p className="mt-1 text-sm text-slate-500">
          Streamed independently from secondary endpoint (
          <span className="font-semibold text-slate-700">
            {averageRating.toFixed(1)} / 5.0
          </span>{' '}
          across {totalCount} reviews)
        </p>
      </div>
    </div>

    <div className="mt-6 grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">{review.author}</span>
                {review.verifiedPurchase ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </span>
                ) : null}
              </div>
              <span className="text-xs text-slate-400">{formatDateShort(review.createdAt)}</span>
            </div>

            <div className="mt-2 flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`h-3.5 w-3.5 ${
                    idx < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                  }`}
                />
              ))}
            </div>

            <h3 className="mt-2 text-sm font-semibold text-slate-900">{review.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{review.comment}</p>
          </article>
        ))}
      </div>

      {formSlot ? <div className="lg:col-span-5">{formSlot}</div> : null}
    </div>
  </section>
);
