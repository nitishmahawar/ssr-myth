export interface AppUrlMap {
  nextSsr: string;
  nextCsr: string;
  viteCsr: string;
  api: string;
}

const resolveApiBaseUrl = (): string => {
  const proc = (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  if (proc?.env) {
    if (proc.env.API_INTERNAL_URL) {
      return proc.env.API_INTERNAL_URL;
    }
    if (proc.env.NEXT_PUBLIC_API_URL) {
      return proc.env.NEXT_PUBLIC_API_URL;
    }
  }
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv && metaEnv.VITE_API_URL) {
    return metaEnv.VITE_API_URL;
  }
  return 'http://localhost:4000';
};

export const API_BASE_URL = resolveApiBaseUrl();

export const APP_URLS: AppUrlMap = {
  nextSsr: 'http://localhost:3001',
  nextCsr: 'http://localhost:3002',
  viteCsr: 'http://localhost:3003',
  api: API_BASE_URL,
};

export const resolveAssetUrl = (path: string): string => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
};
