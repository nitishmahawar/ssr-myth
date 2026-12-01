import type { Context } from 'hono';
import type { LatencyConfig, UpdateLatencyInput } from '@ssr-myth/api-client';

const PRESET_MAP: Record<'fast' | 'normal' | 'slow', LatencyConfig> = {
  fast: { preset: 'fast', baseDelayMs: 0, secondaryExtraDelayMs: 0 },
  normal: { preset: 'normal', baseDelayMs: 150, secondaryExtraDelayMs: 150 },
  slow: { preset: 'slow', baseDelayMs: 500, secondaryExtraDelayMs: 300 },
};

let activeConfig: LatencyConfig = { ...PRESET_MAP.normal };

export const getLatencyConfig = (): LatencyConfig => ({ ...activeConfig });

export const setLatencyConfig = (input: UpdateLatencyInput): LatencyConfig => {
  if (input.preset && PRESET_MAP[input.preset]) {
    activeConfig = { ...PRESET_MAP[input.preset] };
  }
  if (typeof input.baseDelayMs === 'number' && input.baseDelayMs >= 0) {
    activeConfig.baseDelayMs = Math.min(5000, Math.round(input.baseDelayMs));
  }
  if (typeof input.secondaryExtraDelayMs === 'number' && input.secondaryExtraDelayMs >= 0) {
    activeConfig.secondaryExtraDelayMs = Math.min(5000, Math.round(input.secondaryExtraDelayMs));
  }
  return getLatencyConfig();
};

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export const applyDelay = async (c: Context, isSecondary = false): Promise<void> => {
  const headerOverride = c.req.header('x-bench-delay');
  let delayMs = activeConfig.baseDelayMs + (isSecondary ? activeConfig.secondaryExtraDelayMs : 0);

  if (headerOverride !== undefined) {
    const parsed = Number(headerOverride);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      delayMs = parsed + (isSecondary ? activeConfig.secondaryExtraDelayMs : 0);
    }
  }

  if (delayMs > 0) {
    await sleep(delayMs);
  }
};
