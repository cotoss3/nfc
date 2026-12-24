import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowRight, 
  Star, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck, 
  Zap, 
  TrendingUp, 
  Utensils, 
  Stethoscope, 
  Scissors, 
  Wrench, 
  Building2, 
  ShoppingBag, 
  ChevronRight,
  Sparkles,
  Smartphone,
  Cpu,
  QrCode,
  Globe,
  Search,
  Award,
  HelpCircle,
  MessageCircle
} from 'lucide-react';
import { INDUSTRIAS } from '@/lib/industrias';

const BASE_URL = 'https://startap.com.pa';

export const metadata: Metadata = {
  title: 'Reseñas Google Maps en Panamá con Placas NFC',
  description:
    'Consigue más reseñas de 5 estrellas en Google Maps en Panamá con placas y stands NFC. Soluciones por industria sin mensualidades. Envío 24-48h.',
  keywords: [
    'placas de reseñas google panamá',
    'tarjeta de reseña de google',
    'ficha de google panamá',
    'placas nfc personalizadas',
    'reseñas google maps panamá',
    'reseñas en google maps',
    'comentarios google maps',
    'opiniones google maps panamá',
    'top local business panama',
    'posicionamiento movil en panama',
    'servicio seo local panama',
  ],
  alternates: { canonical: '/resenas-google' },
  openGraph: {
    title: 'Reseñas y Comentarios en Google Maps por Industria | starTAP',
    description: 'Guía práctica y dispositivos NFC + QR para sumar reseñas y comentarios reales en Google Maps en Panamá.',
    url: `${BASE_URL}/resenas-google`,
    images: [
      {
        url: `${BASE_URL}/images/resenas-google/resenas-google-restaurantes-panama-startap.webp`,
        width: 1024,
        height: 1024,
        alt: 'Dispositivos NFC starTAP para Reseñas de Google por Industria en Panamá',
      },
    ],
  },
};

const INDUSTRY_ICONS: Record<string, any> = {
  restaurantes: Utensils,
  clinicas: Stethoscope,
  'barberias-y-salones': Scissors,
  'talleres-y-mecanicas': Wrench,
  'hoteles-y-hospedajes': Building2,
  'tiendas-y-comercios': ShoppingBag,
};

export default function ResenasGoogleHub() {
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Reseñas de Google por tipo de negocio en Panamá',
    itemListElement: INDUSTRIAS.map((i, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: i.h1,
      url: `${BASE_URL}/resenas-google/${i.slug}`,
    })),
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
        name: 'Reseñas de Google & SEO Local',
        item: `${BASE_URL}/resenas-google`,
      },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: '¿Cómo ayuda un dispositivo NFC a posicionar mi negocio como Top Local Business en Google Maps Panamá?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Al colocar una placa o stand NFC en el mostrador, facilitas que los clientes satisfechos dejen una reseña de 5 estrellas en menos de 5 segundos con solo acercar su celular. La frecuencia, autenticidad y volumen de reseñas recientes son los factores principales que el algoritmo de Google Maps evalúa para posicionar a un negocio en el Local 3-Pack de Panamá.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Qué es el posicionamiento móvil y por qué es crucial para comercios en Panamá?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'El posicionamiento móvil optimiza la visibilidad de tu negocio para usuarios que buscan productos o servicios desde sus teléfonos inteligentes. Con dispositivos NFC contactless y códigos QR HD, eliminas la necesidad de buscar manualmente el negocio o descargar aplicaciones, logrando una tasa de conversión de opiniones mucho más alta en el punto de venta.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Cómo conectar el tráfico de mi local físico con mi tienda online en Panamá?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Los dispositivos inteligentes starTAP permiten redirigir a los clientes hacia tu tienda online, catálogo en WhatsApp Business o ficha de Google Maps. Esto crea una sinergia omnicanal (Offline to Online), permitiendo que los clientes que te visitaron en persona vuelvan a comprar por internet.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Los dispositivos NFC para reseñas requieren pagar mensualidades o suscripciones?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. Los dispositivos starTAP son de pago único sin suscripciones ni mensualidades. Incluyen chip NFC de alta durabilidad, código QR vectorizado y acceso vitalicio al portal para actualizar el enlace de destino en cualquier momento.',
        },
      },
      {
        '@type': 'Question',
        name: '¿Es legal según las políticas de Google solicitar reseñas con placas NFC?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sí, es 100% legal y acorde a las directrices de Google Business Profile. Los dispositivos starTAP simplemente abren la ficha oficial del negocio desde el propio celular del cliente. No filtran opiniones ni ofrecen incentivos prohibidos, garantizando la seguridad y autenticidad de cada calificación.',
        },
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="bg-slate-50 min-h-screen text-slate-900 font-sans pb-24">
        {/* HERO SECTION */}
        <section className="bg-slate-950 text-white py-16 sm:py-20 px-4 border-b border-slate-800 relative overflow-hidden">
          <div className="max-w-5xl mx-auto space-y-6 text-center relative z-10">
            <div className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black uppercase px-4 py-1.5 rounded-full">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>Estrategia de Posicionamiento Local en Panamá</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white leading-tight">
              Cómo Conseguir Más Reseñas de Google por Industria
            </h1>

            <p className="text-slate-300 text-base sm:text-xl max-w-3xl mx-auto leading-relaxed">
              Las reseñas y comentarios en Google Maps deciden qué negocio se lleva al cliente en Panamá. 
              Selecciona tu rubro comercial para ver el <strong className="text-amber-400">momento exacto</strong>, 
              la <strong className="text-amber-400">frase indicada</strong> y el dispositivo <strong className="text-amber-400">NFC + QR</strong> que mejor convierte en mostrador.
            </p>

            <div className="pt-4 flex flex-wrap justify-center gap-3 sm:gap-4 text-xs font-bold text-slate-200">
              <span className="bg-slate-800/90 border border-slate-700 px-3.5 py-2 rounded-xl flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> Mayor Conversión en Local
              </span>
              <span className="bg-slate-800/90 border border-slate-700 px-3.5 py-2 rounded-xl flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> Acceso en 2 Segundos
              </span>
              <span className="bg-slate-800/90 border border-slate-700 px-3.5 py-2 rounded-xl flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-400" /> Acorde a las Políticas de Google
              </span>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row justify-center gap-3">
              <a
                data-wa-origen="resenas_hero"
                href={`https://wa.me/50764839004?text=${encodeURIComponent('Hola starTAP Panamá, quiero asesoría para aumentar las reseñas en Google Maps de mi negocio.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3.5 px-7 bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Asesoría Gratis por WhatsApp</span>
              </a>
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center gap-2 py-3.5 px-7 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-lg transition"
              >
                <span>Ver Catálogo NFC</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 pt-12 space-y-16">
          {/* BANNER CALCULADORA INTERACTIVA */}
          <section className="bg-amber-50 border border-amber-200 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
            <div className="space-y-1.5 text-center md:text-left max-w-2xl">
              <span className="inline-block text-[11px] font-black uppercase tracking-widest text-amber-800">
                Herramienta Gratuita · SEO Local
              </span>
              <h2 className="text-lg sm:text-2xl font-black text-slate-950 uppercase tracking-tight">
                ¿Cuántas reseñas de 5★ te faltan para subir tu nota en Google?
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Usa nuestra calculadora gratuita para saber cuántas reseñas necesitas para pasar de 4.2★ a 4.8★ y en cuántas semanas lograrlo en tu local.
              </p>
            </div>
            <Link
              href="/calculadora-resenas-google"
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-400 font-black text-xs uppercase tracking-wider shadow-md transition shrink-0"
            >
              <span>Abrir Calculadora Gratis</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>

          {/* GRID DE INDUSTRIAS */}
          <section className="space-y-8">
            <div className="text-center space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-brand-400">Guías por Rubro</span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-950 uppercase tracking-tight">
                Selecciona Tu Tipo de Negocio
              </h2>
              <p className="text-slate-600 text-sm max-w-xl mx-auto">
                Mira cómo pedir opiniones y comentarios reales en Google Maps sin fricción en cada sector comercial de Panamá.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {INDUSTRIAS.map((ind) => {
                const IconComponent = INDUSTRY_ICONS[ind.slug] || Sparkles;

                return (
                  <div
                    key={ind.slug}
                    className="bg-white border border-slate-200 rounded-3xl p-6 shadow-card hover:shadow-xl transition-all flex flex-col justify-between space-y-5 group hover:border-slate-400"
                  >
                    <div className="space-y-4">
                      {/* Top Bar with Icon & Title */}
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-amber-500/10 text-amber-600 rounded-2xl flex items-center justify-center shrink-0 border border-amber-500/20 group-hover:bg-slate-950 group-hover:text-amber-400 transition-colors">
                          <IconComponent className="w-6 h-6" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider block">Sector Comercial</span>
                          <h3 className="text-lg font-black text-slate-950 capitalize leading-snug">
                            {ind.nombre}
                          </h3>
                        </div>
                      </div>

                      {/* Industry Real Image */}
                      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-xs group-hover:border-amber-400/50 transition-colors">
                        <Image
                          src={ind.imagen}
                          alt={ind.imagenAlt}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Short Description */}
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {ind.intro}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                        <span>Dispositivo Ideal:</span>
                        <span className="font-bold text-slate-900 uppercase font-mono">{ind.producto}</span>
                      </div>

                      <Link
                        href={`/resenas-google/${ind.slug}`}
                        className="w-full py-3 px-4 bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 group-hover:bg-amber-500 group-hover:text-slate-950"
                      >
                        <span>Ver Guía para {ind.nombre.split(' ')[0]}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* FLUJOGRAMA DE 3 PASOS */}
          <section className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 space-y-8 shadow-card">
            <div className="text-center space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-brand-400">Proceso Simplificado</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight">
                ¿Cómo Funciona la Captura Instantánea en El Mostrador?
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3 relative">
                <div className="w-10 h-10 bg-slate-950 text-amber-400 font-mono rounded-xl flex items-center justify-center font-black text-lg shadow-sm">
                  1
                </div>
                <h3 className="text-sm font-extrabold text-slate-950 uppercase">
                  El cliente acerca el teléfono
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Al dispositivo físico NFC o escanea el código QR HD integrado en la mesa, mostrador o portacredencial.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3 relative">
                <div className="w-10 h-10 bg-slate-950 text-amber-400 font-mono rounded-xl flex items-center justify-center font-black text-lg shadow-sm">
                  2
                </div>
                <h3 className="text-sm font-extrabold text-slate-950 uppercase">
                  Abre tu ficha oficial en Google
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sin escalas, directo en el cuadro para calificar con estrellas y escribir su comentario en Google Maps, sin descargar aplicaciones ni buscar el nombre del local.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3 relative">
                <div className="w-10 h-10 bg-slate-950 text-amber-400 font-mono rounded-xl flex items-center justify-center font-black text-lg shadow-sm">
                  3
                </div>
                <h3 className="text-sm font-extrabold text-slate-950 uppercase">
                  Calificación de 5 Estrellas
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  El cliente presiona publicar en menos de 5 segundos antes de salir de tu establecimiento.
                </p>
              </div>
            </div>
          </section>

          {/* ESTRATEGIA DE SERVICIO SEO LOCAL & POSICIONAMIENTO MÓVIL EN PANAMÁ */}
          <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-brand-950 text-white rounded-3xl p-8 sm:p-12 space-y-10 border border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center space-y-4 max-w-3xl mx-auto relative z-10">
              <div className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black uppercase px-4 py-1.5 rounded-full">
                <Search className="w-4 h-4 text-amber-400" />
                <span>Servicio de SEO Local & Estrategia de Visibilidad Orgánica</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white leading-tight">
                Impulsa Tu Marca a Ser un <span className="text-amber-400">Top Local Business</span> en Panamá
              </h2>

              <p className="text-slate-300 text-xs sm:text-base leading-relaxed">
                El algoritmo de Google Maps premia la velocidad, autenticidad y frecuencia de interacciones en el punto de venta. Combinamos dispositivos NFC Contactless con optimización técnica para posicionar tu comercio físico y tu tienda online en los primeros lugares de búsqueda local.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
              {/* Pillar 1: Top Local Business */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-4 hover:border-amber-400/60 transition-all group">
                <div className="w-12 h-12 bg-amber-400/20 text-amber-400 rounded-xl flex items-center justify-center border border-amber-400/30 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Top Local Business en Panamá
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Consigue la insignia informal de preferencia local en Google Maps. Un flujo constante de reseñas de 5 estrellas de clientes reales mejora la autoridad de tu ficha comercial y te consolida en el Pack de 3 Resultados Locales (Google Local 3-Pack).
                </p>
                <ul className="text-xs space-y-2 text-slate-400 font-semibold pt-2 border-t border-slate-700/60">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Dominio del mapa en tu zona geográfica</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Aumento de confianza del consumidor panameño</span>
                  </li>
                </ul>
              </div>

              {/* Pillar 2: Posicionamiento Móvil */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-4 hover:border-amber-400/60 transition-all group">
                <div className="w-12 h-12 bg-amber-400/20 text-amber-400 rounded-xl flex items-center justify-center border border-amber-400/30 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Posicionamiento Móvil en Panamá
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Más del 85% de los consumidores en Panamá realizan búsquedas de servicios y locales desde teléfonos inteligentes (iPhone y Android). Nuestros soportes NFC y QR eliminan la fricción móvil y garantizan conversión inmediata en mostrador.
                </p>
                <ul className="text-xs space-y-2 text-slate-400 font-semibold pt-2 border-t border-slate-700/60">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Acceso Contactless en 2 segundos</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Optimización 100% responsive y móvil</span>
                  </li>
                </ul>
              </div>

              {/* Pillar 3: Posicionamiento Tienda Online */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-4 hover:border-amber-400/60 transition-all group">
                <div className="w-12 h-12 bg-amber-400/20 text-amber-400 rounded-xl flex items-center justify-center border border-amber-400/30 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Posicionamiento Tienda Online & Local
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Conecta tu establecimiento físico con tu tienda online o catálogo en Panamá. Redirige clientes presenciales satisfechos a tu e-commerce, perfil de Google o canal oficial de WhatsApp Business para ventas recurrentes.
                </p>
                <ul className="text-xs space-y-2 text-slate-400 font-semibold pt-2 border-t border-slate-700/60">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Sinergia entre mostrador físico y web e-commerce</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Enlaces dinámicos modificables desde tu portal</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Sub-banner SEO Local */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 text-center space-y-3 max-w-2xl mx-auto relative z-10">
              <p className="text-xs sm:text-sm font-bold text-amber-300">
                ¿Necesitas asesoría personalizada para tu red de sucursales o tienda online en Panamá?
              </p>
              <div className="pt-1">
                <Link
                  href="/corporativo"
                  className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 px-6 py-3 rounded-xl transition shadow-md"
                >
                  <span>Ver Planes Corporativos & Servicio SEO Local</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* BUENAS PRÁCTICAS & REGLAS DE ORO */}
          <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 space-y-8 border border-slate-800 shadow-xl">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <XCircle className="w-4 h-4 text-rose-400" />
                Cumplimiento de Políticas de Google Maps 2027
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                Lo Que NUNCA Debes Hacer al Solicitar Reseñas
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm max-w-2xl">
                Proteger la reputación de tu negocio en Panamá es nuestra prioridad. Sigue estas reglas para evitar sanciones en Google Business Profile y lee también nuestra guía sobre <Link href="/blog/ver-y-responder-resenas-de-tu-negocio-en-google" className="text-amber-400 underline hover:text-amber-300">cómo ver y responder las reseñas de tu negocio en Google</Link>:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 space-y-2">
                <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>No Filtres Clientes</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Ofrecer la placa o tarjeta solo a quienes expresen satisfacción viola las normas de imparcialidad de Google. Pon el dispositivo disponible para todos.
                </p>
              </div>

              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 space-y-2">
                <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>No incentives la reseña</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Regalar bebidas, descuentos o rifas a cambio de 5 estrellas está prohibido. Los sistemas de detección de Google borran esas opiniones sin previo aviso.
                </p>
              </div>

              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 space-y-2">
                <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>No Compres Reseñas Falsas</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Las granjas de bots o cuentas falsas son detectadas tarde o temprano, resultando en la suspensión permanente de tu perfil comercial.
                </p>
              </div>

              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 space-y-2">
                <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>No Sobrecargues el Nombre Comercial</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Mapear palabras clave spam en el nombre oficial de tu negocio en Google Maps es motivo de penalización directa. Usa el nombre legal de tu letrero.
                </p>
              </div>
            </div>
          </section>

          {/* PREGUNTAS FRECUENTES SOBRE SEO LOCAL & RESEÑAS EN PANAMÁ */}
          <section className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 space-y-8 shadow-card">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs font-black uppercase tracking-widest text-brand-400">Preguntas Frecuentes</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight">
                Dudas Comunes sobre SEO Local y Dispositivos NFC en Panamá
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Todo lo que necesitas saber para optimizar tu presencia en Google Maps y escalar tu negocio local.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-950 flex items-start gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <span>¿Cómo ayuda un dispositivo NFC a posicionar mi negocio como Top Local Business?</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed pl-7">
                  Al colocar una placa o stand NFC en el mostrador, facilitas que los clientes satisfechos dejen una reseña de 5 estrellas en menos de 5 segundos con solo acercar su celular. La frecuencia, autenticidad y volumen de reseñas recientes son los factores principales que el algoritmo de Google Maps evalúa para posicionar a un negocio en el Local 3-Pack de Panamá.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-950 flex items-start gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <span>¿Qué es el posicionamiento móvil y por qué es crucial en Panamá?</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed pl-7">
                  El posicionamiento móvil optimiza la visibilidad de tu negocio para usuarios que buscan productos o servicios desde sus teléfonos inteligentes. Con dispositivos NFC contactless y códigos QR HD, eliminas la necesidad de buscar manualmente el negocio o descargar aplicaciones, logrando una tasa de conversión de opiniones mucho más alta en el punto de venta.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-950 flex items-start gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <span>¿Cómo conectar el tráfico de mi local físico con mi tienda online?</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed pl-7">
                  Los dispositivos inteligentes starTAP permiten redirigir a los clientes hacia tu tienda online, catálogo en WhatsApp Business o ficha de Google Maps. Esto crea una sinergia omnicanal (Offline to Online), permitiendo que los clientes que te visitaron en persona vuelvan a comprar por internet.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-950 flex items-start gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <span>¿Requieren pagar mensualidades o suscripciones?</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed pl-7">
                  No. Los dispositivos starTAP son de pago único sin suscripciones ni mensualidades. Incluyen chip NFC de alta durabilidad, código QR vectorizado y acceso vitalicio al portal para actualizar el enlace de destino en cualquier momento.
                </p>
              </div>
            </div>
          </section>

          {/* CTA FINAL */}
          <section className="bg-gradient-to-r from-amber-400 to-amber-500 rounded-3xl p-8 sm:p-12 text-slate-950 space-y-6 shadow-xl text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                ¿Listo para Equipar Tu Comercio en Panamá?
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
                Adquiere tus dispositivos NFC + QR auto-configurables en segundos con tu enlace directo. Pago único sin mensualidades y con envío a todo Panamá.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full sm:w-auto">
              <a
                data-wa-origen="resenas_cierre"
                href={`https://wa.me/50764839004?text=${encodeURIComponent('Hola starTAP Panamá, quiero equipar mi negocio con placas o stands NFC para reseñas de Google Maps.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-4 px-7 bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-lg transition inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Cotizar por WhatsApp</span>
              </a>
              <Link
                href="/catalogo"
                className="py-4 px-8 bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-xs uppercase tracking-widest rounded-xl shadow-lg transition text-center"
              >
                Ver Catálogo de Dispositivos
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
