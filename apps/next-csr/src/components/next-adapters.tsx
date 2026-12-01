'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { AppImageProps, AppLinkProps } from '@ssr-myth/ui';

export const NextLinkAdapter = ({
  href,
  className,
  children,
  prefetch,
  ariaLabel,
  onClick,
  'data-testid': dataTestId,
}: AppLinkProps) => (
  <Link
    href={href}
    className={className}
    prefetch={prefetch}
    aria-label={ariaLabel}
    onClick={onClick}
    data-testid={dataTestId}
  >
    {children}
  </Link>
);

export const NextImageAdapter = ({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
  sizes,
}: AppImageProps) => (
  <Image
    src={src}
    alt={alt}
    width={width}
    height={height}
    priority={priority}
    className={className}
    sizes={sizes}
  />
);
