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
} from 'lucide-react';
import { authService } from '@/lib/auth';
import { PRODUCTS } from '@/config/products';
import { trackGA, trackPurchaseOnce, itemsParaGA } from '@/lib/googleanalytics';
import { dbLocal } from '@/lib/db';
import { productoDeTag } from '@/lib/tag-ventas';

interface AdminCardRow {
  card_id: string;
  is_active?: boolean;
  business_name?: string;
  owner_email?: string;
  target_url?: string;
  type?: string;
}

interface SaleLineItem {
  uid: string;
  cardId?: string; // ej. STT-1001 si se activa un TAG físico
  productId: string;
  productName: string;
  basePrice: number;
  customization: 'none' | 'logo' | 'design';
  quantity: number;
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

function inferPriceFromTag(cardId: string): { productId: string; productName: string; price: number } {
  const { productId, productName } = productoDeTag(cardId, false);
  const found = SELLABLE_PRODUCTS.find((p) => p.id === productId);
  return {
    productId: found?.id || productId,
    productName: found?.name || productName,
    price: found?.price || 35,
  };
}

export default function ConvertLeadSaleModal({
  isOpen,
  onClose,
  refCode,
  sessionId,
  originChannel,
  landingPage,
  closingPage,
  province,
  district,
  device,
  onSaleCompleted,
}: ConvertLeadSaleModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Inventario de TAGs para buscador en Paso 1
  const [allCards, setAllCards] = useState<AdminCardRow[]>([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [tagSearch, setTagSearch] = useState('');

  // Paso 1: Múltiples productos / TAGs
  const [items, setItems] = useState<SaleLineItem[]>([]);

  // Paso 2: Destino y configuración del TAG
  const [targetUrl, setTargetUrl] = useState('');
  const [platformType, setPlatformType] = useState<'google' | 'instagram' | 'whatsapp' | 'web'>('google');
  const [channels, setChannels] = useState<'both' | 'nfc' | 'qr'>('both');
  const [waGenPhone, setWaGenPhone] = useState('');
  const [showWaGen, setShowWaGen] = useState(false);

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
    activatedTags: string[];
    itemCount: number;
  } | null>(null);

  // Cargar TAGs disponibles al abrir el modal
  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setErrorMsg(null);
    setConfirmedOrder(null);
    setManualTotal('');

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

  // Filtrar TAGs por buscador (priorizando disponibles / inactivos)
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
      return sum + (it.basePrice + extra) * it.quantity;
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
    const inferred = inferPriceFromTag(clean);
    setItems((prev) => [
      ...prev,
      {
        uid: `${clean}-${Date.now()}`,
        cardId: clean,
        productId: inferred.productId,
        productName: inferred.productName,
        basePrice: inferred.price,
        customization: 'none',
        quantity: 1,
      },
    ]);
    setTagSearch('');
  };

  const addCatalogProduct = (productId: string) => {
    const prod = SELLABLE_PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    setItems((prev) => [
      ...prev,
      {
        uid: `prod-${prod.id}-${Date.now()}`,
        productId: prod.id,
        productName: prod.name,
        basePrice: prod.price,
        customization: 'none',
        quantity: 1,
      },
    ]);
  };

  const updateItem = (uid: string, patch: Partial<SaleLineItem>) => {
    setItems((prev) => prev.map((it) => (it.uid === uid ? { ...it, ...patch } : it)));
  };

  const removeItem = (uid: string) => {
    setItems((prev) => prev.filter((it) => it.uid !== uid));
  };

  const handleConfirmSale = async () => {
    setErrorMsg(null);
    if (items.length === 0) {
      setErrorMsg('Agrega al menos 1 producto o TAG para registrar la venta.');
      return;
    }
    if (!businessName.trim()) {
      setErrorMsg('Ingresa el nombre del comercio o cliente.');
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
    const cleanPhone = ownerPhone.trim() || 'WhatsApp';
    const cleanTarget = targetUrl.trim();
    const activatedTags: string[] = [];

    try {
      const session = await authService.getSession();
      const token = session?.access_token;

      // 1. Activar cada TAG físico seleccionado vía /api/admin/cards
      const tagItems = items.filter((i) => Boolean(i.cardId));
      const perTagPrice =
        tagItems.length > 0 ? Number((finalTotalNum / Math.max(1, items.length)).toFixed(2)) : 0;

      for (const it of tagItems) {
        if (!it.cardId) continue;
        const extra = it.customization === 'design' ? 15 : it.customization === 'logo' ? 5 : 0;
        const itemTotal = manualTotal ? perTagPrice : (it.basePrice + extra) * it.quantity;

        const resCard = await fetch('/api/admin/cards', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            action: 'upsert',
            card: {
              card_id: it.cardId,
              is_active: true,
              tipo_activacion: 'venta',
              precio_venta: itemTotal,
              target_url: cleanTarget || undefined,
              type: platformType,
              channel: channels,
              business_name: cleanBusiness,
              owner_name: cleanOwner,
              owner_email: cleanEmail,
            },
          }),
        });
        const cardData = await resCard.json().catch(() => null);
        if (!resCard.ok || !cardData?.success) {
          throw new Error(cardData?.error || `No se pudo activar el TAG ${it.cardId}`);
        }
        activatedTags.push(it.cardId);
      }

      // 2. Registrar el pedido consolidado en /api/pedidos y local OMS
      const orderItems = items.map((it) => {
        const extra = it.customization === 'design' ? 15 : it.customization === 'logo' ? 5 : 0;
        return {
          product_id: it.productId,
          product_name: it.cardId ? `${it.productName} [${it.cardId}]` : it.productName,
          sku: it.cardId || it.productId,
          quantity: it.quantity,
          price: it.basePrice + extra,
          has_custom_logo: it.customization === 'logo',
          has_custom_design: it.customization === 'design',
          has_qr_code: channels !== 'nfc',
        };
      });

      await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: orderId,
          items: orderItems,
          shippingMethod: 'local',
          paymentMethod,
          customer: {
            name: cleanBusiness,
            email: cleanEmail,
            phone: cleanPhone,
            province: province || 'Panamá',
            district: district || 'Panamá',
            address: `Cierre WhatsApp (${refCode}) · Canal: ${originChannel}${activatedTags.length ? ` · TAGs: ${activatedTags.join(', ')}` : ''}`,
          },
        }),
      }).catch(() => {});

      try {
        dbLocal.createOrder({
          id: orderId,
          customer_name: cleanBusiness,
          customer_email: cleanEmail,
          customer_phone: cleanPhone,
          shipping_province: province || 'Panamá',
          shipping_district: district || 'Panamá',
          shipping_address: `Cierre WhatsApp ${refCode} (${originChannel})`,
          payment_method: paymentMethod,
          payment_status: 'completed',
          status: 'completed',
          total: finalTotalNum,
          items: orderItems.map((i, idx) => ({ ...i, id: `${orderId}-${idx}` })),
        } as any);
      } catch {
        // Ignorar si falla localStorage
      }

      // 3. Registrar hito WHATSAPP_SALE en Supabase site_visits amarrado al session_id
      const summaryLabel = items
        .map((i) => `${i.quantity}x ${i.cardId ? `${i.productName} (${i.cardId})` : i.productName}`)
        .join(' + ');

      await fetch('/api/tracking/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          current_page: `WHATSAPP_SALE -> $${finalTotalNum.toFixed(2)} USD | ${summaryLabel} | ${cleanBusiness} (${paymentMethod.toUpperCase()})`,
          referrer: originChannel,
          device: device || 'WhatsApp',
          has_cart: true,
          cart_count: items.reduce((s, i) => s + i.quantity, 0),
          cart_total: finalTotalNum,
          cart_summary: `${summaryLabel} ($${finalTotalNum.toFixed(2)})`,
          page_start_time: new Date().toISOString(),
          force_record: true,
        }),
      });

      // 4. Enviar evento oficial `purchase` + `whatsapp_sale` a Google Analytics 4
      trackPurchaseOnce({
        transaction_id: orderId,
        value: finalTotalNum,
        currency: 'USD',
        affiliation: `WhatsApp · ${originChannel}`,
        payment_type: paymentMethod.toUpperCase(),
        items: itemsParaGA(
          items.map((it) => {
            const extra = it.customization === 'design' ? 15 : it.customization === 'logo' ? 5 : 0;
            return {
              product_id: it.productId,
              sku: it.cardId || it.productId,
              item_category: it.productId,
              product_name: it.productName,
              quantity: it.quantity,
              price: it.basePrice + extra,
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
        activated_tags: activatedTags.join(','),
        payment_type: paymentMethod,
      });

      setConfirmedOrder({
        orderId,
        total: finalTotalNum,
        activatedTags,
        itemCount: items.reduce((s, i) => s + i.quantity, 0),
      });
      setStep(4);
      onSaleCompleted();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar la venta y activar los TAGs.');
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
            `${confirmedOrder.activatedTags.length ? `• Dispositivos activados: ${confirmedOrder.activatedTags.join(', ')}\n` : ''}` +
            `\nTu(s) dispositivo(s) ya quedaron configurados y listos para captar reseñas. ¡Éxitos!`
        )}`
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Convertir visitante en venta y activar dispositivos"
    >
      <div className="bg-white w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[88vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header fijo con pasos */}
        <div className="px-5 py-4 bg-slate-950 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
              {step === 4 ? 'Compra Confirmada' : `Paso ${step} de 3 · Ref ${refCode}`}
            </span>
            <h2 className="text-base sm:text-lg font-black text-white leading-tight">
              {step === 1 && '1. Productos y TAGs a Activar'}
              {step === 2 && '2. Enlace de Destino y Plataforma'}
              {step === 3 && '3. Comercio, Cliente y Pago'}
              {step === 4 && '¡Venta Registrada y TAGs Activados!'}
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

        {/* Barra de progreso */}
        {step < 4 && (
          <div className="grid grid-cols-3 gap-1 bg-slate-100 px-5 py-2 shrink-0">
            {[
              { n: 1, label: 'Productos / TAGs' },
              { n: 2, label: 'Enlace Destino' },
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

        {/* Contenido scrolleable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs font-bold text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ==================== PASO 1: PRODUCTOS Y TAGS ==================== */}
          {step === 1 && (
            <div className="space-y-5">
              {/* Buscador de TAGs físicos */}
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-amber-600" />
                  Buscar ID de TAG físico para activar (ej. STT-1001)
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tagSearch}
                    onChange={(e) => setTagSearch(e.target.value.toUpperCase())}
                    placeholder="Escribe el código del TAG (STT-1001, STTP-..., STTS-...)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                  />
                </div>

                {/* Resultados rápidos de TAGs */}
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
                            <span>Agregar código {tagSearch.trim().toUpperCase()}</span>
                          </button>
                        )}
                    </>
                  )}
                </div>
              </div>

              {/* O agregar producto de catálogo sin TAG aún */}
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  O agregar producto del catálogo (si aún no asignas TAG):
                </p>
                <div className="flex flex-wrap gap-2">
                  {SELLABLE_PRODUCTS.slice(0, 5).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => addCatalogProduct(p.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5 text-amber-600" />
                      <span>
                        {p.name.split('(')[0].trim()} (${p.price})
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Lista de ítems seleccionados en esta compra */}
              <div className="space-y-2.5 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Productos en esta venta ({items.length})
                  </span>
                  <span className="text-sm font-black text-emerald-700 font-mono">
                    Total: ${computedTotal.toFixed(2)} USD
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400">
                    Toca un TAG arriba o un producto del catálogo para añadirlo a la venta. Puedes agregar varios.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {items.map((it) => (
                      <div key={it.uid} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              {it.cardId && (
                                <span className="font-mono text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 px-2 py-0.5 rounded">
                                  {it.cardId}
                                </span>
                              )}
                              <span className="text-xs font-black text-slate-900">{it.productName}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(it.uid)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition"
                            aria-label="Quitar producto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Precios rápidos + personalización */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-400">Precio base ($)</span>
                            <div className="flex gap-1">
                              {[20, 30, 35, 50].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => updateItem(it.uid, { basePrice: val })}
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
                                updateItem(it.uid, { customization: e.target.value as 'none' | 'logo' | 'design' })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-slate-800 outline-none"
                            >
                              <option value="none">Estándar (+$0)</option>
                              <option value="logo">Solo Logo (+$5)</option>
                              <option value="design">Colores/Diseño (+$15)</option>
                            </select>
                          </div>

                          {!it.cardId && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-400">Cantidad</span>
                              <input
                                type="number"
                                min={1}
                                max={200}
                                value={it.quantity}
                                onChange={(e) =>
                                  updateItem(it.uid, { quantity: Math.max(1, parseInt(e.target.value, 10) || 1) })
                                }
                                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold text-slate-900 outline-none"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== PASO 2: ENLACE DE DESTINO ==================== */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-amber-600" />
                    Enlace de Destino (Google Reviews, Instagram, WhatsApp, Web)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowWaGen(!showWaGen)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    Generador WhatsApp
                  </button>
                </div>

                {showWaGen && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex gap-2">
                    <input
                      type="text"
                      value={waGenPhone}
                      onChange={(e) => setWaGenPhone(e.target.value)}
                      placeholder="Teléfono Panamá (ej. 6534-2691)"
                      className="flex-1 px-3 py-2 rounded-lg bg-white border border-emerald-200 text-xs font-bold outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const digits = waGenPhone.replace(/\D/g, '').slice(-8);
                        if (digits.length >= 7) {
                          setTargetUrl(`https://wa.me/507${digits}`);
                          setPlatformType('whatsapp');
                          setShowWaGen(false);
                        }
                      }}
                      className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                    >
                      Usar
                    </button>
                  </div>
                )}

                <input
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://g.page/r/... o https://instagram.com/..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                />
                <p className="text-[11px] text-slate-500">
                  Opcional si el cliente lo auto-configurará al recibirlo; obligatorio si ya estás activando el TAG ahora mismo.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Plataforma / Objetivo del TAG
                  </label>
                  <select
                    value={platformType}
                    onChange={(e) => setPlatformType(e.target.value as any)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none"
                  >
                    <option value="google">⭐ Google Reviews / Maps</option>
                    <option value="instagram">📸 Instagram</option>
                    <option value="whatsapp">💬 WhatsApp</option>
                    <option value="web">🌐 Menú Digital / Sitio Web</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Canales Habilitados
                  </label>
                  <select
                    value={channels}
                    onChange={(e) => setChannels(e.target.value as any)}
                    className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 outline-none"
                  >
                    <option value="both">📡 Ambos (Chip NFC + Código QR)</option>
                    <option value="nfc">📱 Solo Chip NFC</option>
                    <option value="qr">🔳 Solo Código QR</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ==================== PASO 3: CLIENTE, COMERCIO Y PAGO ==================== */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-amber-600" />
                    Nombre del Comercio / Etiqueta *
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Ej. Arepitas Q Chimba - Mostrador"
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

              {/* Método de pago táctil */}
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

              {/* Resumen total editable */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                    Total Final a Facturar y Enviar a GA4
                  </span>
                  <span className="text-xs text-emerald-700">
                    {items.length} {items.length === 1 ? 'ítem' : 'ítems'} · Canal: <strong>{originChannel}</strong>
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
            <div className="py-4 text-center space-y-5">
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
                  Orden <strong className="font-mono text-slate-900">{confirmedOrder.orderId}</strong> amarrada a{' '}
                  <strong className="font-mono text-emerald-700">{refCode}</strong> ({originChannel})
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs space-y-2 max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-slate-500">Comercio:</span>
                  <span className="font-bold text-slate-900">{businessName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Artículos:</span>
                  <span className="font-bold text-slate-900">{confirmedOrder.itemCount} unidad(es)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">TAGs activados:</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {confirmedOrder.activatedTags.length > 0 ? confirmedOrder.activatedTags.join(', ') : 'Sin TAG físico aún'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Eventos GA4:</span>
                  <span className="font-mono font-bold text-amber-700">purchase + whatsapp_sale</span>
                </div>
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

        {/* Footer fijo de navegación paso a paso */}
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

            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  if (step === 1 && items.length === 0) {
                    setErrorMsg('Agrega al menos 1 producto o TAG para continuar.');
                    return;
                  }
                  setStep((step + 1) as 2 | 3);
                }}
                className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-400 font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-md"
              >
                <span>Siguiente</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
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
