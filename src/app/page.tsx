import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { getCatalogoConPrecios } from '@/lib/precios';

const BASE_URL = 'https://startap.com.pa';

export const metadata: Metadata = {
  title: {
    absolute: 'Tarjetas y Placas NFC en Panamá | Sin Mensualidad | starTAP',
  },
  description:
    'Placas de mostrador, stands y tarjetas NFC + QR en Panamá desde $20. Multiplica tus reseñas en Google Maps en 1 toque. Pago con Yappy y envío a todo el país.',
  alternates: {
    canonical: `${BASE_URL}/`,
  },
  openGraph: {
    title: 'Tarjetas y Placas NFC en Panamá | Sin Mensualidad | starTAP',
    description:
      'Placas de mostrador, stands y tarjetas NFC + QR en Panamá desde $20. Multiplica tus reseñas en Google Maps en 1 toque. Pago con Yappy y envío a todo el país.',
    url: `${BASE_URL}/`,
    siteName: 'starTAP Panamá',
    images: [
      {
        url: '/og/startap-og.jpg',
        width: 1200,
        height: 630,
        alt: 'Stand NFC de starTAP en el mostrador de un café, un cliente acercando el celular',
      },
    ],
    locale: 'es_PA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og/startap-og.jpg'],
  },
};

export default async function Page() {
  const products = await getCatalogoConPrecios();
  const featuredIds = [
    'tarjeta-nfc-bolsillo',
    'stand-nfc-mesa',
    'placa-nfc-mostrador',
    'pack-trio-comercial',
  ];

  // ItemList limpio en portada (evita advertencias GSC de Product sin review/aggregateRating
  // y delega el esquema Product completo con reseñas verificadas a cada PDP en /catalogo/[id]).
  const jsonLdSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        '@id': `${BASE_URL}/#featured-products`,
        name: 'Dispositivos NFC y QR para Negocios en Panamá — starTAP',
        numberOfItems: featuredIds.length,
        itemListElement: featuredIds.map((id, idx) => {
          const prod = products.find((p) => p.id === id);
          return {
            '@type': 'ListItem',
            position: idx + 1,
            url: `${BASE_URL}/catalogo/${id}`,
            name: prod ? `${prod.name} ($${prod.price})` : id,
          };
        }),
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: '¿Requiere alguna aplicación para el cliente?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. El cliente no necesita descargar ni instalar nada en su celular. Al acercar su smartphone a la placa o escanear el código QR impreso, el navegador del teléfono abre de inmediato la ventana de 5 estrellas de tu negocio en Google Maps.',
            },
          },
          {
            '@type': 'Question',
            name: '¿Cómo se configura con mi negocio?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Es 100% auto-configurable al llegar. No necesitas enviarnos ningún enlace al comprar. Al recibir tu paquete, simplemente acercas tu teléfono al chip NFC o escaneas el código QR para vincularlo a tu perfil de Google Maps en menos de 30 segundos.',
            },
          },
          {
            '@type': 'Question',
            name: '¿Tengo que pagar mensualidades o suscripciones?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Haces un solo pago por el equipo físico. El chip NFC, el código QR y el acceso al portal de gestión de enlaces están incluidos de por vida sin cuotas ni pagos recurrentes.',
            },
          },
          {
            '@type': 'Question',
            name: '¿Hacen envíos al interior del país y cómo se paga por Yappy?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Enviamos a todas las provincias de Panamá por mensajería local ($3.75 Panamá Centro), Uno Express ($6.50) y Servientrega ($7.50). Pedidos desde $50 tienen envío gratis a todo Panamá. Puedes pagar por Yappy, Visa o Mastercard.',
            },
          },
          {
            '@type': 'Question',
            name: '¿Qué pasa si el teléfono del cliente no tiene NFC?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Todos los productos starTAP incluyen un código QR vectorizado impreso en la superficie. Si un cliente utiliza un celular sin lector NFC, solo abre la cámara de su teléfono, enfoca el código QR y accede exactamente al mismo formulario de calificación.',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      />
      <HomeClient initialProducts={products} />
    </>
  );
}
