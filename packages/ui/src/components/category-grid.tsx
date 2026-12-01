import type { ComponentType } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Category } from '@ssr-myth/api-client';
import type { AppLinkProps } from '../types.ts';

export interface CategoryGridProps {
  categories: Category[];
  Link: ComponentType<AppLinkProps>;
}

export const CategoryGrid = ({ categories, Link }: CategoryGridProps) => (
  <section className="mt-12">
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Shop by Category</h2>
        <p className="mt-1 text-sm text-slate-500">Six hardware lines with deterministic inventory.</p>
      </div>
      <Link
        href="/catalog"
        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        View all 120 items
      </Link>
    </div>

    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/catalog?category=${encodeURIComponent(category.slug)}`}
          className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
          data-testid={`category-card-${category.slug}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: category.accentColor }}
              />
              <h3 className="font-semibold text-slate-900">{category.name}</h3>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-700" />
          </div>
          <p className="mt-2 text-sm text-slate-600">{category.description}</p>
          <div className="mt-4 text-xs font-medium text-slate-400">
            {category.productCount} products
          </div>
        </Link>
      ))}
    </div>
  </section>
);
