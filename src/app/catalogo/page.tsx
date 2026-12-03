import type { Metadata } from 'next';
import { PRODUCTS } from '@/config/products';
import { getCatalogoConPrecios } from '@/lib/precios';
import CatalogoClient from './CatalogoClient';

const BASE_URL = 'https://startap.com.pa';

export const metadata: Metadata = {
  title: 'Comprar Dispositivos NFC en Panamá (Desde $20)',
  description:
    'Compra tarjetas, placas acrílicas y stands NFC en Panamá desde $20. Pago único sin mensualidades y envío gratis desde $50 a todo el país.',
  alternates: {
    canonical: `${BASE_URL}/catalogo`,
  },
  openGraph: {
    title: 'Comprar Dispositivos NFC en Panamá (Desde $20) | starTAP',
    description:
      'Catálogo oficial de placas, stands y tarjetas NFC + QR en Panamá. Pago único sin suscripciones y envío gratis desde $50.',
    url: `${BASE_URL}/catalogo`,
    siteName: 'starTAP Panamá',
    locale: 'es_PA',
    type: 'website',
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
    name: 'Catálogo de Dispositivos NFC y QR en Panamá — starTAP',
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
