import type { Metadata } from 'next';
import { PRODUCTS } from '@/config/products';
import { getCatalogoConPrecios } from '@/lib/precios';
import CatalogoClient from './CatalogoClient';

const BASE_URL = 'https://startap.com.pa';

export const metadata: Metadata = {
  title: {
    absolute: 'NFC Panamá: Tarjetas, Placas y Stands Desde $20 | starTAP',
  },
  description:
    'Compra tarjetas NFC, placas acrílicas y stands en Panamá desde $20. Para reseñas de Google e Instagram. Pago único sin mensualidades y envío en 24-48h.',
  alternates: {
    canonical: `${BASE_URL}/catalogo`,
  },
  openGraph: {
    title: 'NFC Panamá: Tarjetas, Placas y Stands Desde $20 | starTAP',
    description:
      'Compra tarjetas NFC, placas acrílicas y stands en Panamá desde $20. Para reseñas de Google e Instagram. Pago único sin mensualidades y envío en 24-48h.',
    url: `${BASE_URL}/catalogo`,
    siteName: 'starTAP Panamá',
    images: [
      {
        url: `${BASE_URL}/og/startap-og.jpg`,
        width: 1200,
        height: 630,
        alt: 'NFC Panamá: Tarjetas, Placas y Stands starTAP',
      },
    ],
    locale: 'es_PA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NFC Panamá: Tarjetas, Placas y Stands Desde $20 | starTAP',
    description:
      'Compra tarjetas NFC, placas acrílicas y stands en Panamá desde $20. Pago único sin mensualidades y envío en 24-48h.',
    images: [`${BASE_URL}/og/startap-og.jpg`],
  },
};

export default async function CatalogoPage() {
  const products = await getCatalogoConPrecios();

  // CollectionPage + ItemList limpio con URLs canónicas (elimina las 8 advertencias
  // de Product snippets en GSC; cada PDP en /catalogo/[id] declara su Product completo).
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${BASE_URL}/catalogo#collection`,
    name: 'NFC Panamá: Catálogo de Tarjetas, Placas y Stands NFC + QR — starTAP',
    url: `${BASE_URL}/catalogo`,
    description:
      'Placas acrílicas de mostrador, tarjetas NFC de bolsillo y stands autoportantes para reseñas de Google Maps e Instagram en Panamá.',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: PRODUCTS.length,
      itemListElement: PRODUCTS.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.name,
        url: `${BASE_URL}/catalogo/${product.id}`,
      })),
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: BASE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Catálogo de Dispositivos NFC',
        item: `${BASE_URL}/catalogo`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <CatalogoClient initialProducts={products} />
    </>
  );
}
