import { Suspense } from 'react';
import { CatalogGridSkeleton } from '@ssr-myth/ui';
import { CatalogClientView } from '@/components/views/catalog-client-view';

const CatalogPage = () => (
  <Suspense fallback={<CatalogGridSkeleton />}>
    <CatalogClientView />
  </Suspense>
);

export default CatalogPage;
