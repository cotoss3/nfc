'use client';

import React, { useState, useEffect } from 'react';
import {
  MessageCircle,
  Search,
  RefreshCw,
  Clock,
  MapPin,
  Smartphone,
  Globe,
  ArrowRight,
  Route,
  Sparkles,
  DollarSign,
  CheckCircle2,
  Receipt,
} from 'lucide-react';
import { PRODUCTS } from '@/config/products';
import { trackGA, trackPurchaseOnce, itemsParaGA } from '@/lib/googleanalytics';
import { dbLocal } from '@/lib/db';

interface VisitRow {
  id: string;
  session_id: string;
  page: string;
  referrer: string;
  device: string;
  country: string;
  province: string;
  district: string;
  created_at: string;
}

function extractRefCode(sessionId: string): string {
  const m = sessionId?.match(/ST-[A-Z0-9]{4}/i);
  return m ? m[0].toUpperCase() : sessionId;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-PA', {
    timeZone: 'America/Panama',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

const SELLABLE_PRODUCTS = PRODUCTS.filter((p) => p.type !== 'test' && p.category !== 'test');

export default function WhatsAppLeadsPage() {
  const [recentLeads, setRecentLeads] = useState<VisitRow[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  const [refInput, setRefInput] = useState('');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [journeySteps, setJourneySteps] = useState<VisitRow[]>([]);
  const [loadingJourney, setLoadingJourney] = useState(false);

  // Estado del formulario de conversión a venta + facturación + GA4
  const [selectedProductId, setSelectedProductId] = useState<string>('placa-nfc-mostrador');
  const [quantity, setQuantity] = useState<number>(1);
  const [customization, setCustomization] = useState<'none' | 'logo' | 'design'>('none');
  const [customTotal, setCustomTotal] = useState<string>('35.00');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'yappy' | 'transferencia' | 'tarjeta' | 'efectivo'>('yappy');
  const [savingSale, setSavingSale] = useState(false);
  const [saleSuccessMsg, setSaleSuccessMsg] = useState<string | null>(null);

  // Recalcular total estimado cuando cambian producto, cantidad o personalización
  useEffect(() => {
    const prod = SELLABLE_PRODUCTS.find((p) => p.id === selectedProductId);
    const base = prod ? prod.price : 35;
    const extra = customization === 'design' ? 15 : customization === 'logo' ? 5 : 0;
    const total = (base + extra) * Math.max(1, quantity);
    setCustomTotal(total.toFixed(2));
  }, [selectedProductId, quantity, customization]);

  const fetchRecentLeads = async () => {
    setLoadingLeads(true);
    try {
      const res = await fetch('/api/tracking/ping?recent_whatsapp=1', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.leads)) {
        setRecentLeads(data.leads);
      }
    } catch (err) {
      console.error('Error cargando leads de WhatsApp:', err);
    } finally {
      setLoadingLeads(false);
    }
  };

  const lookupJourney = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setSelectedRef(clean);
    setRefInput(clean);
    setSaleSuccessMsg(null);
    setLoadingJourney(true);
    try {
      const res = await fetch(`/api/tracking/ping?ref=${encodeURIComponent(clean)}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.steps)) {
        setJourneySteps(data.steps);
      } else {
        setJourneySteps([]);
      }
    } catch (err) {
      console.error('Error consultando recorrido:', err);
      setJourneySteps([]);
    } finally {
      setLoadingJourney(false);
    }
  };

  useEffect(() => {
    fetchRecentLeads();
  }, []);

  const firstStep = journeySteps[0];
  const lastWaStep = [...journeySteps].reverse().find((s) => s.page.startsWith('WHATSAPP_CLICK'));
  const existingSaleStep = journeySteps.find((s) => s.page.startsWith('WHATSAPP_SALE'));

  const handleConvertToSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRef || !firstStep) return;

    const totalNum = parseFloat(customTotal);
    if (isNaN(totalNum) || totalNum <= 0) {
      alert('Ingresa un monto total válido mayor a $0.');
      return;
    }

    const prod = SELLABLE_PRODUCTS.find((p) => p.id === selectedProductId) || SELLABLE_PRODUCTS[0];
    const orderNumber = `WA-${selectedRef}-${Date.now().toString().slice(-4)}`;
    const originChannel = firstStep.referrer || 'Enlace Directo';
    const landingPage = firstStep.page || '/';
    const closingPage = lastWaStep ? lastWaStep.page.replace(/^WHATSAPP_CLICK\s*->\s*/, '') : landingPage;
    const custLabel = customerName.trim() || `Cliente WhatsApp ${selectedRef}`;

    setSavingSale(true);
    setSaleSuccessMsg(null);

    try {
      // 1. Registrar en /api/pedidos para facturación y OMS en Master Control
      const unitPrice = Number((totalNum / Math.max(1, quantity)).toFixed(2));
      const orderItems = [
        {
          product_id: prod.id,
          product_name: prod.name,
          quantity: Math.max(1, quantity),
          price: unitPrice,
          has_custom_logo: customization === 'logo',
          has_custom_design: customization === 'design',
          has_qr_code: true,
        },
      ];

      await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          items: orderItems,
          shippingMethod: 'local',
          paymentMethod,
          customer: {
            name: custLabel,
            email: `${selectedRef.toLowerCase()}@whatsapp.startap.com.pa`,
            phone: customerPhone.trim() || 'WhatsApp',
            province: firstStep.province || 'Panamá',
            district: firstStep.district || 'Panamá',
            address: `Venta cerrada por WhatsApp (${selectedRef}) · Canal: ${originChannel}`,
          },
        }),
      }).catch(() => {});

      // Guardar también en registro local de pedidos del panel
      try {
        dbLocal.createOrder({
          id: orderNumber,
          customer_name: custLabel,
          customer_email: `${selectedRef.toLowerCase()}@whatsapp.startap.com.pa`,
          customer_phone: customerPhone.trim() || 'WhatsApp',
          shipping_province: firstStep.province || 'Panamá',
          shipping_district: firstStep.district || 'Panamá',
          shipping_address: `Cierre WhatsApp ${selectedRef} (${originChannel})`,
          payment_method: paymentMethod,
          payment_status: 'completed',
          status: 'completed',
          total: totalNum,
          items: orderItems.map((i, idx) => ({ ...i, id: `${orderNumber}-${idx}` })),
        } as any);
      } catch {
        // Ignorar si falla localStorage
      }

      // 2. Registrar hito WHATSAPP_SALE en Supabase (site_visits) amarrado al mismo session_id
      await fetch('/api/tracking/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: firstStep.session_id,
          current_page: `WHATSAPP_SALE -> $${totalNum.toFixed(2)} USD | ${quantity}x ${prod.name} | ${custLabel} (${paymentMethod.toUpperCase()})`,
          referrer: originChannel,
          device: firstStep.device || 'WhatsApp',
          has_cart: true,
          cart_count: quantity,
          cart_total: totalNum,
          cart_summary: `${quantity}x ${prod.name} ($${totalNum.toFixed(2)})`,
          page_start_time: new Date().toISOString(),
          force_record: true,
        }),
      });

      // 3. Enviar evento oficial `purchase` + `whatsapp_sale` a Google Analytics 4 amarrado con ref_id y canal
      trackPurchaseOnce({
        transaction_id: orderNumber,
        value: totalNum,
        currency: 'USD',
        affiliation: `WhatsApp · ${originChannel}`,
        payment_type: paymentMethod.toUpperCase(),
        items: itemsParaGA([
          {
            product_id: prod.id,
            sku: prod.sku || prod.id,
            item_category: prod.id,
            product_name: prod.name,
            quantity: Math.max(1, quantity),
            price: unitPrice,
          },
        ]),
      });

      trackGA('whatsapp_sale', {
        transaction_id: orderNumber,
        ref_id: selectedRef,
        value: totalNum,
        currency: 'USD',
        traffic_source: originChannel,
        landing_page: landingPage,
        page_path: closingPage,
        product_id: prod.id,
        payment_type: paymentMethod,
      });

      setSaleSuccessMsg(
        `¡Venta ${orderNumber} registrada por $${totalNum.toFixed(2)} USD y enviada a Google Analytics 4 amarrada a ${selectedRef} (${originChannel})!`
      );
      setCustomerName('');
      setCustomerPhone('');
      await lookupJourney(selectedRef);
    } catch (err) {
      console.error('Error registrando venta WhatsApp:', err);
      alert('Hubo un error al guardar la venta. Intenta nuevamente.');
    } finally {
      setSavingSale(false);
    }
  };

  // Resumen de canales que más leads de WhatsApp generan
  const channelCounts = recentLeads.reduce<Record<string, number>>((acc, item) => {
    const key = item.referrer || 'Enlace Directo';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const topChannels = Object.entries(channelCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <MessageCircle className="w-3.5 h-3.5" />
            Rastreo y Facturación WhatsApp → GA4
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 mt-2 tracking-tight">
            Leads WhatsApp &amp; Flujo de Compra
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Busca el código <code className="bg-slate-100 px-1.5 py-0.5 rounded font-bold text-slate-800">ST-XXXX</code> del mensaje de WhatsApp para ver su recorrido completo y convertirlo en venta facturada hacia Google Analytics 4.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchRecentLeads}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-xs font-bold text-slate-700 shadow-2xs transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loadingLeads ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Resumen rápido de Canales que generan más leads de WhatsApp */}
      {topChannels.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {topChannels.map(([channel, count]) => (
            <div key={channel} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block truncate">
                Canal de entrada
              </span>
              <p className="text-xs font-bold text-slate-900 truncate mt-0.5">{channel}</p>
              <p className="text-xl font-black text-emerald-600 mt-1">
                {count} <span className="text-[11px] font-semibold text-slate-400">clics WA</span>
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Buscador por Ref ID */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookupJourney(refInput);
        }}
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value.toUpperCase())}
            placeholder="Pega el código Ref del WhatsApp (ej. ST-8K4P)"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider transition shrink-0"
        >
          Ver Recorrido Completo
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Últimos clics en WhatsApp */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-900">
              Últimos Clics a WhatsApp ({recentLeads.length})
            </h2>
            <span className="text-[11px] text-slate-400">Clic para ver flujo</span>
          </div>

          {loadingLeads ? (
            <div className="p-8 text-center text-xs text-slate-400">Cargando leads de WhatsApp...</div>
          ) : recentLeads.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <MessageCircle className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-500">
                Aún no hay clics registrados con el nuevo rastreador.
              </p>
              <p className="text-[11px] text-slate-400">
                En cuanto el próximo visitante toque cualquier botón de WhatsApp aparecerá aquí al instante.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
              {recentLeads.map((lead) => {
                const code = extractRefCode(lead.session_id);
                const pageClean = lead.page.replace(/^WHATSAPP_CLICK\s*->\s*/, '');
                const isSelected = selectedRef === code;
                return (
                  <li key={lead.id}>
                    <button
                      type="button"
                      onClick={() => lookupJourney(code)}
                      className={`w-full text-left px-5 py-3.5 transition flex items-start justify-between gap-3 ${
                        isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                            {code}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            {formatDateTime(lead.created_at)}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 truncate">{pageClean}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {lead.referrer} · {lead.province || lead.country}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Columna Derecha: Línea de tiempo + Convertir en Venta y Facturar */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Route className="w-5 h-5 text-emerald-600" />
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-950">
                  {selectedRef ? `Flujo Completo: ${selectedRef}` : 'Línea de Tiempo del Cliente'}
                </h2>
              </div>
              {existingSaleStep ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Vendido
                </span>
              ) : journeySteps.length > 0 ? (
                <span className="text-xs font-bold text-slate-500">
                  {journeySteps.length} {journeySteps.length === 1 ? 'evento' : 'eventos'}
                </span>
              ) : null}
            </div>

            {!selectedRef ? (
              <div className="py-12 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-amber-400 mx-auto" />
                <p className="text-sm font-bold text-slate-700">Selecciona un lead o busca un código ST-XXXX</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Aquí verás cómo entró, cada página que recorrió y podrás convertirlo en venta facturada hacia Google Analytics 4.
                </p>
              </div>
            ) : loadingJourney ? (
              <div className="py-12 text-center text-xs text-slate-400">Reconstruyendo recorrido del cliente...</div>
            ) : journeySteps.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No se encontraron visitas registradas para <strong className="font-mono">{selectedRef}</strong>.
              </div>
            ) : (
              <>
                {firstStep && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-xs">
                    <div className="flex items-start gap-2">
                      <Globe className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Origen</span>
                        <span className="font-bold text-slate-900">{firstStep.referrer || 'Directo'}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Ubicación</span>
                        <span className="font-bold text-slate-900">
                          {[firstStep.province, firstStep.district].filter(Boolean).join(', ') || firstStep.country || 'Panamá'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Smartphone className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Dispositivo</span>
                        <span className="font-bold text-slate-900">{firstStep.device || 'Web'}</span>
                      </div>
                    </div>
                  </div>
                )}

                <ol className="relative border-l-2 border-slate-200 ml-3 space-y-3.5">
                  {journeySteps.map((step, idx) => {
                    const isSale = step.page.startsWith('WHATSAPP_SALE');
                    const isWa = step.page.startsWith('WHATSAPP_CLICK');
                    const displayPage = step.page
                      .replace(/^WHATSAPP_CLICK\s*->\s*/, '')
                      .replace(/^WHATSAPP_SALE\s*->\s*/, '');
                    return (
                      <li key={step.id} className="ml-5">
                        <span
                          className={`absolute -left-[9px] w-4 h-4 rounded-full border-2 border-white shadow-xs ${
                            isSale ? 'bg-amber-500' : isWa ? 'bg-[#25D366]' : idx === 0 ? 'bg-sky-500' : 'bg-slate-400'
                          }`}
                        />
                        <div
                          className={`rounded-xl p-3 border ${
                            isSale
                              ? 'bg-amber-50 border-amber-300'
                              : isWa
                              ? 'bg-emerald-50 border-emerald-200'
                              : 'bg-slate-50/70 border-slate-200/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider ${
                                isSale
                                  ? 'text-amber-900'
                                  : isWa
                                  ? 'text-emerald-800'
                                  : idx === 0
                                  ? 'text-sky-700'
                                  : 'text-slate-500'
                              }`}
                            >
                              {isSale
                                ? '💰 Venta Facturada + Enviada a GA4'
                                : isWa
                                ? '💬 Clic en WhatsApp'
                                : idx === 0
                                ? '🚀 Página de Entrada'
                                : `Paso ${idx + 1}`}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-mono">
                              <Clock className="w-3 h-3" />
                              {formatDateTime(step.created_at)}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-900 mt-1 break-all">
                            {displayPage}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </div>

          {/* Tarjeta de Conversión a Venta y Facturación -> GA4 */}
          {selectedRef && firstStep && (
            <form
              onSubmit={handleConvertToSale}
              className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-amber-400" />
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-white">
                      Convertir Visitante en Venta &amp; Facturación
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Registra el pedido en OMS y envía el evento <code className="text-amber-300">purchase</code> + <code className="text-emerald-300">whatsapp_sale</code> a GA4 con <strong className="text-white">{selectedRef}</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {saleSuccessMsg && (
                <div className="bg-emerald-500/20 border border-emerald-400/40 rounded-xl p-3.5 text-xs text-emerald-200 font-semibold flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{saleSuccessMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Producto vendido</label>
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-semibold outline-none focus:border-amber-400"
                  >
                    {SELLABLE_PRODUCTS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (${p.price.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Personalización</label>
                  <select
                    value={customization}
                    onChange={(e) => setCustomization(e.target.value as 'none' | 'logo' | 'design')}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-semibold outline-none focus:border-amber-400"
                  >
                    <option value="none">Estándar (+$0.00)</option>
                    <option value="logo">Solo tu logo (+$5.00)</option>
                    <option value="design">Colores y diseño completo (+$15.00)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cantidad</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total facturado (USD)</label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      value={customTotal}
                      onChange={(e) => setCustomTotal(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-slate-900 border border-amber-500/60 text-amber-300 font-black outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Nombre del cliente / negocio</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Clínica Dental Obarrio"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">WhatsApp / Método de pago</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="6XXX-XXXX"
                      className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 outline-none focus:border-amber-400"
                    />
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="px-2.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-semibold outline-none focus:border-amber-400"
                    >
                      <option value="yappy">Yappy</option>
                      <option value="transferencia">Transferencia</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="efectivo">Efectivo</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSale}
                className="w-full py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center gap-2"
              >
                <DollarSign className="w-4 h-4" />
                <span>
                  {savingSale
                    ? 'Registrando venta y enviando a GA4...'
                    : `Convertir en Venta ($${customTotal} USD) y Enviar a Analytics`}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
