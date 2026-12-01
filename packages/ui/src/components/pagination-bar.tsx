import type { ComponentType } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildCatalogQueryString } from '@ssr-myth/api-client';
import type { CatalogPagination, CatalogQueryParams } from '@ssr-myth/api-client';
import type { AppLinkProps } from '../types.ts';

export interface PaginationBarProps {
  pagination: CatalogPagination;
  params: CatalogQueryParams;
  Link: ComponentType<AppLinkProps>;
}

const buildPageHref = (params: CatalogQueryParams, targetPage: number): string =>
  `/catalog${buildCatalogQueryString({ ...params, page: targetPage })}`;

export const PaginationBar = ({ pagination, params, Link }: PaginationBarProps) => {
  if (pagination.totalPages <= 1) {
    return null;
  }

  const pages: number[] = [];
  const start = Math.max(1, pagination.page - 2);
  const end = Math.min(pagination.totalPages, pagination.page + 2);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  return (
    <nav
      className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6"
      aria-label="Pagination"
    >
      <div className="text-xs font-medium text-slate-500 tabular-nums">
        Page {pagination.page} of {pagination.totalPages}
      </div>

      <div className="flex items-center gap-1.5">
        {pagination.page > 1 ? (
          <Link
            href={buildPageHref(params, pagination.page - 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </Link>
        ) : (
          <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 text-xs font-semibold text-slate-300">
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </span>
        )}

        {pages.map((p) => (
          <Link
            key={p}
            href={buildPageHref(params, p)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-colors ${
              p === pagination.page
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {p}
          </Link>
        ))}

        {pagination.page < pagination.totalPages ? (
          <Link
            href={buildPageHref(params, pagination.page + 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <span className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-100 bg-slate-50 px-3 text-xs font-semibold text-slate-300">
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
    </nav>
  );
};
