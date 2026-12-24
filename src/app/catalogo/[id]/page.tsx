import type { Metadata } from 'next';
import { aggregateRatingDeProducto, reviewsSchemaDeProducto } from '@/config/testimonios';
import { permanentRedirect } from 'next/navigation';
import ProductDetailClient from './ProductDetailClient';
import Testimonios from '@/components/Testimonios';
import { PRODUCTS, getProductById as getCentralProductById } from '@/config/products';
import { getLandingCopy } from '@/lib/landings';

const BASE_URL = 'https://startap.com.pa';

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const product = getCentralProductById(params.id);

  if (!product) {
    return {
      title: 'Dispositivo NFC para Reseñas de Google en Panamá',
      alternates: { canonical: `${BASE_URL}/catalogo/${params.id}` },
    };
  }

  const PRODUCT_SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
    'placa-nfc-mostrador': {
      title: 'Placa NFC Reseñas Google Panamá ($35 Pago Único)',
      description: 'Placa NFC personalizada en acrílico 3mm ($35 pago único). Letrero NFC + QR para conseguir reseñas en Google Maps en tu mostrador en Panamá. Envío 24-48h.',
    },
    'tarjeta-nfc-bolsillo': {
      title: 'Tarjeta NFC en Panamá ($20) — Reseñas y Contacto',
      description: 'Tarjeta NFC personalizada con código QR en Panamá para reseñas de Google o contacto digital. Pago único de $20 sin mensualidad. Envío 24-48h.',
    },
    'stand-nfc-mesa': {
      title: 'Stand NFC Panamá | Soporte Reseñas Google ($30)',
      description: 'Compra tu stand NFC en Panamá ($30 pago único). Soporte y display de mesa con chip NFC + QR para multiplicar tus reseñas en Google Maps. Envío 24-48h.',
    },
    'pack-trio-comercial': {
      title: 'Pack Trío NFC Panamá ($50 Envío Gratis)',
      description: '1 Placa NFC de mostrador + 2 Tarjetas de bolsillo NFC y QR. Ahorra $25. Pago único de $50 con envío gratis a todo Panamá.',
    },
    'placa-nfc-instagram': {
      title: 'Placa Instagram NFC para Seguidores ($35)',
      description: 'Placa código QR Instagram y chip NFC en acrílico 3mm para ganar seguidores reales en tu mostrador en Panamá. Pago único $35 sin mensualidades.',
    },
    'tarjeta-nfc-instagram': {
      title: 'Tarjeta Instagram NFC para Seguidores ($20)',
      description: 'Tarjeta PVC con chip NFC y código QR para Instagram en eventos y entregas en Panamá. Pago único $20 sin mensualidades. Envío 24-48h.',
    },
    'stand-nfc-instagram': {
      title: 'Stand Instagram NFC para Seguidores ($30)',
      description: 'Stand autoportante con chip NFC y código QR Instagram para mesas y cajas en Panamá. Tus clientes te siguen con 1 toque. $30 pago único.',
    },
  };

  const override = PRODUCT_SEO_OVERRIDES[product.id];
  const metaTitle = override ? override.title : `${product.name} ($${product.price})`.slice(0, 50);
  const metaDesc = override ? override.description : `${product.description} Pago único sin mensualidades. Envíos a todo Panamá.`.slice(0, 155);

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: { canonical: `${BASE_URL}/catalogo/${product.id}` },
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      url: `${BASE_URL}/catalogo/${product.id}`,
      siteName: 'starTAP Panamá',
      images: product.image
        ? [
            {
              url: `${BASE_URL}${product.image}`,
              width: 800,
              height: 800,
              alt: `${product.name} - starTAP Panamá`,
            },
          ]
        : undefined,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDesc,
      images: product.image ? [`${BASE_URL}${product.image}`] : undefined,
    },
    // Meta (Facebook/Instagram) Catalog Product Tags
    other: {
      'product:price:amount': product.price.toFixed(2),
      'product:price:currency': 'USD',
      'product:availability': 'in stock',
      'product:condition': 'new',
      'product:retailer_item_id': product.sku || `STP-${product.id.toUpperCase()}`,
    },
  };
}

export default function Page({ params }: { params: { id: string } }) {
  const product = getCentralProductById(params.id);

  if (product && product.id !== params.id) {
    permanentRedirect(`/catalogo/${product.id}`);
  }

  const landingCopy = product ? getLandingCopy(product.id) : undefined;

  const productSchema = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        '@id': `${BASE_URL}/catalogo/${product.id}#product`,
        name: product.name,
        description: product.description,
        image: (product.images || [product.image])
          .filter(Boolean)
          .map((i) => (i.startsWith('http') ? i : `${BASE_URL}${i}`)),
        material: product.material,
        brand: { '@type': 'Brand', name: 'starTAP Panamá' },
        sku: product.sku || `STP-${product.id.toUpperCase()}`,
        mpn: product.mpn || `STP-${product.id.toUpperCase()}`,
        additionalProperty: [
          {
            '@type': 'PropertyValue',
            name: 'Entrega',
            value: '24 a 48 horas en Panamá',
          },
          {
            '@type': 'PropertyValue',
            name: 'Mensualidades',
            value: 'Cero mensualidades (Pago único)',
          },
          {
            '@type': 'PropertyValue',
            name: 'Garantía',
            value: '12 meses por defecto de fábrica (no mal uso)',
          },
          {
            '@type': 'PropertyValue',
            name: 'Mínimo',
            value: 'Desde 1 unidad (Sin mínimo)',
          },
        ],
        // Calificación y reseñas reales de clientes verificados en Panamá
        ...(aggregateRatingDeProducto(product.id)
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ...aggregateRatingDeProducto(product.id)!,
              },
              review: reviewsSchemaDeProducto(product.id),
            }
          : {}),
        offers: {
          '@type': 'Offer',
          url: `${BASE_URL}/catalogo/${product.id}`,
          price: product.price.toFixed(2),
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          areaServed: { '@type': 'Country', name: 'Panamá' },
          seller: { '@id': `${BASE_URL}/#organization` },
          hasMerchantReturnPolicy: {
            '@type': 'MerchantReturnPolicy',
            applicableCountry: 'PA',
            returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
            merchantReturnDays: 7,
            returnMethod: 'https://schema.org/ReturnByMail',
            returnFees: 'https://schema.org/ReturnShippingFees',
            returnShippingFeesAmount: {
              '@type': 'MonetaryAmount',
              value: '3.75',
              currency: 'USD',
            },
            restockingFee: {
              '@type': 'MonetaryAmount',
              value: '4.00',
              currency: 'USD',
            },
            returnPolicyUrl: `${BASE_URL}/devoluciones`,
          },
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: {
              '@type': 'MonetaryAmount',
              value: (product.price >= 50 || product.isPack) ? '0.00' : '3.75',
              currency: 'USD',
            },
            shippingDestination: {
              '@type': 'DefinedRegion',
              addressCountry: 'PA',
            },
            deliveryTime: {
              '@type': 'ShippingDeliveryTime',
              handlingTime: {
                '@type': 'QuantitativeValue',
                minValue: 0,
                maxValue: 1,
                unitCode: 'DAY',
              },
              transitTime: {
                '@type': 'QuantitativeValue',
                minValue: 1,
                maxValue: 3,
                unitCode: 'DAY',
              },
            },
          },
        },
      }
    : null;

  const breadcrumbSchema = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'Catálogo', item: `${BASE_URL}/catalogo` },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.name,
            item: `${BASE_URL}/catalogo/${product.id}`,
          },
        ],
      }
    : null;

  const faqSchema =
    landingCopy && landingCopy.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: landingCopy.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null;

  return (
    <>
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      )}
      {breadcrumbSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
      )}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <ProductDetailClient params={params} initialProduct={product || null} />
      {product && (
        <Testimonios
          productId={product.id}
          titulo="Lo que dicen quienes lo compraron"
        />
      )}
    </>
  );
}
