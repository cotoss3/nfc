'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Tag,
  Link2,
  User,
  DollarSign,
  MessageCircle,
  Loader2,
  AlertCircle,
  Sparkles,
  Copy,
} from 'lucide-react';
import { authService } from '@/lib/auth';
import { PRODUCTS } from '@/config/products';
import { trackGA, trackPurchaseOnce, itemsParaGA } from '@/lib/googleanalytics';
import { productoDeTag } from '@/lib/tag-ventas';

interface AdminCardRow {
  card_id: string;
  is_active?: boolean;
  business_name?: string;
  owner_email?: string;
  target_url?: string;
  type?: string;
}

interface SaleTagItem {
  cardId: string; // Obligatorio: cada producto físico tiene su código de TAG (ej. STT-1001)
  productId: string;
  productName: string;
  basePrice: number;
  customization: 'none' | 'logo' | 'design';
  // Configuración individual de redirección para ESTE TAG
  targetUrl: string;
  platformType: 'google' | 'instagram' | 'whatsapp' | 'web';
  channels: 'both' | 'nfc' | 'qr';
  tagLabel: string; // Ej. "Caja", "Mesa 1", "Instagram"
}

export interface ConvertLeadSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  refCode: string;
  sessionId: string;
  originChannel: string;
  landingPage: string;
  closingPage: string;
  province?: string;
  district?: string;
  device?: string;
  onSaleCompleted: () => void;
}

const SELLABLE_PRODUCTS = PRODUCTS.filter((p) => p.type !== 'test' && p.category !== 'test');

function inferProductFromTag(cardId: string): {
  productId: string;
  productName: string;
  price: number;
  defaultPlatform: 'google' | 'instagram' | 'whatsapp' | 'web';
} {
  const { productId, productName } = productoDeTag(cardId, false);
  const found = SELLABLE_PRODUCTS.find((p) => p.id === productId);
  const isIg = productId.includes('instagram') || cardId.toUpperCase().includes('IG');
  return {
    productId: found?.id || productId,
    productName: found?.name || productName,
    price: found?.price || 35,
    defaultPlatform: isIg ? 'instagram' : 'google',
  };
}

function isValidUrl(val: string): boolean {
  try {
    const u = new URL(val.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function ConvertLeadSaleModal({
  isOpen,
  onClose,
  refCode,
  sessionId,
  originChannel,
  landingPage,
  closingPage,
  device,
  onSaleCompleted,
}: ConvertLeadSaleModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Inventario de TAGs para buscador en Paso 1
  const [allCards, setAllCards] = useState<AdminCardRow[]>([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [tagSearch, setTagSearch] = useState('');

  // Paso 1 & 2: Cada producto vendido es un TAG con su propio código y su propia URL
  const [items, setItems] = useState<SaleTagItem[]>([]);
  const [waGenCardId, setWaGenCardId] = useState<string | null>(null);
  const [waGenPhone, setWaGenPhone] = useState('');

  // Paso 3: Datos del comercio, cliente y pago
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'yappy' | 'efectivo' | 'transferencia' | 'tarjeta'>('yappy');
  const [manualTotal, setManualTotal] = useState<string>('');

  // Paso 4: Confirmación
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    activated: { cardId: string; targetUrl: string; productName: string }[];
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setErrorMsg(null);
    setConfirmedOrder(null);
    setManualTotal('');
    setItems([]);
    setTagSearch('');
    setWaGenCardId(null);

    let cancelled = false;
    (async () => {
      setLoadingCards(true);
      try {
        const session = await authService.getSession();
        const token = session?.access_token;
        const res = await fetch('/api/admin/cards', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: 'no-store',
        });
        const data = await res.json().catch(() => null);
        if (!cancelled && res.ok && data?.success && Array.isArray(data.cards)) {
          setAllCards(data.cards);
        }
      } catch (err) {
        console.error('Error cargando TAGs en wizard:', err);
      } finally {
        if (!cancelled) setLoadingCards(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const filteredCards = useMemo(() => {
    const q = tagSearch.trim().toUpperCase();
    const list = allCards.filter((c) => {
      if (!q) return !c.is_active;
      return (
        c.card_id?.toUpperCase().includes(q) ||
        (c.business_name || '').toUpperCase().includes(q)
      );
    });
    return list.slice(0, 12);
  }, [allCards, tagSearch]);

  const computedTotal = useMemo(() => {
    return items.reduce((sum, it) => {
      const extra = it.customization === 'design' ? 15 : it.customization === 'logo' ? 5 : 0;
      return sum + (it.basePrice + extra);
    }, 0);
  }, [items]);

  const finalTotalNum = useMemo(() => {
    const parsed = parseFloat(manualTotal);
    return !isNaN(parsed) && parsed > 0 ? parsed : computedTotal;
  }, [manualTotal, computedTotal]);

  const addTagItem = (cardId: string) => {
    const clean = cardId.trim().toUpperCase();
    if (!clean) return;
    if (items.some((i) => i.cardId === clean)) return;

    const existingRow = allCards.find((c) => c.card_id?.toUpperCase() === clean);
    const inferred = inferProductFromTag(clean);

    setItems((prev) => [
      ...prev,
      {
        cardId: clean,
        productId: inferred.productId,
        productName: inferred.productName,
        basePrice: inferred.price,
        customization: 'none',
        targetUrl: existingRow?.target_url || '',
        platformType: (existingRow?.type as any) || inferred.defaultPlatform,
        channels: 'both',
        tagLabel: '',
      },
    ]);
    setTagSearch('');
  };

  const updateItem = (cardId: string, patch: Partial<SaleTagItem>) => {
    setItems((prev) => prev.map((it) => (it.cardId === cardId ? { ...it, ...patch } : it)));
  };

  const removeItem = (cardId: string) => {
    setItems((prev) => prev.filter((it) => it.cardId !== cardId));
  };

  const applyUrlToAll = (sourceUrl: string, sourcePlatform: SaleTagItem['platformType']) => {
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        targetUrl: sourceUrl,
        platformType: sourcePlatform,
      }))
    );
  };

  const goNextFromStep1 = () => {
    setErrorMsg(null);
    if (items.length === 0) {
      setErrorMsg('Busca y agrega al menos 1 código de TAG físico (ej. STT-1001) para activar.');
      return;
    }
    setStep(2);
  };

  const goNextFromStep2 = () => {
    setErrorMsg(null);
    for (const it of items) {
      if (!it.targetUrl.trim() || !isValidUrl(it.targetUrl)) {
        setErrorMsg(
          `El TAG ${it.cardId} necesita una URL de redirección válida (empezando con https://...).`
        );
        return;
      }
    }
    setStep(3);
  };

  const handleConfirmSale = async () => {
    setErrorMsg(null);
    if (!businessName.trim()) {
      setErrorMsg('Ingresa el nombre del comercio.');
      return;
    }
    if (finalTotalNum <= 0) {
      setErrorMsg('El monto total debe ser mayor a $0.');
      return;
    }

    setSubmitting(true);
    const orderId = `WA-${refCode}-${Date.now().toString().slice(-4)}`;
    const cleanEmail = ownerEmail.trim().toLowerCase() || `${refCode.toLowerCase()}@whatsapp.startap.com.pa`;
    const cleanBusiness = businessName.trim();
    const cleanOwner = ownerName.trim() || cleanBusiness;

    try {
      const session = await authService.getSession();
      const token = session?.access_token;

      // Calcular precio proporcional por TAG respetando el total final facturado
      const ratio = computedTotal > 0 ? finalTotalNum / computedTotal : 1;

      const orderItemsPayload = items.map((it) => {
        const extra = it.customization === 'design' ? 15 : it.customization === 'logo' ? 5 : 0;
        const itemPrice = Number(((it.basePrice + extra) * ratio).toFixed(2));
        const label = it.tagLabel.trim() ? `${cleanBusiness} - ${it.tagLabel.trim()}` : cleanBusiness;
        return {
          id: `item-${it.cardId}`,
          product_id: it.productId,
          product_name: `${it.productName} (${it.cardId})`,
          quantity: 1,
          price: itemPrice,
          has_custom_logo: it.customization === 'logo',
          has_custom_design: it.customization === 'design',
          has_qr_code: it.channels !== 'nfc',
          initial_redirect_url: it.targetUrl.trim(),
          business_name: label,
        };
      });

      const cardsPayload = items.map((it) => {
        const extra = it.customization === 'design' ? 15 : it.customization === 'logo' ? 5 : 0;
        const itemPrice = Number(((it.basePrice + extra) * ratio).toFixed(2));
        const label = it.tagLabel.trim() ? `${cleanBusiness} - ${it.tagLabel.trim()}` : cleanBusiness;
        return {
          card_id: it.cardId,
          is_active: true,
          tipo_activacion: 'venta',
          precio_venta: itemPrice,
          target_url: it.targetUrl.trim(),
          type: it.platformType,
          channel: it.channels,
          business_name: label,
          owner_name: cleanOwner,
          owner_email: cleanEmail,
        };
      });

      // 1. Guardar UNA sola orden consolidada con TODOS los productos + total facturado y activar TODOS los TAGs
      const resComplete = await fetch('/api/admin/cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action: 'complete_whatsapp_order',
          order: {
            id: orderId,
            customer_name: cleanBusiness,
            customer_email: cleanEmail,
            customer_phone: ownerPhone.trim() || '',
            shipping_province: 'Panamá',
            shipping_district: `WhatsApp · ${originChannel}`,
            shipping_address: `Cierre WhatsApp (${refCode}) · ${items.length} TAG(s): ${items.map((i) => i.cardId).join(', ')}`,
            payment_method: paymentMethod,
            total: finalTotalNum,
            items: orderItemsPayload,
          },
          cards: cardsPayload,
        }),
      });
      const completeData = await resComplete.json().catch(() => null);
      if (!resComplete.ok || !completeData?.success) {
        throw new Error(completeData?.error || 'Error guardando la orden consolidada y activando los TAGs');
      }

      const activated = items.map((it) => ({
        cardId: it.cardId,
        targetUrl: it.targetUrl.trim(),
        productName: it.productName,
      }));

      // 2. Registrar UN solo hito WHATSAPP_SALE en Supabase site_visits amarrado al session_id del visitante
      const summaryLabel = items.map((i) => `${i.productName} (${i.cardId})`).join(' + ');

      await fetch('/api/tracking/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          current_page: `WHATSAPP_SALE -> $${finalTotalNum.toFixed(2)} USD | ${summaryLabel} | ${cleanBusiness} (${paymentMethod.toUpperCase()})`,
          referrer: originChannel,
          device: device || 'WhatsApp',
          has_cart: true,
          cart_count: items.length,
          cart_total: finalTotalNum,
          cart_summary: `${summaryLabel} ($${finalTotalNum.toFixed(2)})`,
          page_start_time: new Date().toISOString(),
          force_record: true,
        }),
      });

      // 3. Enviar UN solo evento oficial `purchase` + `whatsapp_sale` a GA4 con todos los TAGs en `items`
      trackPurchaseOnce({
        transaction_id: orderId,
        value: finalTotalNum,
        currency: 'USD',
        affiliation: `WhatsApp · ${originChannel}`,
        payment_type: paymentMethod.toUpperCase(),
        items: itemsParaGA(
          items.map((it) => {
            const extra = it.customization === 'design' ? 15 : it.customization === 'logo' ? 5 : 0;
            const itemPrice = Number(((it.basePrice + extra) * ratio).toFixed(2));
            return {
              product_id: it.productId,
              sku: it.cardId,
              item_category: it.productId,
              product_name: it.productName,
              quantity: 1,
              price: itemPrice,
            };
          })
        ),
      });

      trackGA('whatsapp_sale', {
        transaction_id: orderId,
        ref_id: refCode,
        value: finalTotalNum,
        currency: 'USD',
        traffic_source: originChannel,
        landing_page: landingPage,
        page_path: closingPage,
        product_id: items.map((i) => i.productId).join(','),
        activated_tags: activated.map((a) => a.cardId).join(','),
        payment_type: paymentMethod,
      });

      setConfirmedOrder({
        orderId,
        total: finalTotalNum,
        activated,
      });
      setStep(4);
      onSaleCompleted();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al activar los TAGs y registrar la venta.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const clientConfirmWaUrl =
    ownerPhone.replace(/\D/g, '').length >= 7 && confirmedOrder
      ? `https://wa.me/507${ownerPhone.replace(/\D/g, '').slice(-8)}?text=${encodeURIComponent(
          `¡Gracias por tu compra en starTAP Panamá, ${ownerName || businessName}! 🎉\n\n` +
            `• Orden: ${confirmedOrder.orderId}\n` +
            `• Total: $${confirmedOrder.total.toFixed(2)} USD\n` +
            `• Dispositivos activados:\n` +
            confirmedOrder.activated.map((a) => `  - ${a.cardId} (${a.productName})`).join('\n') +
            `\n\nTus dispositivos ya quedaron activos y listos para usar. ¡Muchos éxitos!`
        )}`
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Activar TAGs y facturar venta de WhatsApp"
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[88vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header fijo */}
        <div className="px-5 py-4 bg-slate-950 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
              {step === 4 ? 'Compra Confirmada' : `Paso ${step} de 3 · Ref ${refCode}`}
            </span>
            <h2 className="text-base sm:text-lg font-black text-white leading-tight">
              {step === 1 && '1. Buscar y Agregar Códigos de TAG'}
              {step === 2 && '2. URL de Redirección por Cada TAG'}
              {step === 3 && '3. Datos del Comercio y Pago'}
              {step === 4 && '¡Venta Confirmada y TAGs Activados!'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de pasos */}
        {step < 4 && (
          <div className="grid grid-cols-3 gap-1 bg-slate-100 px-5 py-2 shrink-0">
            {[
              { n: 1, label: 'Códigos TAG' },
              { n: 2, label: 'URL por TAG' },
              { n: 3, label: 'Cliente y Pago' },
            ].map((s) => (
              <div
                key={s.n}
                className={`text-center py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition ${
                  step === s.n
                    ? 'bg-slate-950 text-amber-400'
                    : step > s.n
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'text-slate-400'
                }`}
              >
                {s.n}. {s.label}
              </div>
            ))}
          </div>
        )}

        {/* Cuerpo scrolleable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs font-bold text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ==================== PASO 1: BUSCAR Y AGREGAR CÓDIGOS DE TAG ==================== */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-amber-600" />
                  Busca el código de cada TAG que se lleva el cliente
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tagSearch}
                    onChange={(e) => setTagSearch(e.target.value.toUpperCase())}
                    placeholder="Buscar código (Placa STT-, Tarjeta STTT- o Stand STTS-)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>

                {/* Chips de TAGs disponibles */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {loadingCards ? (
                    <span className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Cargando inventario de TAGs...
                    </span>
                  ) : (
                    <>
                      {filteredCards.map((c) => {
                        const added = items.some((i) => i.cardId === c.card_id);
                        return (
                          <button
                            key={c.card_id}
                            type="button"
                            disabled={added}
                            onClick={() => addTagItem(c.card_id)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border transition inline-flex items-center gap-1 ${
                              added
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                                : c.is_active
                                ? 'bg-amber-50 border-amber-200 text-amber-900 hover:border-amber-400'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-slate-900'
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>{c.card_id}</span>
                            {c.is_active && <span className="text-[9px] uppercase text-amber-700">(Activo)</span>}
                          </button>
                        );
                      })}
                      {tagSearch.trim().length >= 4 &&
                        !filteredCards.some((c) => c.card_id === tagSearch.trim().toUpperCase()) && (
                          <button
                            type="button"
                            onClick={() => addTagItem(tagSearch)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-950 text-amber-400 inline-flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Agregar TAG {tagSearch.trim().toUpperCase()}</span>
                          </button>
                        )}
                    </>
                  )}
                </div>
              </div>

              {/* Lista de TAGs agregados */}
              <div className="space-y-2.5 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                    TAGs en esta venta ({items.length})
                  </span>
                  <span className="text-sm font-black text-emerald-700 font-mono">
                    Total: ${computedTotal.toFixed(2)} USD
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
                    Cada dispositivo nuevo debe llevar su código de TAG. Toca uno o varios TAGs arriba para agregarlos.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {items.map((it) => (
                      <div key={it.cardId} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 px-2 py-0.5 rounded">
                              {it.cardId}
                            </span>
                            <span className="text-xs font-black text-slate-900">{it.productName}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(it.cardId)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition"
                            aria-label={`Quitar ${it.cardId}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-400">Precio base ($)</span>
                            <div className="flex gap-1">
                              {[0, 20, 30, 35, 50].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => updateItem(it.cardId, { basePrice: val })}
                                  className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] border ${
                                    it.basePrice === val
                                      ? 'bg-emerald-600 text-white border-emerald-600'
                                      : 'bg-white text-slate-700 border-slate-200'
                                  }`}
                                >
                                  ${val}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-400">Personalización</span>
                            <select
                              value={it.customization}
                              onChange={(e) =>
                                updateItem(it.cardId, { customization: e.target.value as 'none' | 'logo' | 'design' })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 outline-none"
                            >
                              <option value="none">Estándar (+$0)</option>
                              <option value="logo">Solo Logo (+$5)</option>
                              <option value="design">Colores y Diseño (+$15)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== PASO 2: URL INDIVIDUAL POR CADA TAG ==================== */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Configura el enlace de redirección y plataforma de <strong>cada dispositivo</strong>. Si todos apuntan al mismo enlace (ej. un Pack Trío para el mismo Google Maps), usa el botón <em>&quot;Copiar a todos&quot;</em>.
              </p>

              {items.map((it, idx) => (
                <div key={it.cardId} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black bg-slate-950 text-amber-400 px-2.5 py-0.5 rounded-md">
                        {it.cardId}
                      </span>
                      <span className="text-xs font-bold text-slate-700">{it.productName}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setWaGenCardId(waGenCardId === it.cardId ? null : it.cardId);
                          setWaGenPhone('');
                        }}
                        className="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200"
                      >
                        Gen. WhatsApp
                      </button>
                      {items.length > 1 && idx === 0 && it.targetUrl.trim() && (
                        <button
                          type="button"
                          onClick={() => applyUrlToAll(it.targetUrl, it.platformType)}
                          className="text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 inline-flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copiar a todos</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {waGenCardId === it.cardId && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex gap-2">
                      <input
                        type="text"
                        value={waGenPhone}
                        onChange={(e) => setWaGenPhone(e.target.value)}
                        placeholder="Número Panamá (ej. 6534-2691)"
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-bold outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const digits = waGenPhone.replace(/\D/g, '').slice(-8);
                          if (digits.length >= 7) {
                            updateItem(it.cardId, {
                              targetUrl: `https://wa.me/507${digits}`,
                              platformType: 'whatsapp',
                            });
                            setWaGenCardId(null);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                      >
                        Usar
                      </button>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <Link2 className="w-3 h-3 text-amber-600" />
                      URL de redirección para {it.cardId} *
                    </label>
                    <input
                      type="url"
                      value={it.targetUrl}
                      onChange={(e) => updateItem(it.cardId, { targetUrl: e.target.value })}
                      placeholder="https://g.page/r/... o https://instagram.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-amber-400 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <select
                      value={it.platformType}
                      onChange={(e) => updateItem(it.cardId, { platformType: e.target.value as any })}
                      className="px-2.5 py-2 rounded-xl bg-white border border-slate-200 font-bold text-slate-800 outline-none"
                    >
                      <option value="google">⭐ Google Reviews</option>
                      <option value="instagram">📸 Instagram</option>
                      <option value="whatsapp">💬 WhatsApp</option>
                      <option value="web">🌐 Menú / Web</option>
                    </select>

                    <select
                      value={it.channels}
                      onChange={(e) => updateItem(it.cardId, { channels: e.target.value as any })}
                      className="px-2.5 py-2 rounded-xl bg-white border border-slate-200 font-bold text-slate-800 outline-none"
                    >
                      <option value="both">📡 NFC + QR</option>
                      <option value="nfc">📱 Solo NFC</option>
                      <option value="qr">🔳 Solo QR</option>
                    </select>

                    <input
                      type="text"
                      value={it.tagLabel}
                      onChange={(e) => updateItem(it.cardId, { tagLabel: e.target.value })}
                      placeholder="Etiqueta (ej. Caja / Mesa 1)"
                      className="px-2.5 py-2 rounded-xl bg-white border border-slate-200 font-semibold text-slate-800 placeholder:text-slate-400 outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ==================== PASO 3: COMERCIO, CLIENTE Y PAGO ==================== */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-amber-600" />
                    Nombre del Comercio *
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Ej. Arepitas Q Chimba"
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Nombre del Cliente / Propietario
                  </label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Ej. Carlos Pérez"
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Correo del Cliente (Auto-vincula Panel)
                  </label>
                  <input
                    type="email"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="cliente@negocio.com"
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                    WhatsApp del Cliente
                  </label>
                  <input
                    type="tel"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="Ej. 6534-2691"
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Método de Pago (GA4)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'yappy', label: 'Yappy' },
                    { id: 'efectivo', label: 'Efectivo' },
                    { id: 'transferencia', label: 'ACH / Transf.' },
                    { id: 'tarjeta', label: 'Tarjeta / POS' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id as any)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-black border transition ${
                        paymentMethod === m.id
                          ? 'bg-slate-950 text-amber-400 border-slate-950'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                    Total Final a Facturar y Enviar a GA4
                  </span>
                  <span className="text-xs text-emerald-700">
                    {items.length} {items.length === 1 ? 'TAG' : 'TAGs'} · Canal: <strong>{originChannel}</strong>
                  </span>
                </div>
                <div className="relative w-full sm:w-40">
                  <DollarSign className="w-4 h-4 text-emerald-700 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    step="0.01"
                    value={manualTotal || computedTotal.toFixed(2)}
                    onChange={(e) => setManualTotal(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white border border-emerald-300 text-base font-black text-emerald-950 font-mono outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ==================== PASO 4: CONFIRMACIÓN DE COMPRA ==================== */}
          {step === 4 && confirmedOrder && (
            <div className="py-3 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto border-2 border-emerald-200">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" /> Compra Confirmada + GA4 Enviado
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-950">
                  ${confirmedOrder.total.toFixed(2)} USD Facturados
                </h3>
                <p className="text-xs text-slate-500">
                  Orden <strong className="font-mono text-slate-900">{confirmedOrder.orderId}</strong> · Ref{' '}
                  <strong className="font-mono text-emerald-700">{refCode}</strong> ({originChannel})
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs space-y-2.5 max-w-md mx-auto">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Dispositivos Activados ({confirmedOrder.activated.length})
                </p>
                {confirmedOrder.activated.map((a) => (
                  <div key={a.cardId} className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-emerald-700">{a.cardId}</span>
                      <span className="text-[10px] font-bold text-slate-500">{a.productName}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{a.targetUrl}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                {clientConfirmWaUrl && (
                  <a
                    href={clientConfirmWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs uppercase tracking-wider shadow-md"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar Confirmación al Cliente</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider"
                >
                  Listo, volver a Leads
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer fijo paso a paso */}
        {step < 4 && (
          <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep((step - 1) as 1 | 2);
                }}
                className="px-4 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs uppercase inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-3 rounded-xl text-slate-500 hover:text-slate-800 font-bold text-xs uppercase"
              >
                Cancelar
              </button>
            )}

            {step === 1 && (
              <button
                type="button"
                onClick={goNextFromStep1}
                className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-400 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-md"
              >
                <span>Configurar URLs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={goNextFromStep2}
                className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-400 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-md"
              >
                <span>Datos y Pago</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmSale}
                className="px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] disabled:opacity-60 text-white font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Activando y Facturando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmar Venta (${finalTotalNum.toFixed(2)})</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
