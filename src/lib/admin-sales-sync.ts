/**
 * Asienta en `orders` (Supabase) las ventas y regalías de TAGs hechas en Master Control.
 *
 * Solo se usa en el servidor, con el cliente Service Role y siempre con `await`:
 * `orders` tiene RLS sin políticas y la clave anónima no puede escribir ahí.
 * - `syncCardSaleToSupabase`: un TAG, al crearlo, editarlo o activarlo.
 * - `syncAllSalesFromSupabase`: repaso retroactivo de `nfc_cards` (acción `sync_sales`).
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  ResultadoVentaTag,
  clasificarActivacion,
  idPedidoVisita,
  normalizarTag,
  productoDeTag,
} from '@/lib/tag-ventas';

const PREFIJO_PEDIDO_VISITA = 'PED-VISITA-';
/** Máximo de filas que devuelve Supabase por consulta. */
const FILAS_POR_PAGINA = 1000;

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
}

function sanitizeLabel(raw?: string | null): string {
  if (!raw) return '';
  return String(raw)
    .replace(/\s*\((?:Tarjeta|Regal[íi]a)\s+Paquete\)/gi, '')
    .trim();
}

/** Si el TAG salió en un pedido web ya pagado, devuelve ese pedido. */
async function buscarPedidoWebPagado(admin: SupabaseClient, cardId: string): Promise<string | undefined> {
  const { data: tag, error: errorTag } = await admin
    .from('nfc_cards')
    .select('order_id')
    .eq('card_id', cardId)
    .maybeSingle();
  if (errorTag) throw errorTag;

  const pedidoId = String(tag?.order_id || '');
  if (!pedidoId || pedidoId.startsWith(PREFIJO_PEDIDO_VISITA)) return undefined;

  const { data: pedido, error: errorPedido } = await admin
    .from('orders')
    .select('id')
    .eq('id', pedidoId)
    .eq('payment_status', 'completed')
    .maybeSingle();
  if (errorPedido) throw errorPedido;
  return pedido?.id;
}

/**
 * Guarda (upsert) la venta o regalía de un TAG activo en `orders`.
 * `fechaVenta` solo se usa si el pedido todavía no existe.
 */
export async function syncCardSaleToSupabase(
  admin: SupabaseClient | null,
  card: SyncableCard,
  fechaVenta: string = new Date().toISOString()
): Promise<ResultadoVentaTag> {
  const { tipo, precio } = clasificarActivacion(card.tipo_activacion, card.precio_venta);
  const cardId = normalizarTag(card.card_id);
  if (!cardId || tipo === 'prueba' || card.is_active === false) {
    return { synced: false, isNew: false, tipo };
  }

  const orderId = idPedidoVisita(cardId);
  if (!admin) {
    return { synced: false, isNew: false, tipo, orderId, error: 'Falta configurar SUPABASE_SERVICE_ROLE_KEY' };
  }

  try {
    const onlineOrderId = await buscarPedidoWebPagado(admin, cardId);
    if (onlineOrderId) return { synced: false, isNew: false, tipo, onlineOrderId };

    const { data: previo, error: errorPrevio } = await admin
      .from('orders')
      .select('total, created_at')
      .eq('id', orderId)
      .maybeSingle();
    if (errorPrevio) throw errorPrevio;

    const { productId, productName } = productoDeTag(cardId);
    const label = sanitizeLabel(card.label);
    const esRegalia = tipo === 'regalia';
    const nombre = card.owner_name && card.owner_name !== 'Administrador starTAP' ? card.owner_name : '';
    const correo =
      card.owner_email && !['info@startap.com.pa', 'admin@startap.com.pa'].includes(card.owner_email)
        ? card.owner_email
        : '';

    const { error: errorUpsert } = await admin.from('orders').upsert(
      [
        {
          id: orderId,
          customer_name: nombre || label || (esRegalia ? `Regalía (${cardId})` : `Cliente Visita (${cardId})`),
          customer_email: correo || 'venta.visita@startap.com.pa',
          customer_phone: card.customer_phone || '6483-9004',
          shipping_province: 'Panamá',
          shipping_district: 'Venta Presencial',
          shipping_address:
            label || (esRegalia ? 'Tarjeta entregada como cortesía / regalía' : 'Venta presencial en visita comercial'),
          payment_method: 'presencial',
          payment_status: 'completed',
          status: 'delivered',
          total: precio,
          items: [
            {
              id: `item-${cardId}`,
              product_id: productId,
              product_name: productName,
              quantity: 1,
              price: precio,
              initial_redirect_url: card.target_url || '',
              business_name: label,
            },
          ],
          created_at: previo?.created_at || fechaVenta,
        },
      ],
      { onConflict: 'id' }
    );
    if (errorUpsert) throw errorUpsert;

    const { error: errorEnlace } = await admin.from('nfc_cards').update({ order_id: orderId }).eq('card_id', cardId);
    if (errorEnlace) console.error(`[ADMIN_SALES_SYNC] No se pudo enlazar ${cardId} con ${orderId}:`, errorEnlace);

    // Una regalía que pasa a venta sí es un ingreso nuevo; volver a guardar una venta no.
    const isNew = !previo || (tipo === 'venta' && Number(previo.total || 0) <= 0);
    return { synced: true, isNew, tipo, orderId };
  } catch (err: any) {
    console.error(`[ADMIN_SALES_SYNC] Error asentando ${orderId}:`, err);
    return { synced: false, isNew: false, tipo, orderId, error: err?.message || 'Error guardando la venta' };
  }
}

/** Lee todas las filas de una consulta, por encima del límite de una sola página. */
async function leerTodo<T>(
  consulta: (desde: number, hasta: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>
): Promise<T[]> {
  const filas: T[] = [];
  for (let desde = 0; ; desde += FILAS_POR_PAGINA) {
    const { data, error } = await consulta(desde, desde + FILAS_POR_PAGINA - 1);
    if (error) throw new Error(error.message);
    const pagina = (data || []) as T[];
    filas.push(...pagina);
    if (pagina.length < FILAS_POR_PAGINA) return filas;
  }
}

/**
 * Asienta en `orders` toda venta o regalía de `nfc_cards` que falte o cuyo monto cambió.
 */
export async function syncAllSalesFromSupabase(
  admin: SupabaseClient | null
): Promise<{ sincronizadas: number; evaluadas: number; fallidas: number; error?: string }> {
  if (!admin) {
    return { sincronizadas: 0, evaluadas: 0, fallidas: 0, error: 'Falta configurar SUPABASE_SERVICE_ROLE_KEY' };
  }

  try {
    const [cards, pedidos] = await Promise.all([
      leerTodo<SyncableCard>((a, b) => admin.from('nfc_cards').select('*').order('card_id').range(a, b)),
      leerTodo<{ id: string; total: number | string }>((a, b) =>
        admin.from('orders').select('id, total').like('id', `${PREFIJO_PEDIDO_VISITA}%`).order('id').range(a, b)
      ),
    ]);
    const totales = new Map(pedidos.map((p) => [p.id, Number(p.total || 0)]));

    let sincronizadas = 0;
    let fallidas = 0;
    let error: string | undefined;
    for (const card of cards) {
      const { tipo, precio } = clasificarActivacion(card.tipo_activacion, card.precio_venta);
      if (tipo === 'prueba' || card.is_active === false) continue;
      if (totales.get(idPedidoVisita(card.card_id)) === precio) continue;

      const res = await syncCardSaleToSupabase(admin, card, card.created_at || undefined);
      if (res.synced) sincronizadas++;
      if (res.error) {
        fallidas++;
        error = res.error;
      }
    }
    return { sincronizadas, evaluadas: cards.length, fallidas, error };
  } catch (err: any) {
    console.error('[ADMIN_SALES_SYNC] Error en la sincronización retroactiva:', err);
    return { sincronizadas: 0, evaluadas: 0, fallidas: 0, error: err?.message || 'Error leyendo Supabase' };
  }
}
