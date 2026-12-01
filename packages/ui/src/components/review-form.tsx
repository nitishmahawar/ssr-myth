'use client';

import { useState, useTransition } from 'react';
import { Loader2, Send } from 'lucide-react';
import type { CreateReviewInput } from '@ssr-myth/api-client';

export interface ReviewFormProps {
  onSubmitReview: (input: CreateReviewInput) => Promise<void>;
}

export const ReviewForm = ({ onSubmitReview }: ReviewFormProps) => {
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !comment.trim()) {
      return;
    }
    startTransition(async () => {
      await onSubmitReview({
        author: author.trim() || 'Benchmark Reviewer',
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      setTitle('');
      setComment('');
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 2000);
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
    >
      <h3 className="text-sm font-bold text-slate-900">Write a Review</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
        />
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value={5}>5 Stars - Outstanding</option>
          <option value={4}>4 Stars - Very Good</option>
          <option value={3}>3 Stars - Solid</option>
          <option value={2}>2 Stars - Fair</option>
          <option value={1}>1 Star - Poor</option>
        </select>
      </div>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Headline"
        required
        className="mt-3 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
      />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share latency, ergonomics, or build notes..."
        rows={3}
        required
        className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
      />
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-emerald-700">
          {submitted ? 'Review published to shared API.' : ''}
        </span>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          Submit Review
        </button>
      </div>
    </form>
  );
};
