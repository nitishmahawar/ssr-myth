import { Link } from '@tanstack/react-router';
import type { AppImageProps, AppLinkProps } from '@ssr-myth/ui';

const parseSearchObject = (searchStr: string | undefined): Record<string, string> | undefined => {
  if (!searchStr) {
    return undefined;
  }
  const params = new URLSearchParams(searchStr);
  const result: Record<string, string> = {};
  for (const [key, value] of params.entries()) {
    result[key] = value;
  }
  return result;
};

export const ViteLinkAdapter = ({
  href,
  className,
  children,
  prefetch,
  ariaLabel,
  onClick,
  'data-testid': dataTestId,
}: AppLinkProps) => {
  const [pathname, searchStr] = href.split('?');
  const searchObj = parseSearchObject(searchStr);

  return (
    <Link
      to={(pathname || '/') as never}
      search={searchObj as never}
      preload={prefetch === false ? false : 'intent'}
      className={className}
      aria-label={ariaLabel}
      onClick={onClick}
      data-testid={dataTestId}
    >
      {children}
    </Link>
  );
};

export const ViteImageAdapter = ({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
  sizes,
}: AppImageProps) => (
  <img
    src={src}
    alt={alt}
    width={width}
    height={height}
    loading={priority ? 'eager' : 'lazy'}
    decoding={priority ? 'sync' : 'async'}
    fetchPriority={priority ? 'high' : 'auto'}
    sizes={sizes}
    className={className}
  />
);
