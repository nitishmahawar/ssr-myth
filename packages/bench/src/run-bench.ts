import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import type { Browser, CDPSession, Page } from 'playwright';

interface AppTarget {
  id: 'next-ssr' | 'next-csr' | 'vite-csr';
  label: string;
  baseUrl: string;
}

interface ColdRunMetrics {
  ttfbMs: number;
  fcpMs: number;
  lcpMs: number;
  cls: number;
  primaryReadyMs: number;
  fullReadyMs: number;
  jsTransferKb: number;
}

interface SoftNavMetrics {
  homeToCatalogMs: number;
  catalogToProductPrimaryMs: number;
  catalogToProductFullMs: number;
  productToCatalogWarmMs: number;
}

interface ScenarioRow {
  scenario: string;
  route: string;
  appId: string;
  appLabel: string;
  metrics: ColdRunMetrics;
}

interface SoftNavRow {
  appId: string;
  appLabel: string;
  metrics: SoftNavMetrics;
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(currentDir, '../../..');
const ITERATIONS = Number(process.env.BENCH_ITERATIONS ?? 5);

const APPS: AppTarget[] = [
  { id: 'next-ssr', label: 'Next.js SSR', baseUrl: 'http://localhost:3001' },
  { id: 'next-csr', label: 'Next.js CSR', baseUrl: 'http://localhost:3002' },
  { id: 'vite-csr', label: 'Vite + TanStack', baseUrl: 'http://localhost:3003' },
];

const API_URL = 'http://localhost:4000';

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const median = (values: number[]): number => {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2));
  }
  return Number(sorted[mid].toFixed(2));
};

const killProcessTree = (proc: ChildProcess | undefined): void => {
  if (!proc || !proc.pid) {
    return;
  }
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    proc.kill('SIGTERM');
  }
};

const spawnWorkspaceServer = (filter: string): ChildProcess => {
  const proc = spawn('pnpm', ['--filter', filter, 'start'], {
    cwd: repoRoot,
    shell: process.platform === 'win32',
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  proc.stderr?.on('data', (chunk: Buffer) => {
    const text = chunk.toString();
    if (text.toLowerCase().includes('error')) {
      console.error(`[${filter}] ${text.trim()}`);
    }
  });
  return proc;
};

const waitForUrl = async (url: string, label: string, timeoutMs = 45_000): Promise<void> => {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        return;
      }
    } catch {
      // Retry until ready
    }
    await sleep(400);
  }
  throw new Error(`Timed out waiting for ${label} at ${url}`);
};

const setApiLatency = async (preset: 'fast' | 'normal' | 'slow'): Promise<void> => {
  const res = await fetch(`${API_URL}/api/config/latency`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ preset }),
  });
  if (!res.ok) {
    throw new Error(`Failed to set latency preset ${preset}: ${res.status}`);
  }
};

const injectPerfObservers = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    const win = window as unknown as {
      __benchLcp: number;
      __benchCls: number;
    };
    win.__benchLcp = 0;
    win.__benchCls = 0;

    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) {
          win.__benchLcp = last.startTime;
        }
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {
      // Ignore if unsupported
    }

    try {
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<PerformanceEntry & { hadRecentInput?: boolean; value?: number }>) {
          if (!entry.hadRecentInput && typeof entry.value === 'number') {
            win.__benchCls += entry.value;
          }
        }
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });
    } catch {
      // Ignore if unsupported
    }
  });
};

const runColdLoadOnce = async (
  browser: Browser,
  url: string,
  throttled: boolean,
): Promise<ColdRunMetrics> => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  let cdp: CDPSession | null = null;
  if (throttled) {
    cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8),
      uploadThroughput: Math.round((750 * 1024) / 8),
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }

  await injectPerfObservers(page);

  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-primary-ready="true"]', { state: 'visible', timeout: 30_000 });
  const primaryReadyMs = await page.evaluate(() => performance.now());

  await page.waitForSelector('[data-full-ready="true"]', { state: 'visible', timeout: 30_000 });
  const fullReadyMs = await page.evaluate(() => performance.now());

  // Allow LCP / network entries to settle
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await sleep(150);

  const perf = await page.evaluate(() => {
    const win = window as unknown as { __benchLcp: number; __benchCls: number };
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

    let jsBytes = 0;
    for (const r of resources) {
      if (r.initiatorType === 'script' || r.name.endsWith('.js')) {
        jsBytes += r.transferSize || r.encodedBodySize || 0;
      }
    }

    return {
      ttfbMs: nav ? Math.max(0, nav.responseStart - nav.requestStart) : 0,
      fcpMs: fcpEntry ? fcpEntry.startTime : 0,
      lcpMs: win.__benchLcp || (fcpEntry ? fcpEntry.startTime : 0),
      cls: Number(win.__benchCls.toFixed(4)),
      jsTransferKb: Number((jsBytes / 1024).toFixed(1)),
    };
  });

  await context.close();

  return {
    ttfbMs: Number(perf.ttfbMs.toFixed(1)),
    fcpMs: Number(perf.fcpMs.toFixed(1)),
    lcpMs: Number(perf.lcpMs.toFixed(1)),
    cls: perf.cls,
    primaryReadyMs: Number(primaryReadyMs.toFixed(1)),
    fullReadyMs: Number(fullReadyMs.toFixed(1)),
    jsTransferKb: perf.jsTransferKb,
  };
};

const runColdScenario = async (
  browser: Browser,
  scenario: string,
  route: string,
  throttled: boolean,
): Promise<ScenarioRow[]> => {
  const rows: ScenarioRow[] = [];
  const separator = route.includes('?') ? '&' : '?';

  for (const app of APPS) {
    const runs: ColdRunMetrics[] = [];
    const targetUrl = `${app.baseUrl}${route}${separator}hud=0`;

    // 1 warmup run (e.g. Next.js image cache or JIT) excluded from median
    await runColdLoadOnce(browser, targetUrl, throttled);

    for (let i = 0; i < ITERATIONS; i += 1) {
      const m = await runColdLoadOnce(browser, targetUrl, throttled);
      runs.push(m);
    }

    rows.push({
      scenario,
      route,
      appId: app.id,
      appLabel: app.label,
      metrics: {
        ttfbMs: median(runs.map((r) => r.ttfbMs)),
        fcpMs: median(runs.map((r) => r.fcpMs)),
        lcpMs: median(runs.map((r) => r.lcpMs)),
        cls: median(runs.map((r) => r.cls)),
        primaryReadyMs: median(runs.map((r) => r.primaryReadyMs)),
        fullReadyMs: median(runs.map((r) => r.fullReadyMs)),
        jsTransferKb: median(runs.map((r) => r.jsTransferKb)),
      },
    });
  }

  return rows;
};

const runSoftNavOnce = async (browser: Browser, baseUrl: string): Promise<SoftNavMetrics> => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/?hud=0`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="home-content"][data-full-ready="true"]');

  // 1) Home -> Catalog
  const t1 = await page.evaluate(() => performance.now());
  await page.click('[data-testid="nav-catalog"]');
  await page.waitForSelector('[data-testid="catalog-results"][data-full-ready="true"]', {
    timeout: 20_000,
  });
  const t1End = await page.evaluate(() => performance.now());
  const homeToCatalogMs = Math.max(0, t1End - t1);

  // 2) Hover 120ms -> click Aurora Pro Headphones
  const cardLink = page.locator('[data-testid="product-card-aurora-pro-headphones"] a').first();
  await cardLink.waitFor({ state: 'visible' });
  await cardLink.hover();
  await sleep(120);

  const t2 = await page.evaluate(() => performance.now());
  await cardLink.click();
  await page.waitForSelector('[data-testid="product-detail-primary"][data-primary-ready="true"]', {
    timeout: 20_000,
  });
  const t2Primary = await page.evaluate(() => performance.now());

  await page.waitForSelector('[data-testid="product-detail-root"][data-full-ready="true"]', {
    timeout: 20_000,
  });
  const t2Full = await page.evaluate(() => performance.now());

  // 3) Product -> Back to Catalog (warm cache)
  const t3 = await page.evaluate(() => performance.now());
  await page.click('[data-testid="nav-catalog"]');
  await page.waitForSelector('[data-testid="catalog-results"][data-full-ready="true"]', {
    timeout: 20_000,
  });
  const t3End = await page.evaluate(() => performance.now());

  await context.close();

  return {
    homeToCatalogMs: Number(homeToCatalogMs.toFixed(1)),
    catalogToProductPrimaryMs: Number(Math.max(0, t2Primary - t2).toFixed(1)),
    catalogToProductFullMs: Number(Math.max(0, t2Full - t2).toFixed(1)),
    productToCatalogWarmMs: Number(Math.max(0, t3End - t3).toFixed(1)),
  };
};

const runSoftNavScenario = async (browser: Browser): Promise<SoftNavRow[]> => {
  const rows: SoftNavRow[] = [];

  for (const app of APPS) {
    const runs: SoftNavMetrics[] = [];
    await runSoftNavOnce(browser, app.baseUrl);
    for (let i = 0; i < ITERATIONS; i += 1) {
      runs.push(await runSoftNavOnce(browser, app.baseUrl));
    }

    rows.push({
      appId: app.id,
      appLabel: app.label,
      metrics: {
        homeToCatalogMs: median(runs.map((r) => r.homeToCatalogMs)),
        catalogToProductPrimaryMs: median(runs.map((r) => r.catalogToProductPrimaryMs)),
        catalogToProductFullMs: median(runs.map((r) => r.catalogToProductFullMs)),
        productToCatalogWarmMs: median(runs.map((r) => r.productToCatalogWarmMs)),
      },
    });
  }

  return rows;
};

const formatMarkdownReport = (
  coldRows: ScenarioRow[],
  softRows: SoftNavRow[],
): string => {
  const lines: string[] = [
    '# SSR vs CSR Production Benchmark Report',
    '',
    `Generated: ${new Date().toISOString()} | Iterations per scenario: ${ITERATIONS} (median reported)`,
    '',
    '## Cold Load Scenarios',
    '',
    '| Scenario | Route | Stack | TTFB (ms) | FCP (ms) | LCP (ms) | Primary Ready (ms) | Full Ready (ms) | CLS | JS (KB) |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];

  for (const row of coldRows) {
    const m = row.metrics;
    lines.push(
      `| ${row.scenario} | \`${row.route}\` | **${row.appLabel}** | ${m.ttfbMs} | ${m.fcpMs} | ${m.lcpMs} | ${m.primaryReadyMs} | ${m.fullReadyMs} | ${m.cls} | ${m.jsTransferKb} |`,
    );
  }

  lines.push(
    '',
    '## Soft Navigation Journey (Normal API: 150ms / +150ms)',
    '',
    '| Stack | Home -> Catalog (ms) | Catalog -> Product Primary (120ms hover) (ms) | Catalog -> Product Full (ms) | Product -> Catalog Warm (ms) |',
    '| --- | ---: | ---: | ---: | ---: |',
  );

  for (const row of softRows) {
    const m = row.metrics;
    lines.push(
      `| **${row.appLabel}** | ${m.homeToCatalogMs} | ${m.catalogToProductPrimaryMs} | ${m.catalogToProductFullMs} | ${m.productToCatalogWarmMs} |`,
    );
  }

  lines.push('');
  return lines.join('\n');
};

const main = async () => {
  const shouldBuild = process.argv.includes('--build');
  if (shouldBuild) {
    console.log('[bench] Running pnpm build...');
    const res = spawnSync('pnpm', ['build'], {
      cwd: repoRoot,
      shell: process.platform === 'win32',
      stdio: 'inherit',
    });
    if (res.status !== 0) {
      throw new Error('Monorepo build failed');
    }
  }

  const processes: ChildProcess[] = [];

  try {
    console.log('[bench] Starting production servers (api, next-ssr, next-csr, vite-csr)...');
    processes.push(spawnWorkspaceServer('@ssr-myth/api'));
    processes.push(spawnWorkspaceServer('@ssr-myth/next-ssr'));
    processes.push(spawnWorkspaceServer('@ssr-myth/next-csr'));
    processes.push(spawnWorkspaceServer('@ssr-myth/vite-csr'));

    await Promise.all([
      waitForUrl(`${API_URL}/health`, 'api'),
      waitForUrl('http://localhost:3001', 'next-ssr'),
      waitForUrl('http://localhost:3002', 'next-csr'),
      waitForUrl('http://localhost:3003', 'vite-csr'),
    ]);
    console.log('[bench] All 4 production servers healthy.');

    // Verify next/image, /cart routes, and vite gzip compression
    const imgUrl = encodeURIComponent('http://localhost:4000/assets/images/product-1.png');
    const [ssrImgRes, csrImgRes, viteHtml, ssrCartRes, csrCartRes, viteCartRes] = await Promise.all([
      fetch(`http://localhost:3001/_next/image?url=${imgUrl}&w=640&q=75`),
      fetch(`http://localhost:3002/_next/image?url=${imgUrl}&w=640&q=75`),
      fetch('http://localhost:3003/').then((r) => r.text()),
      fetch('http://localhost:3001/cart'),
      fetch('http://localhost:3002/cart'),
      fetch('http://localhost:3003/cart'),
    ]);
    console.log(
      `[bench] Image check -> next-ssr: ${ssrImgRes.status}, next-csr: ${csrImgRes.status}`,
    );
    console.log(
      `[bench] Cart check -> next-ssr: ${ssrCartRes.status}, next-csr: ${csrCartRes.status}, vite-csr: ${viteCartRes.status}`,
    );
    const scriptMatch = /src="(\/assets\/[^"]+\.js)"/.exec(viteHtml);
    if (scriptMatch) {
      const jsRes = await fetch(`http://localhost:3003${scriptMatch[1]}`, {
        headers: { 'Accept-Encoding': 'gzip' },
      });
      console.log(
        `[bench] Vite JS asset ${scriptMatch[1]} -> status: ${jsRes.status}, content-encoding: ${jsRes.headers.get('content-encoding') ?? 'none'}`,
      );
    }

    await fetch(`${API_URL}/api/bench/reset`, { method: 'POST' });

    const browser = await chromium.launch({ headless: true });

    try {
      const coldRows: ScenarioRow[] = [];

      console.log('[bench] Running Scenario A: Fast API (0ms / 0ms)...');
      await setApiLatency('fast');
      coldRows.push(...(await runColdScenario(browser, 'A: Fast API (0ms)', '/', false)));
      coldRows.push(...(await runColdScenario(browser, 'A: Fast API (0ms)', '/catalog', false)));
      coldRows.push(
        ...(await runColdScenario(
          browser,
          'A: Fast API (0ms)',
          '/products/aurora-pro-headphones',
          false,
        )),
      );

      console.log('[bench] Running Scenario B: Normal API (150ms / +150ms)...');
      await setApiLatency('normal');
      coldRows.push(...(await runColdScenario(browser, 'B: Normal API (150ms)', '/', false)));
      coldRows.push(...(await runColdScenario(browser, 'B: Normal API (150ms)', '/catalog', false)));
      coldRows.push(
        ...(await runColdScenario(
          browser,
          'B: Normal API (150ms)',
          '/products/aurora-pro-headphones',
          false,
        )),
      );

      console.log('[bench] Running Scenario C: Slow API (500ms / +300ms)...');
      await setApiLatency('slow');
      coldRows.push(...(await runColdScenario(browser, 'C: Slow API (500ms)', '/', false)));
      coldRows.push(...(await runColdScenario(browser, 'C: Slow API (500ms)', '/catalog', false)));
      coldRows.push(
        ...(await runColdScenario(
          browser,
          'C: Slow API (500ms)',
          '/products/aurora-pro-headphones',
          false,
        )),
      );

      console.log('[bench] Running Scenario D: Fast 4G + 4x CPU + Normal API (150ms)...');
      await setApiLatency('normal');
      coldRows.push(
        ...(await runColdScenario(browser, 'D: Fast 4G + 4x CPU (150ms)', '/', true)),
      );
      coldRows.push(
        ...(await runColdScenario(
          browser,
          'D: Fast 4G + 4x CPU (150ms)',
          '/products/aurora-pro-headphones',
          true,
        )),
      );

      console.log('[bench] Running Scenario E: Soft Navigation Journey (150ms)...');
      await setApiLatency('normal');
      const softRows = await runSoftNavScenario(browser);

      const markdown = formatMarkdownReport(coldRows, softRows);
      console.log(`\n${markdown}`);

      await writeFile(path.join(repoRoot, 'benchmark-report.md'), markdown, 'utf-8');
      await writeFile(
        path.join(repoRoot, 'benchmark-report.json'),
        JSON.stringify({ generatedAt: new Date().toISOString(), iterations: ITERATIONS, coldRows, softRows }, null, 2),
        'utf-8',
      );
      console.log('[bench] Saved benchmark-report.md and benchmark-report.json');
    } finally {
      await browser.close();
    }
  } finally {
    console.log('[bench] Cleaning up server processes...');
    for (const proc of processes) {
      killProcessTree(proc);
    }
  }
};

main().catch((err) => {
  console.error('[bench] Fatal error:', err);
  process.exit(1);
});
