import type { ComponentType } from 'react';
import { ArrowRight } from 'lucide-react';
import { resolveAssetUrl } from '@ssr-myth/api-client';
import type { HeroBanner } from '@ssr-myth/api-client';
import type { AppImageProps, AppLinkProps } from '../types.ts';

export interface HeroSectionProps {
  hero: HeroBanner;
  Link: ComponentType<AppLinkProps>;
  Image: ComponentType<AppImageProps>;
}

export const HeroSection = ({ hero, Link, Image }: HeroSectionProps) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white shadow-sm">
    <div className="grid items-center gap-8 lg:grid-cols-12">
      <div className="p-8 sm:p-10 lg:col-span-6 lg:p-12">
        <span className="inline-flex items-center rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200">
          {hero.badge}
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {hero.title}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
          {hero.subtitle}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href={hero.ctaHref}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
            data-testid="hero-cta"
          >
            <span>{hero.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/products/aurora-pro-headphones"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800"
          >
            Inspect Flagship
          </Link>
        </div>
      </div>

      <div className="relative h-64 w-full sm:h-80 lg:col-span-6 lg:h-[400px]">
        <Image
          src={resolveAssetUrl(hero.imageUrl)}
          alt={hero.title}
          width={1280}
          height={520}
          priority={true}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  </section>
);
