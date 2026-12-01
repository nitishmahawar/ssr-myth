import { Suspense } from 'react';
import { fetchHome } from '@ssr-myth/api-client';
import {
  CategoryGrid,
  HeroSection,
  HomeSkeleton,
  ProductGrid,
} from '@ssr-myth/ui';
import { NextImageAdapter, NextLinkAdapter } from '@/components/next-adapters';
import { SsrAddToCartButton } from '@/components/product-actions-client';

export const dynamic = 'force-dynamic';

const HomeContent = async () => {
  const data = await fetchHome({ cache: 'no-store' });

  return (
    <div data-primary-ready="true" data-full-ready="true" data-testid="home-content">
      <HeroSection hero={data.hero} Link={NextLinkAdapter} Image={NextImageAdapter} />
      <CategoryGrid categories={data.featuredCategories} Link={NextLinkAdapter} />

      <section className="mt-12">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Trending Hardware</h2>
            <p className="mt-1 text-sm text-slate-500">
              Top benchmarked gear rendered via React Server Components.
            </p>
          </div>
          <NextLinkAdapter
            href="/catalog"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Explore catalog
          </NextLinkAdapter>
        </div>

        <div className="mt-5">
          <ProductGrid
            products={data.trendingProducts}
            Link={NextLinkAdapter}
            Image={NextImageAdapter}
            prioritizeFirst={false}
            renderProductAction={(product) => (
              <SsrAddToCartButton productId={product.id} compact={true} />
            )}
          />
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-5">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Flash Deals</h2>
          <p className="mt-1 text-sm text-slate-500">Limited-run markdowns synced across apps.</p>
        </div>
        <ProductGrid
          products={data.flashDeals}
          Link={NextLinkAdapter}
          Image={NextImageAdapter}
          renderProductAction={(product) => (
            <SsrAddToCartButton productId={product.id} compact={true} />
          )}
        />
      </section>
    </div>
  );
};

const HomePage = () => (
  <Suspense fallback={<HomeSkeleton />}>
    <HomeContent />
  </Suspense>
);

export default HomePage;
