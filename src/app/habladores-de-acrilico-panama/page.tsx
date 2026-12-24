import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Testimonios from '@/components/Testimonios';
import { aggregateRatingDeProducto, reviewsSchemaDeProducto } from '@/config/testimonios';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  MessageCircle,
  QrCode,
  Wifi,
  Sparkles,
  Truck,
  ShieldCheck,
  HelpCircle,
  Building2,
  Utensils,
  Stethoscope,
  ShoppingBag,
} from 'lucide-react';

const BASE_URL = 'https://startap.com.pa';
const PAGE_URL = `${BASE_URL}/habladores-de-acrilico-panama`;
const WHATSAPP_NUMBER = '50764839004';

const WA_HABLADOR_GENERAL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hola starTAP Panamá, quiero cotizar habladores de acrílico / habladores de mesa con NFC y código QR para mi negocio.'
)}`;
const WA_HABLADOR_MESA = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hola starTAP Panamá, quiero pedir el Hablador / Stand de Mesa con NFC y QR ($30.00 USD) para mi negocio.'
)}`;
const WA_PLACA_ACRILICO = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hola starTAP Panamá, quiero pedir la Placa / Hablador de Acrílico 3mm para mostrador ($35.00 USD).'
)}`;
const WA_HABLADOR_B2B = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hola starTAP Panamá, necesito cotizar habladores publicitarios de acrílico con logo al por mayor para mi empresa.'
)}`;

export const metadata: Metadata = {
  title: {
    absolute: 'Habladores de Acrílico y de Mesa en Panamá | starTAP',
  },
  description:
    'Habladores de acrílico, habladores de mesa y habladores publicitarios en Panamá desde $30. Con código QR interactivo para tu negocio. Envío 24-48h.',
  keywords: [
    'hablador de acrilico',
    'habladores de acrilico',
    'hablador acrilico panama',
    'habladores de acrilico panama',
    'hablador de mesa',
    'habladores de mesa',
    'hablador publicitario',
    'habladores publicitarios panama',
    'hablador qr',
    'hablador codigo qr',
    'hablador de mostrador',
    'hablador restaurante',
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Habladores de Acrílico y de Mesa en Panamá | starTAP',
    description:
      'Habladores de acrílico, habladores de mesa y habladores publicitarios en Panamá desde $30 con código QR interactivo. Pago único y envío 24-48h.',
    url: PAGE_URL,
    siteName: 'starTAP Panamá',
    locale: 'es_PA',
    type: 'website',
    images: [
      {
        url: `${BASE_URL}/products/NFC10002/stand-nfc-resenas-google-startap-panama.webp`,
        width: 1000,
        height: 1000,
        alt: 'Hablador de mesa y acrílico con código QR interactivo en Panamá - starTAP',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Habladores de Acrílico y de Mesa en Panamá | starTAP',
    description:
      'Habladores de acrílico, habladores de mesa y habladores publicitarios en Panamá desde $30.',
    images: [`${BASE_URL}/products/NFC10002/stand-nfc-resenas-google-startap-panama.webp`],
  },
};

const FAQS = [
  {
    q: '¿De qué material están hechos los habladores de mesa y las placas de mostrador?',
    a: 'El Hablador / Stand de Mesa ($30.00 USD) está fabricado en PVC técnico rígido autoportante —ideal para mesas porque soporta caídas y golpes sin rajarse ni astillarse como el acrílico común—. La Placa de Mostrador ($35.00 USD) sí está fabricada en Acrílico pulido de 3mm para cajas, vitrinas y recepciones.',
  },
  {
    q: '¿Cuánto cuesta un hablador de mesa o placa de acrílico en Panamá?',
    a: 'El Hablador / Stand de Mesa en PVC técnico cuesta $30.00 USD, la Placa de Acrílico de 3mm para mostrador cuesta $35.00 USD y el Pack Trío Comercial (1 Placa + 2 Tarjetas con envío gratis) cuesta $50.00 USD. Todos son de pago único, sin mensualidades.',
  },
  {
    q: '¿Qué diferencia hay entre un hablador de acrílico tradicional y un hablador con NFC y QR?',
    a: 'Un hablador tradicional de imprenta solo muestra un papel impreso estático. Un hablador inteligente starTAP incluye chip NFC 13.56 MHz y código QR HD que abren al instante tu ficha de reseñas en Google Maps, tu perfil de Instagram, tu WhatsApp o tu menú digital con solo acercar el celular.',
  },
  {
    q: '¿Puedo personalizar los habladores publicitarios con el logo y colores de mi negocio?',
    a: 'Sí. Tienes dos opciones de personalización: solo tu logo sobre nuestra plantilla base (+ $5.00) o personalización completa de colores y diseño a medida de tu marca (+ $15.00, incluye vista previa digital). Para pedidos corporativos desde 5, 15, 50 o 100 unidades aplicamos descuentos por volumen de hasta 40% OFF.',
  },
  {
    q: '¿Puedo cambiar el enlace del hablador QR y NFC si cambio mi menú o promoción?',
    a: 'Sí. A diferencia de un hablador impreso que debes desechar cuando cambia una promoción o enlace, en starTAP actualizas el destino desde tu panel en segundos sin volver a imprimir ni comprar otro hablador.',
  },
  {
    q: '¿Puedo usar un hablador como soporte Yappy QR o stand menú en mi restaurante?',
    a: 'Sí. Al ser personalizables, puedes usar el hablador de mesa o la placa acrílica como soporte Yappy con tu código QR de cobro en caja, o como stand menú / placa menú QR y hablador de restaurante para que el cliente vea la carta digital o deje su reseña en Google.',
  },
  {
    q: '¿Sirven como table tent, tent card, porta menú o exhibidor de mesa en restaurantes?',
    a: 'Sí. Nuestro hablador de mesa autoportante en PVC técnico funciona como table tent, tent card, porta menú QR o exhibidor de mesa para restaurantes, cafeterías, hoteles y recepciones, resistiendo salpicaduras y limpieza diaria con alcohol.',
  },
  {
    q: '¿Cuánto tarda el envío de los habladores en Panamá?',
    a: 'Entregamos en Ciudad de Panamá y Panamá Oeste en 24 a 48 horas laborables. Al interior del país (Chiriquí, Chitré, Santiago, Penonomé, Colón y Bocas del Toro) despachamos por Uno Express o Servientrega.',
  },
];

export default function HabladoresAcrilicoPanamaPage() {
  const aggRating = aggregateRatingDeProducto('stand-nfc-mesa');
  const productReviews = reviewsSchemaDeProducto('stand-nfc-mesa');

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${PAGE_URL}#product`,
    name: 'Habladores de Acrílico y Habladores de Mesa con QR y NFC en Panamá',
    description:
      'Habladores de mesa autoportantes en PVC técnico rígido ($30) y placas de acrílico pulido de 3mm ($35) con código QR HD y chip NFC para reseñas de Google, menú e Instagram en Panamá.',
    image: [
      `${BASE_URL}/products/NFC10002/stand-nfc-resenas-google-startap-panama.webp`,
      `${BASE_URL}/products/NFC_10001/NFC_10001_Placa.webp`,
      `${BASE_URL}/products/NFC10002/stand-nfc-resenas-google-frontal.webp`,
    ],
    material: 'PVC Técnico Rígido / Acrílico Pulido 3mm',
    brand: { '@type': 'Brand', name: 'starTAP Panamá' },
    sku: 'STP-HABLADORES-PA',
    mpn: 'STP-HABLADORES-PA',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Entrega', value: '24 a 48 horas en Panamá' },
      { '@type': 'PropertyValue', name: 'Mensualidades', value: 'Cero mensualidades (Pago único)' },
      { '@type': 'PropertyValue', name: 'Garantía', value: '12 meses por defecto de fábrica (no mal uso)' },
      { '@type': 'PropertyValue', name: 'Mínimo', value: 'Desde 1 unidad (Descuentos B2B desde 5 uds)' },
    ],
    ...(aggRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ...aggRating,
          },
          review: productReviews,
        }
      : {}),
    offers: {
      '@type': 'AggregateOffer',
      url: PAGE_URL,
      lowPrice: '30.00',
      highPrice: '35.00',
      priceCurrency: 'USD',
      offerCount: 3,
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
          value: '3.75',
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
  };

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Habladores de Acrílico con QR y NFC en Panamá — starTAP',
    description:
      'Venta y personalización de habladores de acrílico, habladores de mesa y habladores publicitarios con chip NFC y código QR en Panamá.',
    provider: { '@id': `${BASE_URL}/#organization` },
    areaServed: { '@type': 'Country', name: 'Panamá' },
    url: PAGE_URL,
  };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Modelos de Habladores de Acrílico y Mesa NFC + QR en Panamá',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Stand / Hablador NFC de Mesa ($30.00 USD)',
        url: `${BASE_URL}/catalogo/stand-nfc-mesa`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Placa / Hablador de Acrílico 3mm para Mostrador ($35.00 USD)',
        url: `${BASE_URL}/catalogo/placa-nfc-mostrador`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Stand / Hablador de Mesa para Instagram ($30.00 USD)',
        url: `${BASE_URL}/catalogo/stand-nfc-instagram`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: 'Pack Trío Comercial (1 Placa + 2 Tarjetas — $50.00 USD Envío Gratis)',
        url: `${BASE_URL}/catalogo/pack-trio-comercial`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Catálogo NFC Panamá', item: `${BASE_URL}/catalogo` },
      { '@type': 'ListItem', position: 3, name: 'Habladores de Acrílico en Panamá', item: PAGE_URL },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="bg-slate-50 min-h-screen text-slate-900 pb-24">
        {/* HERO SECTION */}
        <section className="bg-slate-950 text-white py-14 sm:py-20 px-4 border-b border-slate-800">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-amber-400/15 text-amber-300 border border-amber-400/30 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Habladores Inteligentes en Panamá · Pago Único</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight leading-[1.12]">
                Habladores de Acrílico y{' '}
                <span className="text-amber-400">Habladores de Mesa</span> en Panamá
              </h1>

              <p className="text-slate-300 text-sm sm:text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Evoluciona el hablador publicitario tradicional: ofrecemos <strong>Habladores de Mesa autoportantes en PVC técnico rígido ($30)</strong> resistentes a caídas y <strong>Placas de Acrílico pulido de 3mm ($35)</strong> para mostrador, ambos con chip NFC y código QR para Google Maps, Instagram o Menú. <strong className="text-white">Pago único sin mensualidades.</strong>
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center lg:justify-start">
                <a
                  data-wa-origen="habladores_hero"
                  href={WA_HABLADOR_GENERAL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-lg transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Cotizar Habladores por WhatsApp</span>
                </a>
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg transition"
                >
                  <span>Ver Catálogo Completo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-3 text-xs text-slate-300 font-semibold">
                <span className="flex items-center gap-1.5"><Wifi className="w-4 h-4 text-amber-400" /> Chip NFC 13.56 MHz</span>
                <span className="flex items-center gap-1.5"><QrCode className="w-4 h-4 text-amber-400" /> Código QR HD Incluido</span>
                <span className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-emerald-400" /> Envío 24-48h Panamá</span>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md aspect-square bg-slate-900 rounded-3xl border border-slate-800 p-4 shadow-2xl overflow-hidden">
                <Image
                  src="/products/NFC10002/stand-nfc-resenas-google-startap-panama.webp"
                  alt="Hablador de mesa y acrílico con chip NFC y código QR en Panamá"
                  fill
                  priority
                  sizes="(max-width: 768px) 92vw, 440px"
                  className="object-contain p-3"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 pt-12 space-y-16">
          {/* MODELOS Y PRECIOS */}
          <section className="space-y-8">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs font-black uppercase tracking-widest text-amber-600">
                Precios Reales en Panamá (Pago Único)
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-950 uppercase tracking-tight">
                Elige tu Formato de Hablador
              </h2>
              <p className="text-sm text-slate-600">
                Todos incluyen chip NFC + código QR impreso, sin mensualidades. Personalización opcional: solo tu logo (+ $5.00) o diseño y colores completos de tu marca (+ $15.00).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Stand / Hablador de Mesa */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-100 text-amber-900">
                    Hablador de Mesa · PVC Técnico Rígido
                  </span>
                  <div className="relative aspect-square rounded-2xl bg-slate-50 overflow-hidden border border-slate-100">
                    <Image
                      src="/products/NFC10002/stand-nfc-resenas-google-frontal.webp"
                      alt="Hablador de mesa NFC y QR para restaurantes y mostradores en Panamá"
                      fill
                      sizes="(max-width: 768px) 90vw, 340px"
                      className="object-contain p-3"
                    />
                  </div>
                  <h3 className="text-lg font-black text-slate-950">
                    Stand / Hablador de Mesa NFC + QR
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Estructura rígida autoportante en <strong>PVC técnico</strong> (no se astilla si se cae de la mesa). Ideal como <strong>table tent</strong>, <strong>tent card</strong> o exhibidor de mesa en restaurantes, barras y recepciones.
                  </p>
                </div>
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black text-slate-950">$30.00 <span className="text-xs font-semibold text-slate-500">USD</span></span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Pago único</span>
                  </div>
                  <div className="space-y-2">
                    <a
                      data-wa-origen="habladores_mesa"
                      href={WA_HABLADOR_MESA}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase inline-flex items-center justify-center gap-2 shadow-md transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Pedir Stand ($30) por WhatsApp</span>
                    </a>
                    <Link
                      href="/catalogo/stand-nfc-mesa"
                      className="block w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-400 text-slate-700 font-bold text-xs uppercase text-center transition"
                    >
                      Ver ficha / Comprar en línea
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 2: Placa de Acrílico 3mm */}
              <div className="bg-white rounded-3xl border-2 border-slate-950 p-6 shadow-md flex flex-col justify-between space-y-5 relative">
                <span className="absolute -top-3 right-5 bg-slate-950 text-amber-400 text-[10px] font-black uppercase px-3 py-1 rounded-full">
                  Acrílico Pulido 3mm
                </span>
                <div className="space-y-4">
                  <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 text-slate-900">
                    Hablador de Acrílico · Mostrador
                  </span>
                  <div className="relative aspect-square rounded-2xl bg-slate-50 overflow-hidden border border-slate-100">
                    <Image
                      src="/products/NFC_10001/NFC_10001_Placa.webp"
                      alt="Placa y hablador de acrílico de 3mm NFC y QR en Panamá"
                      fill
                      sizes="(max-width: 768px) 90vw, 340px"
                      className="object-contain p-3"
                    />
                  </div>
                  <h3 className="text-lg font-black text-slate-950">
                    Placa / Hablador de Acrílico 3mm
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Acrílico pulido de 3mm resistente al agua y limpieza con alcohol. Ideal como letrero NFC y placa código QR para cajas de cobro, vitrinas y recepciones.
                  </p>
                </div>
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black text-slate-950">$35.00 <span className="text-xs font-semibold text-slate-500">USD</span></span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Pago único</span>
                  </div>
                  <div className="space-y-2">
                    <a
                      data-wa-origen="habladores_placa"
                      href={WA_PLACA_ACRILICO}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase inline-flex items-center justify-center gap-2 shadow-md transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Pedir Placa ($35) por WhatsApp</span>
                    </a>
                    <Link
                      href="/catalogo/placa-nfc-mostrador"
                      className="block w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-400 text-slate-700 font-bold text-xs uppercase text-center transition"
                    >
                      Ver ficha / Comprar en línea
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 3: Pedidos Corporativos / Publicitarios */}
              <div className="bg-slate-900 text-white rounded-3xl border border-slate-800 p-6 shadow-sm flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    Empresas y Franquicias · Hasta 40% OFF
                  </span>
                  <div className="aspect-square rounded-2xl bg-slate-800/80 border border-slate-700 p-6 flex flex-col items-center justify-center text-center space-y-3">
                    <Building2 className="w-12 h-12 text-amber-400" />
                    <p className="text-sm font-black uppercase tracking-wide text-white">
                      Habladores Publicitarios con tu Logo
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Descuentos automáticos desde 5, 15, 50 y 100+ unidades para cadenas de restaurantes, hoteles, bancos y agencias en Panamá.
                    </p>
                  </div>
                  <h3 className="text-lg font-black text-white">
                    Lotes Corporativos Personalizados
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Impresión con tu identidad de marca, factura fiscal en Panamá y panel centralizado para actualizar enlaces cuando quieras.
                  </p>
                </div>
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <div className="space-y-2">
                    <a
                      data-wa-origen="habladores_empresas"
                      href={WA_HABLADOR_B2B}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase inline-flex items-center justify-center gap-2 shadow-md transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Cotizar Lote por WhatsApp</span>
                    </a>
                    <Link
                      href="/corporativo"
                      className="block w-full py-2.5 px-4 rounded-xl border border-slate-700 hover:border-amber-400 text-slate-200 font-bold text-xs uppercase text-center transition"
                    >
                      Calcular descuento por volumen
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* COMPARATIVA: HABLADOR TRADICIONAL VS HABLADOR INTELIGENTE */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight">
                Hablador tradicional vs. Hablador NFC + QR starTAP
              </h2>
              <p className="text-sm text-slate-600">
                Por qué los comercios en Panamá están cambiando los portamenús y habladores de papel por habladores interactivos.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-700">
                  Hablador de imprenta tradicional
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
                  <li className="flex items-start gap-2"><XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" /> Solo muestra texto estático; no lleva al cliente a tu ficha ni a tus redes.</li>
                  <li className="flex items-start gap-2"><XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" /> Si cambia tu promoción, menú o enlace, tienes que reimprimir todo.</li>
                  <li className="flex items-start gap-2"><XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" /> El papel insertado se humedece, se mancha o se arruga en mesas.</li>
                </ul>
              </div>

              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-black uppercase tracking-wider text-emerald-950">
                  Hablador Inteligente starTAP (NFC + QR)
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-emerald-950">
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> El cliente acerca su celular y abre tu Google Maps, Instagram o Menú en 2 segundos.</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Enlace 100% reconfigurable desde tu panel sin volver a comprar hardware.</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> Material rígido impermeable (Acrílico 3mm o PVC técnico) lavable con alcohol.</li>
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-950 text-white">
                <span className="text-xs font-bold text-slate-100">
                  Panel gratuito incluido con cada hablador starTAP
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                  Cambia enlaces sin reimprimir
                </span>
              </div>
              <Image
                src="/images/panel-gestion-dispositivos-nfc-startap-panama.webp"
                alt="Panel gratuito de gestión para habladores de mesa y placas NFC con código QR en Panamá de starTAP"
                width={1400}
                height={513}
                sizes="(max-width: 768px) 100vw, 1024px"
                className="w-full h-auto block bg-white"
              />
            </div>
          </section>

          {/* USOS EN PANAMÁ */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <Utensils className="w-6 h-6 text-amber-500" />
              <h3 className="text-sm font-black text-slate-950 uppercase">Restaurantes y Cafeterías</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Úsalos como hablador de restaurante, stand restaurante, stand menú, table tent o porta menú acrílico para mostrar tu código QR menú, captar reseñas de Google al entregar la cuenta o sumar seguidores en Instagram.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <Stethoscope className="w-6 h-6 text-amber-500" />
              <h3 className="text-sm font-black text-slate-950 uppercase">Clínicas, Salones y Recepciones</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Coloca un hablador de acrílico en recepción para que cada paciente o cliente satisfecho deje su calificación de 5★ antes de retirarse.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <ShoppingBag className="w-6 h-6 text-amber-500" />
              <h3 className="text-sm font-black text-slate-950 uppercase">Tiendas, Cajas y Soporte Yappy QR</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Habladores publicitarios con tu logo junto al punto de venta: ideales como soporte Yappy para mostrar tu código QR Yappy en caja, placa menú o enlace directo a tu catálogo de WhatsApp y reseñas.
              </p>
            </div>
          </section>

          {/* FAQs */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs font-black uppercase tracking-widest text-amber-600">Preguntas Frecuentes</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight">
                Dudas sobre Habladores de Acrílico y Mesa en Panamá
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {FAQS.map((faq) => (
                <div key={faq.q} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-2">
                  <h3 className="text-sm font-extrabold text-slate-950 flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{faq.q}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Testimonios visibles (respaldan el aggregateRating y review del Product Rich Snippet) */}
          <Testimonios titulo="Comercios en Panamá que ya usan nuestros habladores y placas" />

          {/* CTA FINAL */}
          <section className="bg-slate-950 text-white rounded-3xl p-7 sm:p-10 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Pago por Yappy o Tarjeta · Envío a todo Panamá</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
                ¿Listo para pedir tus habladores de mesa o acrílico?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Escríbenos por WhatsApp para asesorarte con medidas, personalización con logo o descuentos por volumen.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
              <a
                data-wa-origen="habladores_cierre"
                href={WA_HABLADOR_GENERAL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Escribir por WhatsApp</span>
              </a>
              <Link
                href="/calculadora-resenas-google"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider transition"
              >
                <span>Calculadora de Reseñas</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
