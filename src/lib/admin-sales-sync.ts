import type { SupabaseClient } from '@supabase/supabase-js';

export interface SyncableCard {
  card_id: string;
  label?: string | null;
  target_url?: string | null;
  owner_name?: string | null;
  owner_email?: string | null;
  customer_phone?: string | null;
  is_active?: boolean | null;
  tipo_activacion?: string | null;
  precio_venta?: number | string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

function sanitizeLabel(raw?: string | null): string {
  if (!raw) return '';
  return String(raw)
    .replace(/\s*\((?:Tarjeta|Regal[íi]a)\s+Paquete\)/gi, '')
    .trim();
}

function getProductInfoFromCardId(cleanId: string): { productId: string; productName: string } {
  if (cleanId.startsWith('STTS-')) {
    return { productId: 'stand-nfc-mesa', productName: 'Stand NFC de Mesa' };
  }
  if (cleanId.startsWith('STTT-')) {
    return { productId: 'tarjeta-nfc-bolsillo', productName: 'Tarjeta NFC de Bolsillo' };
  }
  return { productId: 'placa-nfc-mostrador', productName: 'Placa NFC para Reseñas de Google' };
}

export function buildVisitOrderId(cardId: string): string {
  const cleanId = String(cardId || '').trim().toUpperCase();
  return `PED-VISITA-${cleanId.replace(/[^A-Za-z0-9]/g, '')}`;
}

export function classifyCardSale(card: SyncableCard): { shouldSync: boolean; tipo: 'venta' | 'regalia' | 'prueba'; precio: number } {
  const numericPrice = Number(card.precio_venta || 0);
  const rawTipo = String(card.tipo_activacion || '').toLowerCase();
  const isVenta = (rawTipo === 'venta' && numericPrice > 0) || numericPrice > 0;
  const isRegalia = !isVenta && rawTipo === 'regalia';

  if (card.is_active === false) {
    return { shouldSync: false, tipo: 'prueba', precio: 0 };
  }

  if (isVenta) {
    return { shouldSync: true, tipo: 'venta', precio: numericPrice };
  }
  if (isRegalia) {
    return { shouldSync: true, tipo: 'regalia', precio: 0 };
  }
  return { shouldSync: false, tipo: 'prueba', precio: 0 };
}

/**
 * Persiste (upsert) la venta o regalía de una placa/tarjeta NFC directamente en la tabla `orders` de Supabase
 * usando el cliente Service Role, garantizando que siempre aparezca en Master Control.
 */
export async function syncCardSaleToSupabase(
  supabaseAdmin: SupabaseClient | null,
  card: SyncableCard,
  existingCreatedAt?: string
): Promise<{ synced: boolean; orderId?: string; error?: string }> {
  if (!supabaseAdmin || !card?.card_id) {
    return { synced: false };
  }

  const { shouldSync, tipo, precio } = classifyCardSale(card);
  if (!shouldSync) {
    return { synced: false };
  }

  const cleanId = String(card.card_id).trim().toUpperCase();
  const orderId = buildVisitOrderId(cleanId);
  const { productId, productName } = getProductInfoFromCardId(cleanId);
  const cleanLabel = sanitizeLabel(card.label);

  let createdAt = existingCreatedAt;
  if (!createdAt) {
    const { data: existingOrder } = await supabaseAdmin
      .from('orders')
      .select('created_at')
      .eq('id', orderId)
      .maybeSingle();
    createdAt = existingOrder?.created_at || card.updated_at || card.created_at || new Date().toISOString();
  }

  const orderRow = {
    id: orderId,
    customer_name:
      (card.owner_name && card.owner_name !== 'Administrador starTAP' ? card.owner_name : '') ||
      cleanLabel ||
      (tipo === 'regalia' ? `Regalía (${cleanId})` : `Cliente Visita (${cleanId})`),
    customer_email:
      (card.owner_email && card.owner_email !== 'info@startap.com.pa' && card.owner_email !== 'admin@startap.com.pa'
        ? card.owner_email
        : 'venta.visita@startap.com.pa'),
    customer_phone: card.customer_phone || '6483-9004',
    shipping_province: 'Panamá',
    shipping_district: 'Venta Presencial',
    shipping_address:
      cleanLabel || (tipo === 'regalia' ? 'Tarjeta entregada como cortesía / regalía' : 'Venta presencial en visita comercial'),
    payment_method: 'presencial',
    payment_status: 'completed',
    status: 'delivered',
    total: precio,
    items: [
      {
        id: `item-${cleanId}`,
        product_id: productId,
        product_name: productName,
        quantity: 1,
        price: precio,
        initial_redirect_url: card.target_url || '',
        business_name: cleanLabel || '',
      },
    ],
    created_at: createdAt,
  };

  const { error } = await supabaseAdmin.from('orders').upsert([orderRow], { onConflict: 'id' });
  if (error) {
    console.error(`[ADMIN_SALES_SYNC] Error upserting order ${orderId}:`, error);
    return { synced: false, orderId, error: error.message };
  }

  // Enlazar order_id en nfc_cards si la columna existe (tolerante a esquema)
  await supabaseAdmin
    .from('nfc_cards')
    .update({ order_id: orderId })
    .eq('card_id', cleanId)
    .then(() => {}, () => {});

  return { synced: true, orderId };
}

/**
 * Sincroniza retroactivamente TODAS las tarjetas/placas marcadas como venta o regalía en Supabase `nfc_cards`
 * hacia la tabla `orders` para que Master Control refleje 100% de las ventas reales.
 */
export async function syncAllSalesFromSupabase(
  supabaseAdmin: SupabaseClient | null
): Promise<{ sincronizadas: number; evaluadas: number; error?: string }> {
  if (!supabaseAdmin) {
    return { sincronizadas: 0, evaluadas: 0, error: 'Supabase admin client no configurado' };
  }

  const [cardsRes, ordersRes] = await Promise.all([
    supabaseAdmin.from('nfc_cards').select('*'),
    supabaseAdmin.from('orders').select('id, total, created_at').like('id', 'PED-VISITA-%'),
  ]);

  if (cardsRes.error) {
    return { sincronizadas: 0, evaluadas: 0, error: cardsRes.error.message };
  }

  const cards = (cardsRes.data || []) as SyncableCard[];
  const existingMap = new Map<string, { total: number; created_at: string }>();
  for (const o of ordersRes.data || []) {
    existingMap.set(o.id, { total: Number(o.total || 0), created_at: o.created_at });
  }

  let sincronizadas = 0;
  for (const card of cards) {
    const { shouldSync, precio } = classifyCardSale(card);
    if (!shouldSync) continue;

    const orderId = buildVisitOrderId(card.card_id);
    const existing = existingMap.get(orderId);

    // Sincronizar si falta en orders o si cambió el monto de la venta
    if (!existing || existing.total !== precio) {
      const res = await syncCardSaleToSupabase(supabaseAdmin, card, existing?.created_at);
      if (res.synced) {
        sincronizadas++;
      }
    }
  }

  return { sincronizadas, evaluadas: cards.length };
}
