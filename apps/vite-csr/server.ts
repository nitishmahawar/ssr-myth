import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { compress } from 'hono/compress';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(currentDir, 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

const app = new Hono();
app.use('*', compress());

app.get('*', async (c) => {
  const reqPath = c.req.path === '/' ? '/index.html' : c.req.path;
  const resolved = path.resolve(distDir, `.${reqPath}`);

  if (resolved.startsWith(distDir)) {
    try {
      const fileStat = await stat(resolved);
      if (fileStat.isFile()) {
        const ext = path.extname(resolved);
        const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
        const isHashedAsset = reqPath.startsWith('/assets/');
        c.header(
          'Cache-Control',
          isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
        );
        c.header('Content-Type', contentType);
        const data = await readFile(resolved);
        return c.body(new Uint8Array(data));
      }
    } catch {
      // Fallback to index.html for SPA routes
    }
  }

  const indexHtml = await readFile(path.join(distDir, 'index.html'));
  c.header('Cache-Control', 'no-cache');
  c.header('Content-Type', 'text/html; charset=utf-8');
  return c.body(new Uint8Array(indexHtml));
});

const port = Number(process.env.PORT ?? 3003);
console.log(`[vite-csr] serving production dist on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
