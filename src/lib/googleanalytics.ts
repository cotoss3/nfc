/**
 * Google Analytics 4 (GA4): único punto de envío de eventos de comercio electrónico.
 *
 * - `ensureGtag` crea la cola de GA4 y la configura. Los eventos se encolan aunque
 *   gtag.js todavía no haya cargado, así que no se pierden al abrir la página
 *   (caso del retorno de Tilopay a /checkout?status=success).
 * - `trackPurchaseOnce` envía `purchase` una sola vez por `transaction_id` y sesión.
 * - `registrarEventoVentaFisicaGA` informa las activaciones de Master Control con el
 *   código del TAG como SKU (`item_id`).
 */
import { getProductById } from '@/config/products';
import { ResultadoVentaTag, idPedidoVisita, normalizarTag, productoDeTag } from '@/lib/tag-ventas';

export const GA_MEASUREMENT_ID = 'G-VQH5VW4KF9';

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

export type GAEventName =
  | 'view_item'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'begin_checkout'
  | 'purchase'
  | 'contact'
  | 'whatsapp_click'
  | 'generate_lead'
  | 'regalia_demo'
  | 'scan_startap'
  | 'redirect_complete'
  | 'ad_click_startap';

/** Prepara gtag una sola vez. `js` y `config` deben ir en la cola antes que cualquier evento. */
export function ensureGtag(): void {
  if (typeof window === 'undefined' || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js solo reconoce el objeto `arguments`, no un arreglo.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { page_path: window.location.pathname });
}

export function trackGA(eventName: GAEventName, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  try {
    ensureGtag();
    window.gtag?.('event', eventName, params);
  } catch (err) {
    console.warn('[GA4_TRACK_ERROR]', err);
  }
}

/**
 * Clic hacia WhatsApp: qué botón lo generó y en qué página.
 * La fuente de tráfico (Google, Instagram, directo...) la añade GA4 desde la sesión.
 */
export function trackWhatsApp(boton: string, texto = ''): void {
  if (typeof window === 'undefined') return;
  trackGA('contact', {
    method: 'whatsapp',
    boton_origen: boton,
    pagina_origen: window.location.pathname,
    // GA4 corta los parámetros a 100 caracteres.
    boton_texto: texto.replace(/\s+/g, ' ').trim().slice(0, 100),
  });
}

/**
 * Formatea los artículos al estándar oficial de GA4 para e-commerce.
 * Nombre y categoría salen del catálogo, para que un mismo producto se agrupe igual
 * venga de la tienda o de Master Control.
 */
export function itemsParaGA(
  items: {
    product_id: string;
    sku?: string;
    product_name?: string;
    quantity: number;
    price?: number;
    selected_color?: string;
  }[]
) {
  return items.map((item, index) => {
    const producto = getProductById(item.product_id || '');
    return {
      item_id: item.sku || item.product_id,
      item_name: producto?.name || item.product_name || item.product_id,
      item_category: producto?.id || item.product_id,
      currency: 'USD',
      price: item.price || 0,
      quantity: item.quantity,
      item_variant: item.selected_color || item.sku || 'Standard',
      index,
    };
  });
}

/**
 * Envía el evento oficial GA4 'purchase' deduplicado por transaction_id en la sesión
 * para evitar dobles conteos si el cliente recarga la página de confirmación.
 */
export function trackPurchaseOnce(params: {
  transaction_id: string;
  value: number;
  currency?: string;
  affiliation?: string;
  payment_type?: string;
  shipping?: number;
  coupon?: string;
  items: ReturnType<typeof itemsParaGA>;
}): void {
  if (typeof window === 'undefined') return;
  const txId = String(params.transaction_id || '').trim();
  const value = Number(params.value || 0);
  if (!txId || value <= 0) return;

  const dedupeKey = `ga4_purchase_sent_${txId}`;
  try {
    if (window.sessionStorage.getItem(dedupeKey)) return;
    window.sessionStorage.setItem(dedupeKey, '1');
  } catch {
    // Sin sessionStorage (modo restringido) se envía igual: GA4 también deduplica por transaction_id.
  }

  trackGA('purchase', {
    transaction_id: txId,
    value,
    currency: params.currency || 'USD',
    ...(params.affiliation ? { affiliation: params.affiliation } : {}),
    ...(params.payment_type ? { payment_type: params.payment_type } : {}),
    ...(typeof params.shipping === 'number' ? { shipping: params.shipping } : {}),
    ...(params.coupon ? { coupon: params.coupon } : {}),
    items: params.items,
  });
}

/**
 * Informa a GA4 la activación de un TAG desde Master Control:
 * 'purchase' si es una venta con monto, 'regalia_demo' en cualquier otro caso.
 * Recibe el resultado del servidor (`sale`): volver a editar un TAG ya vendido, o uno que
 * salió en un pedido web pagado, no genera un evento nuevo.
 */
export function registrarEventoVentaFisicaGA(params: {
  cardId: string;
  total: number;
  sale: ResultadoVentaTag;
  paymentType?: string;
  esCombo?: boolean;
}): void {
  const { sale } = params;
  const tag = normalizarTag(params.cardId);
  if (!tag || (sale.tipo !== 'prueba' && !sale.isNew)) return;

  const monto = Number(params.total || 0);
  const { productId, productName } = productoDeTag(tag, params.esCombo);

  if (sale.tipo !== 'venta' || monto <= 0) {
    trackGA('regalia_demo', {
      item_id: tag,
      card_id: tag,
      item_category: productId,
      tipo_activacion: sale.tipo,
    });
    return;
  }

  trackPurchaseOnce({
    transaction_id: idPedidoVisita(tag),
    value: monto,
    currency: 'USD',
    affiliation: 'Venta Física Presencial',
    payment_type: params.paymentType || 'Master Control (Activación Manual)',
    items: itemsParaGA([
      {
        product_id: productId,
        sku: tag,
        product_name: productName,
        quantity: 1,
        price: monto,
      },
    ]),
  });
}
