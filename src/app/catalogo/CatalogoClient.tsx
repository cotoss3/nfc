'use client';

import React, { useState } from 'react';
import Testimonios from '@/components/Testimonios';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { 
  Cpu, 
  Wifi, 
  QrCode, 
  Zap, 
  ShoppingBag,
  MessageCircle, 
  CheckCircle2, 
  Truck, 
  ShieldCheck,
  Star,
  ArrowRight,
  Tag,
  Instagram
} from 'lucide-react';
import { ProductConfig, PRODUCTS } from '@/config/products';
import { useCart } from '@/context/CartContext';

interface CatalogoClientProps {
  initialProducts?: ProductConfig[];
}

export default function CatalogoClient({ initialProducts }: CatalogoClientProps = {}) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [filter, setFilter] = useState<'all' | 'google' | 'instagram'>('all');
  const allProducts = (initialProducts && initialProducts.length > 0) ? initialProducts : PRODUCTS;
  const hardwareProducts = allProducts.filter((p) => !p.isPack && p.category !== 'test' && p.type !== 'test');
  const filteredProducts = hardwareProducts.filter((p) => filter === 'all' || p.type === filter);
  const specialPacks = allProducts.filter((p) => p.isPack && p.category !== 'test' && p.type !== 'test');

  const handleAddToCartPack = (product: ProductConfig) => {
    addToCart({
      product_id: product.id,
      product_name: product.name,
      price: product.price,
      quantity: 1,
      selected_color: 'Acrílico 3mm + PVC 0.76mm',
      business_name: 'Mi Negocio'
    });
    router.push('/checkout');
  };

  const getWhatsAppLink = (product: ProductConfig) => {
    const price = `$${product.price.toFixed(2)} USD`;
    let msg = `Hola starTAP Panamá, me interesa pedir ${product.name} (${price}).`;
    if (product.isPack) {
      msg = `Hola starTAP Panamá, quiero pedir el ${product.name} (${price} con envío gratis a todo Panamá).`;
    } else if (product.category === 'plates') {
      msg = `Hola starTAP Panamá, quiero pedir o consultar por la ${product.name} (${price}) para mi mostrador.`;
    } else if (product.category === 'stands') {
      msg = `Hola starTAP Panamá, quiero pedir o consultar por el ${product.name} (${price}) para mis mesas/mostrador.`;
    } else if (product.category === 'cards') {
      msg = `Hola starTAP Panamá, quiero pedir o consultar por la ${product.name} (${price}) para mi negocio/equipo.`;
    }
    return `https://wa.me/50764839004?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen pb-24 font-sans">
      {/* Header Banner */}
      <section className="bg-white border-b border-slate-200 py-12 sm:py-16 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center space-x-2 bg-amber-400/20 text-amber-900 border border-amber-300 font-extrabold text-xs uppercase px-3.5 py-1.5 rounded-full">
            <Cpu className="w-4 h-4 text-amber-600" />
            <span>Tecnología Contactless de Proximidad 13.56 MHz</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 uppercase tracking-tight">
            NFC Panamá: Tarjetas, Placas y Stands NFC + QR
          </h1>

          <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Hardware de captación directa de valoraciones en Google Maps y seguidores en Instagram para tu negocio en Panamá. <strong className="text-slate-900 font-bold">Pago único de por vida, sin contratos y sin mensualidades.</strong>
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <Wifi className="w-4 h-4 text-brand-600" /> Chip NFC NTAG Integrado
            </span>
            <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <QrCode className="w-4 h-4 text-brand-600" /> Código QR HD Respaldo 100%
            </span>
            <span className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <Zap className="w-4 h-4 text-brand-600" /> Lectura Instantánea en 2 Segundos
            </span>
          </div>

          <div className="pt-3 flex justify-center">
            <a
              data-wa-origen="catalogo_hero"
              href={`https://wa.me/50764839004?text=${encodeURIComponent('Hola starTAP Panamá, estoy en el catálogo y necesito asesoría para elegir el mejor dispositivo NFC para mi negocio.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>¿Dudas o quieres tu logo? Escríbenos por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 pt-10 space-y-12">
        
        {/* Banner del Pack Especial (Upsell Directo al Carrito sin Landing) */}
        {specialPacks.length > 0 && (
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-800 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-amber-400 text-slate-950 font-black text-xs uppercase px-3 py-1 rounded-full flex items-center gap-1 shadow">
              <Star className="w-3.5 h-3.5 fill-slate-950" /> Pack Recomendado
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                  <Tag className="w-4 h-4" /> {specialPacks[0].categoryLabel}
                </div>
                
                <h2 
                  onClick={() => handleAddToCartPack(specialPacks[0])}
                  className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight cursor-pointer hover:text-amber-400 transition-colors"
                >
                  {specialPacks[0].name}
                </h2>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                  {specialPacks[0].description}
                </p>

                <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700 space-y-2">
                  <p className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Incluye:</p>
                  <ul className="text-xs sm:text-sm text-slate-200 space-y-1.5">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>1 Placa NFC de Mostrador (Acrílico 3mm)</strong> para la caja de cobro</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                      <span><strong>2 Tarjetas NFC de Bolsillo (PVC 0.76mm)</strong> para personal en movimiento</span>
                    </li>
                    <li className="flex items-center gap-2 text-emerald-400 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Configuración previa incluida + ENVÍO GRATIS A TODO PANAMÁ</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-2 space-y-4">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-3xl sm:text-4xl font-black text-amber-400">${specialPacks[0].price.toFixed(2)}</span>
                    <span className="text-sm text-slate-400 line-through font-semibold">$75.00</span>
                    <span className="text-xs font-black text-slate-950 bg-amber-400 px-2.5 py-1 rounded-md shadow-sm">
                      33% OFF
                    </span>
                    <span className="text-xs font-bold text-amber-300 bg-amber-400/20 px-2.5 py-1 rounded-md">
                      Ahorras $25.00
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => handleAddToCartPack(specialPacks[0])}
                      className="flex-1 sm:flex-none bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase px-6 py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Comprar Pack Ahora (Envío Gratis)</span>
                    </button>
                    <a
                      data-wa-origen="catalogo_pack"
                      href={getWhatsAppLink(specialPacks[0])}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-4 py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow"
                      title="Consultar por WhatsApp"
                    >
                      <MessageCircle className="w-5 h-5 text-white" />
                      <span>Consulta WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 flex justify-center">
                <div 
                  onClick={() => handleAddToCartPack(specialPacks[0])}
                  className="relative w-full max-w-sm aspect-square bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 p-4 cursor-pointer group"
                >
                  <Image
                    src={specialPacks[0].image}
                    alt={specialPacks[0].name}
                    fill
                    priority
                    sizes="(max-width: 768px) 90vw, 380px"
                    className="object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sección de Productos Individuales */}
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight">
                Dispositivos Individuales
              </h2>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mt-0.5">
                Pago único | Sin mensualidades
              </span>
            </div>

            {/* Selector de Plataforma / Filtro */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  filter === 'all'
                    ? 'bg-slate-950 text-white shadow'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                Todos ({hardwareProducts.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('google')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                  filter === 'google'
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                <span>Google Maps</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('instagram')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                  filter === 'instagram'
                    ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product, idx) => (
              <div 
                key={product.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Badge de Material */}
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md ${
                      product.type === 'instagram'
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm'
                        : 'text-amber-800 bg-amber-100'
                    }`}>
                      {product.type === 'instagram' ? 'INSTAGRAM' : product.categoryLabel}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {product.badge}
                    </span>
                  </div>

                  {/* Imagen del Producto redirige a la Landing */}
                  <Link 
                    href={`/catalogo/${product.id}`}
                    className="aspect-square relative bg-slate-100 overflow-hidden block group"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      priority={idx < 2}
                      sizes="(max-width: 768px) 92vw, 380px"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Información del Producto */}
                  <div className="p-5 space-y-3">
                    <Link href={`/catalogo/${product.id}`} className="block group">
                      <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-amber-600 transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-slate-600 leading-relaxed min-h-[48px]">
                      {product.description}
                    </p>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-700">
                      <p><strong className="text-slate-900">Material:</strong> {product.material}</p>
                      <p><strong className="text-slate-900">Uso:</strong> {product.useCase}</p>
                    </div>
                  </div>
                </div>

                {/* Footer de Tarjeta con Precio y Botón a la Landing */}
                <div className="p-5 pt-0 space-y-3">
                  <div className="flex items-baseline justify-between pt-3 border-t border-slate-100">
                    <div>
                      <span className="text-2xl font-black text-slate-900">${product.price.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-500 block uppercase font-medium">USD | Pago único</span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Listo para usar
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/catalogo/${product.id}`}
                      className="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase px-4 py-3 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 text-center"
                    >
                      <span>Ver Producto</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      data-wa-origen="catalogo_tarjeta_producto"
                      href={getWhatsAppLink(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase px-3.5 py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs shrink-0"
                      title="Pedir por WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4 text-white" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sección de Métodos de Pago y Logística en Panamá */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 uppercase tracking-tight text-center sm:text-left">
            Condiciones de Venta y Logística en Panamá
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Truck className="w-5 h-5 text-amber-500" />
                <span>Envíos Locales y Nacionales</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Entregas en Ciudad de Panamá en 24 a 48 horas laborables. Envíos a provincias centrales, Chiriquí y Colón por Uno Express o Servientrega.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <ShieldCheck className="w-5 h-5 text-amber-500" />
                <span>Métodos de Pago Directos</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Pagos seguros por Yappy o tarjetas de crédito y débito Visa y Mastercard.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-amber-500" />
                <span>Auto-Configurable en Segundos</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dispositivos listos para vincularse a tu ficha de Google Maps con un simple toque al llegar. Sin apps y sin configuraciones complejas.
              </p>
            </div>
          </div>
        </section>

        <Testimonios titulo="Lo que dicen los negocios que ya lo tienen" />

        {/* Banner Final CTA WhatsApp en Catálogo */}
        <section className="bg-slate-950 text-white rounded-3xl p-7 sm:p-10 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <span className="inline-block text-[11px] font-black uppercase tracking-widest text-emerald-400">
              Atención Directa en Panamá
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
              ¿Prefieres pedir directo por WhatsApp o cotizar con tu logo?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Escríbenos y te ayudamos a elegir el formato ideal para tu mostrador, mesas o equipo de ventas. Pago por Yappy o tarjeta y entrega en 24-48h.
            </p>
          </div>
          <a
            data-wa-origen="catalogo_cierre"
            href={`https://wa.me/50764839004?text=${encodeURIComponent('Hola starTAP Panamá, vi el catálogo y quiero hacer un pedido o cotizar dispositivos NFC por WhatsApp.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-xs sm:text-sm uppercase tracking-wider px-7 py-4 rounded-xl shadow-lg transition-all shrink-0"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Escribir por WhatsApp</span>
          </a>
        </section>

      </div>
    </div>
  );
}
