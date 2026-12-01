'use client';

import { useEffect, useState } from 'react';
import { Activity, ChevronDown, ChevronUp, Gauge } from 'lucide-react';
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';
import { fetchLatencyConfig, updateLatencyConfig } from '@ssr-myth/api-client';

export interface PerformanceHudProps {
  stackId: 'next-ssr' | 'next-csr' | 'vite-csr';
  stackLabel: string;
  onLatencyChanged?: () => void;
}

interface VitalsSnapshot {
  ttfb: number | null;
  fcp: number | null;
  lcp: number | null;
  cls: number | null;
  inp: number | null;
  jsTransferKb: number;
  softNavMs: number | null;
}

declare global {
  interface Window {
    __ssrMythNavStart?: number;
  }
}

const computeJsTransferKb = (): number => {
  if (typeof performance === 'undefined') {
    return 0;
  }
  const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  let bytes = 0;
  for (const entry of entries) {
    if (entry.initiatorType === 'script' || entry.name.endsWith('.js')) {
      bytes += entry.transferSize || entry.encodedBodySize || 0;
    }
  }
  return Number((bytes / 1024).toFixed(1));
};

export const PerformanceHud = ({
  stackId,
  stackLabel,
  onLatencyChanged,
}: PerformanceHudProps) => {
  const [hiddenByQuery, setHiddenByQuery] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [preset, setPreset] = useState<'fast' | 'normal' | 'slow'>('normal');
  const [isUpdatingLatency, setIsUpdatingLatency] = useState(false);
  const [vitals, setVitals] = useState<VitalsSnapshot>({
    ttfb: null,
    fcp: null,
    lcp: null,
    cls: null,
    inp: null,
    jsTransferKb: 0,
    softNavMs: null,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('hud') === '0') {
      setHiddenByQuery(true);
      return;
    }

    fetchLatencyConfig()
      .then((cfg) => setPreset(cfg.preset))
      .catch(() => undefined);

    onTTFB((m) => setVitals((prev) => ({ ...prev, ttfb: Math.round(m.value) })));
    onFCP((m) => setVitals((prev) => ({ ...prev, fcp: Math.round(m.value) })));
    onLCP((m) => setVitals((prev) => ({ ...prev, lcp: Math.round(m.value) })), {
      reportAllChanges: true,
    });
    onCLS((m) => setVitals((prev) => ({ ...prev, cls: Number(m.value.toFixed(3)) })), {
      reportAllChanges: true,
    });
    onINP((m) => setVitals((prev) => ({ ...prev, inp: Math.round(m.value) })));

    const updateResources = () => {
      setVitals((prev) => ({ ...prev, jsTransferKb: computeJsTransferKb() }));
    };
    updateResources();
    const timer = window.setInterval(updateResources, 1200);

    const handleLinkClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) {
        return;
      }
      const href = anchor.getAttribute('href');
      if (href && href.startsWith('/')) {
        window.__ssrMythNavStart = performance.now();
      }
    };

    const observer = new MutationObserver(() => {
      if (typeof window.__ssrMythNavStart === 'number') {
        const readyEl = document.querySelector('[data-full-ready="true"]');
        if (readyEl) {
          const elapsed = Math.round(performance.now() - window.__ssrMythNavStart);
          window.__ssrMythNavStart = undefined;
          setVitals((prev) => ({ ...prev, softNavMs: elapsed }));
        }
      }
    });

    document.addEventListener('click', handleLinkClick, { capture: true });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-full-ready'],
    });

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('click', handleLinkClick, { capture: true });
      observer.disconnect();
    };
  }, []);

  if (hiddenByQuery) {
    return null;
  }

  const handlePresetSwitch = async (nextPreset: 'fast' | 'normal' | 'slow') => {
    setIsUpdatingLatency(true);
    try {
      const updated = await updateLatencyConfig({ preset: nextPreset });
      setPreset(updated.preset);
      onLatencyChanged?.();
    } finally {
      setIsUpdatingLatency(false);
    }
  };

  const formatMs = (val: number | null): string => (val === null ? '—' : `${val}ms`);

  return (
    <aside
      className="fixed bottom-4 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-800 bg-slate-950/95 text-slate-100 shadow-2xl backdrop-blur-md"
      aria-label="Performance Telemetry HUD"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-blue-400" />
          <span className="text-xs font-bold tracking-wide text-white">{stackLabel}</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
            {stackId}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand HUD' : 'Collapse HUD'}
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {!collapsed ? (
        <div className="space-y-3 p-3.5">
          <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
            <div className="rounded-lg bg-slate-900 p-2">
              <div className="text-[10px] uppercase text-slate-400">TTFB</div>
              <div className="mt-0.5 text-xs font-bold text-emerald-400">
                {formatMs(vitals.ttfb)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2">
              <div className="text-[10px] uppercase text-slate-400">FCP</div>
              <div className="mt-0.5 text-xs font-bold text-blue-400">{formatMs(vitals.fcp)}</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2">
              <div className="text-[10px] uppercase text-slate-400">LCP</div>
              <div className="mt-0.5 text-xs font-bold text-amber-400">{formatMs(vitals.lcp)}</div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2">
              <div className="text-[10px] uppercase text-slate-400">CLS</div>
              <div className="mt-0.5 text-xs font-bold text-slate-200">
                {vitals.cls === null ? '—' : vitals.cls}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2">
              <div className="text-[10px] uppercase text-slate-400">JS KB</div>
              <div className="mt-0.5 text-xs font-bold text-violet-400">
                {vitals.jsTransferKb} KB
              </div>
            </div>
            <div className="rounded-lg bg-slate-900 p-2">
              <div className="text-[10px] uppercase text-slate-400">Soft Nav</div>
              <div className="mt-0.5 text-xs font-bold text-cyan-400">
                {formatMs(vitals.softNavMs)}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1 font-medium">
                <Gauge className="h-3.5 w-3.5" />
                API Latency Profile
              </span>
              {vitals.inp !== null ? <span>INP {vitals.inp}ms</span> : null}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'fast', label: '0ms Fast' },
                  { id: 'normal', label: '150ms' },
                  { id: 'slow', label: '500ms' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={isUpdatingLatency}
                  onClick={() => handlePresetSwitch(item.id)}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                    preset === item.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  );
};
