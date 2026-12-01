'use client';

import { useRouter } from 'next/navigation';
import { PerformanceHud } from '@ssr-myth/ui';

export const HudWrapper = () => {
  const router = useRouter();
  return (
    <PerformanceHud
      stackId="next-ssr"
      stackLabel="Next.js SSR"
      onLatencyChanged={() => router.refresh()}
    />
  );
};
