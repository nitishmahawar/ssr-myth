export const HomeSkeleton = () => (
  <div className="animate-pulse space-y-12" aria-busy="true" aria-label="Loading storefront">
    <div className="h-[400px] w-full rounded-2xl bg-slate-200" />
    <div>
      <div className="h-6 w-44 rounded bg-slate-200" />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-36 rounded-xl bg-slate-200" />
        ))}
      </div>
    </div>
    <div>
      <div className="h-6 w-48 rounded bg-slate-200" />
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-80 rounded-xl bg-slate-200" />
        ))}
      </div>
    </div>
  </div>
);

export const CatalogGridSkeleton = () => (
  <div className="mt-6 animate-pulse grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
    {Array.from({ length: 12 }).map((_, i) => (
      <div key={i} className="h-80 rounded-xl bg-slate-200" />
    ))}
  </div>
);

export const ProductDetailSkeleton = () => (
  <div className="animate-pulse" aria-busy="true">
    <div className="mb-6 h-4 w-64 rounded bg-slate-200" />
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="aspect-[4/3] rounded-2xl bg-slate-200 lg:col-span-6" />
      <div className="space-y-4 lg:col-span-6">
        <div className="h-6 w-32 rounded-full bg-slate-200" />
        <div className="h-10 w-3/4 rounded bg-slate-200" />
        <div className="h-5 w-48 rounded bg-slate-200" />
        <div className="h-9 w-28 rounded bg-slate-200" />
        <div className="h-20 w-full rounded bg-slate-200" />
        <div className="h-12 w-40 rounded-xl bg-slate-200" />
        <div className="h-44 w-full rounded-xl bg-slate-200" />
      </div>
    </div>
  </div>
);

export const ReviewsSkeleton = () => (
  <div className="mt-14 animate-pulse border-t border-slate-200 pt-10" aria-busy="true">
    <div className="h-6 w-48 rounded bg-slate-200" />
    <div className="mt-6 grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 rounded-xl bg-slate-200" />
        ))}
      </div>
      <div className="h-64 rounded-xl bg-slate-200 lg:col-span-5" />
    </div>
  </div>
);

export const RecommendationsSkeleton = () => (
  <div className="mt-14 animate-pulse border-t border-slate-200 pt-10" aria-busy="true">
    <div className="h-6 w-52 rounded bg-slate-200" />
    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-80 rounded-xl bg-slate-200" />
      ))}
    </div>
  </div>
);

export const CartSkeleton = () => (
  <div className="animate-pulse space-y-6" aria-busy="true">
    <div className="h-12 w-64 rounded bg-slate-200" />
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-slate-200" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-slate-200 lg:col-span-4" />
    </div>
  </div>
);
