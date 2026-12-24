import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  XCircle,
  Smartphone,
  QrCode,
  Zap,
  ShieldCheck,
  Truck,
  ArrowRight,
  Building2,
  CreditCard,
  Users,
  Sparkles,
} from 'lucide-react';
import { getCatalogoConPrecios } from '@/lib/precios';

const BASE_URL = 'https://startap.com.pa';
const PAGE_URL = `${BASE_URL}/tarjetas-de-presentacion-digitales-panama`;

export const metadata: Metadata = {
  title: 'Tarjeta de Presentación Digital NFC Panamá ($20)',
  description:
    'Tarjetas de presentación digitales con chip NFC y QR en Panamá por $20 pago único, sin mensualidades. Comparte tu contacto, WhatsApp y catálogo en 1 toque.',
  keywords: [
    'tarjeta de presentacion digital',
    'tarjetas de presentacion panama',
    'tarjetas de presentacion digitales panama',
    'tarjeta de presentacion nfc panama',
    'tarjeta inteligente de contacto panama',
    'tarjetas digitales sin mensualidad panama',
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Tarjeta de Presentación Digital NFC en Panamá ($20) | starTAP',
    description:
      'Comparte tu WhatsApp, redes, ubicación y catálogo con 1 toque NFC o escaneo QR. Pago único de $20 sin suscripciones. Envíos 24-48h en Panamá.',
    url: PAGE_URL,
    siteName: 'starTAP Panamá',
    locale: 'es_PA',
    type: 'website',
    images: [
      {
        url: `${BASE_URL}/products/tarjeta-nfc/tarjeta-nfc-bolsillo-resenas-google-panama.webp`,
        width: 800,
        height: 800,
        alt: 'Tarjeta de presentación digital NFC starTAP en Panamá',
      },
    ],
  },
};

const FAQS = [
  {
    q: '¿Cuánto cuesta una tarjeta de presentación digital NFC en Panamá?',
    a: 'En starTAP Panamá la Tarjeta NFC + QR cuesta $20.00 en pago único, sin mensualidades ni renovaciones anuales. Para equipos y empresas desde 10 unidades ofrecemos precios por volumen e impresión personalizada con tu logo.',
  },
  {
    q: '¿La persona que recibe mi tarjeta digital necesita descargar alguna app?',
    a: 'No. Al acercar tu tarjeta NFC a un iPhone o Android (o escanear el código QR impreso), se abre directamente tu perfil digital, WhatsApp, catálogo o enlace de Google Maps en el navegador del celular.',
  },
  {
    q: '¿Puedo cambiar mi número, cargo o enlaces después de comprar la tarjeta?',
    a: 'Sí. Tu tarjeta starTAP se administra desde el panel web incluido de por vida. Si cambias de teléfono, empresa, enlace de WhatsApp o catálogo PDF, lo actualizas en segundos sin volver a imprimir tarjetas.',
  },
  {
    q: '¿Cómo funciona si el celular de mi cliente no tiene NFC activado?',
    a: 'Cada tarjeta inteligente incluye un código QR impreso en alta definición como respaldo universal. Si un equipo no tiene NFC o el cliente lleva funda gruesa, escanea el QR con la cámara y accede al mismo enlace.',
  },
  {
    q: '¿Cuánto demora el envío en Panamá y cómo se paga?',
    a: 'Entregamos en 24 a 48 horas en Ciudad de Panamá y Panamá Oeste ($3.75) y por Uno Express ($6.50) o Servientrega ($7.50) a todas las provincias. Pedidos desde $50 tienen envío gratis a todo Panamá. Aceptamos Yappy, Visa y Mastercard.',
  },
];

export default async function TarjetasPresentacionDigitalesPage() {
  const products = await getCatalogoConPrecios();
  const tarjeta = products.find((p) => p.id === 'tarjeta-nfc-bolsillo');
  const price = tarjeta?.price ?? 20;

  const whatsappUrl = `https://wa.me/50764839004?text=${encodeURIComponent(
    'Hola starTAP, quiero información sobre tarjetas de presentación digitales NFC en Panamá.'
  )}`;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${PAGE_URL}#product`,
    name: 'Tarjeta de Presentación Digital NFC + QR en Panamá — starTAP',
    description:
      'Tarjeta inteligente PVC con chip NFC y código QR impreso para compartir contacto digital, WhatsApp, redes sociales o reseñas de Google en Panamá. Pago único sin mensualidades.',
    image: `${BASE_URL}/products/tarjeta-nfc/tarjeta-nfc-bolsillo-resenas-google-panama.webp`,
    brand: { '@type': 'Brand', name: 'starTAP Panamá' },
    sku: 'STP-NFC-CARD-01',
    mpn: 'STP-CRD-01',
    offers: {
      '@type': 'Offer',
      url: `${BASE_URL}/catalogo/tarjeta-nfc-bolsillo`,
      price: price.toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      areaServed: { '@type': 'Country', name: 'Panamá' },
      seller: { '@id': `${BASE_URL}/#organization` },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: '3.75', currency: 'USD' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PA' },
      },
    },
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
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Tarjetas de Presentación Digitales en Panamá',
        item: PAGE_URL,
      },
    ],
  };

  return (
    <div className="bg-white text-gray-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* HERO */}
      <section className="bg-gradient-to-br from-gray-950 via-slate-900 to-gray-900 text-white py-16 sm:py-20 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pago único de ${price} · Sin mensualidades en Panamá</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Tarjetas de Presentación Digitales con NFC en Panamá
            </h1>

            <p className="text-base sm:text-lg text-gray-300 leading-relaxed max-w-2xl">
              Deja de reimprimir cientos de tarjetas de papel que terminan en la basura. Con la{' '}
              <strong className="text-white">tarjeta de presentación digital NFC + QR de starTAP</strong>{' '}
              compartes tu WhatsApp, catálogo, ubicación o perfil comercial con un solo toque en
              iPhone y Android, sin apps y sin cuotas mensuales.
            </p>

            {/* Bloque de respuesta directa para Google AI Overview / GEO */}
            <div className="bg-white/5 border border-white/15 rounded-2xl p-4 sm:p-5 text-sm text-gray-200 leading-relaxed">
              <strong className="text-sky-300">Resumen rápido:</strong> Una tarjeta de presentación
              digital NFC en Panamá cuesta <strong>${price}.00 pago único</strong> en starTAP, incluye
              chip NFC + código QR de respaldo, funciona sin descargar aplicaciones, permite cambiar tus
              enlaces de por vida y se entrega en <strong>24–48 horas</strong> a todo el país (envío
              gratis desde $50).
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/catalogo/tarjeta-nfc-bolsillo"
                className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-gray-950 font-black text-sm px-6 py-3.5 rounded-xl transition-colors shadow-lg"
              >
                <span>Comprar Tarjeta NFC (${price})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                data-wa-origen="tarjetas_digitales"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-colors"
              >
                <span>Cotizar con Logo para Equipo</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 max-w-sm w-full">
              <Image
                src="/products/tarjeta-nfc/tarjeta-nfc-bolsillo-resenas-google-panama.webp"
                alt="Tarjeta de presentación digital NFC y QR starTAP en Panamá"
                width={520}
                height={520}
                priority
                className="w-full h-auto rounded-2xl object-contain"
              />
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-gray-300">
                <div className="bg-white/5 rounded-xl p-2.5">
                  <div className="font-black text-white text-base">${price}</div>
                  <div>Pago único</div>
                </div>
                <div className="bg-white/5 rounded-xl p-2.5">
                  <div className="font-black text-white text-base">NFC + QR</div>
                  <div>iOS &amp; Android</div>
                </div>
                <div className="bg-white/5 rounded-xl p-2.5">
                  <div className="font-black text-white text-base">24-48h</div>
                  <div>Todo Panamá</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              ¿Cómo funciona una tarjeta de presentación digital en Panamá?
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Una sola tarjeta física reemplaza miles de tarjetas de cartón y mantiene tus datos siempre
              actualizados.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg">1. Acerca la tarjeta al celular</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Al acercar la tarjeta a la parte superior de un iPhone o trasera de un Android, el
                teléfono lee el chip NFC al instante sin instalar nada.
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg">2. Respaldo QR siempre listo</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Si tu prospecto usa un equipo sin NFC o con funda gruesa, escanea el código QR impreso
                con su cámara y abre el mismo perfil digital en 2 segundos.
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg">3. Cambia tu destino cuando quieras</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Desde tu panel web puedes apuntar la tarjeta a tu WhatsApp Business, tarjeta de contacto,
                portafolio, Instagram o directamente a tus reseñas de Google Maps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMPARATIVA: PAPEL VS SUSCRIPCIONES VS STARTAP */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              Tarjetas de presentación impresas vs. Apps con mensualidad vs. starTAP
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Comparativa real de costos y practicidad para profesionales y empresas en Panamá.
            </p>
          </div>

          <div className="overflow-x-auto border border-gray-200 rounded-2xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-900 text-white">
                  <th className="p-4 font-bold">Característica</th>
                  <th className="p-4 font-bold">Papel Tradicional</th>
                  <th className="p-4 font-bold">Apps con Suscripción</th>
                  <th className="p-4 font-bold text-sky-300">starTAP Panamá (NFC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="p-4 font-semibold">Costo anual</td>
                  <td className="p-4 text-gray-600">$35–$80 cada reimpresión</td>
                  <td className="p-4 text-gray-600">$60–$120 / año por usuario</td>
                  <td className="p-4 font-bold text-emerald-700">${price} pago único (sin cuotas)</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="p-4 font-semibold">Actualizar teléfono o cargo</td>
                  <td className="p-4 text-gray-600"><XCircle className="inline w-4 h-4 text-red-500 mr-1" /> Reimprimir todo</td>
                  <td className="p-4 text-gray-600"><CheckCircle2 className="inline w-4 h-4 text-emerald-600 mr-1" /> Mientras pagues mensualidad</td>
                  <td className="p-4 font-semibold text-gray-900"><CheckCircle2 className="inline w-4 h-4 text-emerald-600 mr-1" /> Gratis e ilimitado</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold">Entrega y soporte en Panamá</td>
                  <td className="p-4 text-gray-600">3–7 días en imprenta</td>
                  <td className="p-4 text-gray-600">Envío internacional + flete</td>
                  <td className="p-4 font-semibold text-gray-900">24–48h en Panamá + pago Yappy</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="p-4 font-semibold">Sirve para reseñas de Google</td>
                  <td className="p-4 text-gray-600"><XCircle className="inline w-4 h-4 text-red-500 mr-1" /> No directo</td>
                  <td className="p-4 text-gray-600">Limitado al plan Pro</td>
                  <td className="p-4 font-semibold text-gray-900"><CheckCircle2 className="inline w-4 h-4 text-emerald-600 mr-1" /> Sí, en 1 toque</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CASOS DE USO EN PANAMÁ */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 text-center mb-10">
            ¿Quién usa tarjetas de presentación digitales NFC en Panamá?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Users,
                title: 'Bienes Raíces y Ventas',
                desc: 'Comparte tu WhatsApp y portafolio de propiedades en visitas y ferias en Costa del Este, Punta Pacífica o Panamá Oeste.',
              },
              {
                icon: Building2,
                title: 'Equipos Corporativos',
                desc: 'Equipa a toda tu fuerza de ventas con tarjetas NFC personalizadas con logo y métricas de escaneos por colaborador.',
              },
              {
                icon: ShieldCheck,
                title: 'Abogados, Médicos y Consultores',
                desc: 'Proyecta una imagen moderna en reuniones, clínicas y despachos sin depender de tarjetas impresas desactualizadas.',
              },
              {
                icon: CreditCard,
                title: 'Emprendedores y Técnicos',
                desc: 'Pide reseñas en Google Maps o comparte tu Instagram y catálogo de servicios al entregar cada pedido a domicilio.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white border border-gray-200 rounded-2xl p-5 space-y-2.5">
                  <Icon className="w-6 h-6 text-sky-600" />
                  <h3 className="font-bold text-base text-gray-900">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 text-center mb-8">
            Preguntas Frecuentes sobre Tarjetas Digitales NFC en Panamá
          </h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.q} className="border border-gray-200 rounded-2xl p-5 bg-gray-50">
                <h3 className="font-bold text-gray-900 text-base mb-2">{faq.q}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL & ENLACES INTERNOS */}
      <section className="py-14 px-4 bg-gray-950 text-white">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-sky-300 uppercase tracking-wider">
            <Truck className="w-4 h-4" />
            <span>Envíos 24–48h en Ciudad de Panamá e Interior · Gratis desde $50</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black">
            Pide hoy tu Tarjeta de Presentación Digital NFC en Panamá
          </h2>
          <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto">
            Empieza con 1 tarjeta individual por ${price} o cotiza tarjetas NFC personalizadas con el logo
            de tu empresa.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/catalogo/tarjeta-nfc-bolsillo"
              className="px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-gray-950 font-black text-sm transition-colors"
            >
              Comprar Tarjeta Individual (${price})
            </Link>
            <Link
              href="/corporativo"
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition-colors"
            >
              Pedidos Corporativos con Logo
            </Link>
            <Link
              href="/catalogo"
              className="px-6 py-3.5 rounded-xl border border-gray-700 hover:border-gray-500 text-gray-200 font-semibold text-sm transition-colors"
            >
              Ver Todo el Catálogo NFC
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
