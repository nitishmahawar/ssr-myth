'use client';

import { useQueryClient } from '@tanstack/react-query';
import { PerformanceHud } from '@ssr-myth/ui';

export const HudWrapper = () => {
  const queryClient = useQueryClient();
  return (
    <PerformanceHud
      stackId="next-csr"
      stackLabel="Next.js CSR"
      onLatencyChanged={() => {
        void queryClient.invalidateQueries();
      }}
    />
  );
};
