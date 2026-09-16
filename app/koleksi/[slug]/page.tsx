import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PRODUCTS } from '../../data/products';
import ProductDetailClient from './ProductDetailClient';

type Props = {
  params: { slug: string };
};

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = PRODUCTS.find((p) => p.slug === params.slug);
  if (!product) {
    return {
      title: 'Parfum Tidak Ditemukan | TWINCE',
      description: 'Koleksi parfum mewah TWINCE Extrait De Parfum.'
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const pageUrl = `${siteUrl}/koleksi/${product.slug}`;
  const title = `${product.name} Extrait De Parfum (50ml) | TWINCE`;
  const description = `${product.desc} Piramida Aroma: Top (${product.aromaPyramid?.top}), Heart (${product.aromaPyramid?.heart}), Base (${product.aromaPyramid?.base}). Formulasi mewah extrait de parfum konsentrasi 30%+.`;

  return {
    title,
    description,
    keywords: [
      product.name,
      'parfum twince',
      'extrait de parfum',
      product.scentType || 'parfum mewah',
      'parfum tahan lama 12 jam',
      'artisanal perfume indonesia'
    ],
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: 'TWINCE Extrait De Parfum',
      images: [
        {
          url: `${siteUrl}${product.imageUrl || product.image}`,
          width: 800,
          height: 1000,
          alt: product.name,
        },
      ],
      type: 'website',
      locale: 'id_ID',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${siteUrl}${product.imageUrl || product.image}`],
    },
  };
}

export default function ProductDetailPage({ params }: Props) {
  const product = PRODUCTS.find((p) => p.slug === params.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <ProductDetailClient product={product} relatedProducts={relatedProducts} />
  );
}

