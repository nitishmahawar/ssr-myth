import { ProductDetailClientView } from '@/components/views/product-detail-client-view';

export interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

const ProductDetailPage = async ({ params }: ProductDetailPageProps) => {
  const { slug } = await params;
  return <ProductDetailClientView slug={slug} />;
};

export default ProductDetailPage;
