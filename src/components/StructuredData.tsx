const BASE_URL = 'https://startap.com.pa';

// Entidad unificada Organization + LocalBusiness (zona de servicio en todo Panamá).
// Evita triplicación (Organization + ProfessionalService + LocalBusiness) y omite
// aggregateRating auto-referencial global; las reseñas verificadas viven en los Product PDPs.
const organizationSchema = {
  '@type': ['Organization', 'LocalBusiness'],
  '@id': `${BASE_URL}/#organization`,
  name: 'starTAP Panamá',
  alternateName: ['starTAP', 'StarTAP'],
  url: BASE_URL,
  logo: {
    '@type': 'ImageObject',
    url: `${BASE_URL}/logos/Logo.webp`,
  },
  image: `${BASE_URL}/images/posicionamiento-seo-google-maps-panama-startap.webp`,
  description:
    'Dispositivos físicos NFC y códigos QR en Panamá (tarjetas de presentación digitales, placas acrílicas y stands) de pago único y sin mensualidades para multiplicar reseñas de Google Maps.',
  telephone: '+507 6483-9004',
  email: 'info@startap.com.pa',
  priceRange: '$20 - $50',
  currenciesAccepted: 'USD',
  paymentAccepted: 'Yappy, Visa, Mastercard',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Ciudad de Panamá',
    addressRegion: 'Panamá',
    addressCountry: 'PA',
  },
  areaServed: [
    { '@type': 'Country', name: 'Panamá' },
    { '@type': 'AdministrativeArea', name: 'Panamá' },
    { '@type': 'AdministrativeArea', name: 'Panamá Oeste' },
    { '@type': 'City', name: 'Ciudad de Panamá' },
    { '@type': 'City', name: 'Arraiján' },
    { '@type': 'City', name: 'La Chorrera' },
    { '@type': 'City', name: 'San Miguelito' },
    { '@type': 'City', name: 'Colón' },
    { '@type': 'City', name: 'David' },
  ],
  hasMap: 'https://maps.app.goo.gl/MG3YyRykfUTvL4B79',
  sameAs: [
    'https://maps.app.goo.gl/MG3YyRykfUTvL4B79',
    'https://www.facebook.com/startap507',
    'https://www.tiktok.com/@startap507',
    'https://www.instagram.com/startap507',
  ],
  parentOrganization: {
    '@type': 'Organization',
    name: 'KoreNet Cloud & Web',
    url: 'https://www.datakorex.com',
  },
};

const websiteSchema = {
  '@type': 'WebSite',
  '@id': `${BASE_URL}/#website`,
  url: BASE_URL,
  name: 'starTAP Panamá',
  inLanguage: 'es-PA',
  publisher: { '@id': `${BASE_URL}/#organization` },
};

const unifiedGraphSchema = {
  '@context': 'https://schema.org',
  '@graph': [organizationSchema, websiteSchema],
};

export default function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(unifiedGraphSchema) }}
    />
  );
}
