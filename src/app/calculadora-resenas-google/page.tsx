import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calculator, HelpCircle, Star } from 'lucide-react';
import CalculadoraClient from './CalculadoraClient';

const BASE_URL = 'https://startap.com.pa';
const PAGE_URL = `${BASE_URL}/calculadora-resenas-google`;

export const metadata: Metadata = {
  title: {
    absolute: 'Calculadora de Reseñas de Google | Cuántas 5★ Necesitas | starTAP',
  },
  description:
    'Calcula gratis cuántas reseñas de 5 estrellas necesitas en Google Maps para subir tu calificación y en cuántas semanas lograrlo en tu negocio.',
  keywords: [
    'calculadora de reseñas de google',
    'cuantas reseñas necesito para mejorar mi puntuacion en google',
    'como subir puntuacion google maps',
    'calcular promedio reseñas google',
    'aumentar reseñas google panama',
    'subir estrellas google maps',
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Calculadora de Reseñas de Google | Cuántas 5★ Necesitas | starTAP',
    description:
      'Descubre cuántas reseñas de 5 estrellas necesitas para subir tu nota en Google Maps y cómo lograrlo en pocas semanas.',
    url: PAGE_URL,
    siteName: 'starTAP Panamá',
    locale: 'es_PA',
    type: 'website',
    images: [
      {
        url: `${BASE_URL}/og/startap-og.jpg`,
        width: 1200,
        height: 630,
        alt: 'Calculadora de Reseñas de Google Maps - starTAP Panamá',
      },
    ],
  },
};

const FAQS = [
  {
    q: '¿Cómo calcula Google la puntuación de estrellas de mi negocio?',
    a: 'Google promedia todas las calificaciones (de 1 a 5 estrellas) publicadas en tu ficha de Google Business Profile. Por eso, cuando tienes pocas reseñas, una sola calificación de 1 estrella baja mucho tu promedio, y cuando sumas volumen constante de 5 estrellas, tu nota se blinda.',
  },
  {
    q: '¿Por qué no puedo llegar exactamente a 5.0 estrellas si ya tuve una reseña baja?',
    a: 'Matemáticamente, en cuanto existe al menos una reseña menor a 5 estrellas, el promedio exacto siempre será menor a 5.0 (aunque Google puede redondear visualmente a 4.9★ cuando tienes suficientes calificaciones de 5 estrellas).',
  },
  {
    q: '¿Qué nota mínima necesito para aparecer arriba en Google Maps en Panamá?',
    a: 'En la mayoría de rubros en Panamá (restaurantes, clínicas, barberías, talleres), los negocios que dominan el Top 3 de Google Maps mantienen entre 4.5★ y 4.9★ con un flujo constante de reseñas recientes cada mes.',
  },
  {
    q: '¿Cómo conseguir esas reseñas rápido sin que Google me penalice?',
    a: 'Nunca compres reseñas falsas ni ofrezcas descuentos a cambio de 5 estrellas. La forma más rápida y 100% permitida por Google es colocar una placa o stand NFC + QR en tu caja de cobro para que el cliente satisfecho califique en 5 segundos antes de salir.',
  },
];

export default function CalculadoraResenasGooglePage() {
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Calculadora de Reseñas de Google Maps — starTAP Panamá',
    url: PAGE_URL,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All',
    inLanguage: 'es-PA',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description:
      'Herramienta gratuita para calcular cuántas reseñas de 5 estrellas necesita un negocio en Google Maps para alcanzar su calificación objetivo.',
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Reseñas de Google', item: `${BASE_URL}/resenas-google` },
      { '@type': 'ListItem', position: 3, name: 'Calculadora de Reseñas', item: PAGE_URL },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="bg-slate-50 min-h-screen text-slate-900 pb-24">
        {/* Hero */}
        <section className="bg-slate-950 text-white py-12 sm:py-16 px-4 border-b border-slate-800">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-2 bg-amber-400/15 text-amber-300 border border-amber-400/30 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider">
              <Calculator className="w-4 h-4 text-amber-400" />
              <span>Herramienta Gratuita para Negocios</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-tight">
              Calculadora de Reseñas de Google Maps
            </h1>

            <p className="text-slate-300 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Descubre exactamente cuántas reseñas de <strong className="text-amber-400">5 estrellas</strong> necesitas para subir tu calificación en Google y en cuántas semanas puedes lograrlo en tu mostrador.
            </p>
          </div>
        </section>

        {/* Main Content */}
        <div className="max-w-5xl mx-auto px-4 pt-10 space-y-16">
          <CalculadoraClient />

          {/* FAQs */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs font-black uppercase tracking-widest text-amber-600">
                Preguntas Frecuentes
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight">
                Cómo funciona el promedio de estrellas en Google
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-2"
                >
                  <h3 className="text-sm font-extrabold text-slate-950 flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{faq.q}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Enlaces Internos hacia Catálogo y Guías */}
          <section className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>Siguiente paso en Panamá</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
                Acelera tus reseñas de 5★ desde hoy
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Explora nuestro catálogo de tarjetas, placas acrílicas y stands NFC + QR en Panamá (desde $20, pago único sin mensualidades) o lee nuestra guía para llegar a tus primeras 100 reseñas.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition"
              >
                <span>Ver Catálogo NFC Panamá</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/blog/como-conseguir-100-resenas-google-maps"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider transition"
              >
                <span>Guía: 100 Reseñas</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
