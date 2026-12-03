import type { Metadata } from 'next';
import CorporativoClient from './CorporativoClient';

const BASE_URL = 'https://startap.com.pa';

// Reposicionado para atacar "articulos promocionales panama" (170/mes, KD 0) y
// "tarjetas nfc personalizadas" eliminando "Planes Corporativos" / "posicionamiento móvil"
// que en GSC traía tráfico irrelevante de planes de telefonía celular.
export const metadata: Metadata = {
  title: 'Artículos Promocionales NFC y Placas con Logo PA',
  description:
    'Artículos promocionales NFC, tarjetas personalizadas y placas con el logo de tu empresa en Panamá. Descuentos por volumen y despacho multi-sucursal.',
  keywords: [
    'articulos promocionales panama',
    'articulos publicitarios panama',
    'tarjetas nfc personalizadas panama',
    'placas nfc con logo empresas panama',
    'senaletica nfc corporativa panama',
    'dispositivos nfc por volumen panama',
  ],
  alternates: { canonical: `${BASE_URL}/corporativo` },
  openGraph: {
    title: 'Artículos Promocionales NFC y Placas con Logo en Panamá | starTAP',
    description:
      'Tarjetas NFC personalizadas, stands y placas con el logo de tu marca para empresas, eventos y franquicias en Panamá. Precios por volumen.',
    url: `${BASE_URL}/corporativo`,
    siteName: 'starTAP Panamá',
  },
};

export default function Page() {
  const corporateSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Artículos Promocionales NFC y Señalética Corporativa con Logo en Panamá',
    provider: { '@id': `${BASE_URL}/#organization` },
    areaServed: { '@type': 'Country', name: 'Panamá' },
    description:
      'Producción e impresión de artículos promocionales NFC personalizados con logo corporativo (tarjetas inteligentes, placas acrílicas y stands de mostrador) para empresas, eventos y cadenas multi-sucursal en Panamá.',
    serviceType: 'Artículos Promocionales NFC y Hardware Personalizado B2B',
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
        name: 'Corporativo y Artículos Promocionales NFC',
        item: `${BASE_URL}/corporativo`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(corporateSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <CorporativoClient />
    </>
  );
}
